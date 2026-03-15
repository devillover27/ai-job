from fastapi import APIRouter
from models.schemas import ATSScoreRequest
from sklearn.feature_extraction.text import TfidfVectorizer
import re

router = APIRouter()

BASE_SKILLS = set([
    "python", "java", "javascript", "react", "node", "sql", "postgresql", "mongodb", "aws", 
    "docker", "kubernetes", "machine learning", "fastapi", "html", "css", "c++", "c#", "go", "rust",
    "git", "linux", "agile", "scrum"
])

@router.post("/ats-score")
def ats_score(request: ATSScoreRequest):
    resume = request.resumeText.lower()
    jd = request.jdText.lower()

    # 1. Keyword Score (40%)
    try:
        vectorizer = TfidfVectorizer(stop_words='english', max_features=20)
        vectorizer.fit([jd])
        jd_keywords = set(vectorizer.get_feature_names_out())
        
        matched_keywords = [kw for kw in jd_keywords if kw in resume]
        keyword_score = (len(matched_keywords) / len(jd_keywords)) * 100 if jd_keywords else 0
    except ValueError:
        keyword_score = 0
        jd_keywords = set()
        matched_keywords = []

    # 2. Skill Score (30%)
    resume_skills = set(s for s in BASE_SKILLS if s in resume)
    jd_skills = set(s for s in BASE_SKILLS if s in jd)
    
    if len(jd_skills) > 0:
        matched_skills = resume_skills.intersection(jd_skills)
        skill_score = (len(matched_skills) / len(jd_skills)) * 100
    else:
        skill_score = 100 # No specific skills required in JD

    # 3. Experience Score (20%)
    # Very basic regex to find experience years in JD, e.g., "3+ years"
    req_years_match = re.search(r'(\d+)\+?\s*years?\s*of\s*experience', jd)
    res_years_matches = re.findall(r'(\d+)\+?\s*years?', resume)
    
    exp_score = 100
    if req_years_match:
        req_years = int(req_years_match.group(1))
        res_years = max([int(y) for y in res_years_matches] + [0])
        exp_score = min((res_years / req_years) * 100, 100) if req_years > 0 else 100

    # 4. Format Score (10%)
    format_checks = 0
    total_checks = 3
    if re.search(r'(experience|employment|work history)', resume): format_checks += 1
    if re.search(r'(education|degree|university)', resume): format_checks += 1
    if re.search(r'(skills|technologies)', resume): format_checks += 1
    format_score = (format_checks / total_checks) * 100

    # Overall
    overall = (0.4 * keyword_score) + (0.3 * skill_score) + (0.2 * exp_score) + (0.1 * format_score)
    
    missing_keywords = list(jd_keywords.difference(matched_keywords))
    
    suggestions = []
    if missing_keywords:
        suggestions.append(f"Consider adding these missing keywords: {', '.join(missing_keywords[:5])}")
    if skill_score < 100 and jd_skills:
        missing_skills = jd_skills.difference(resume_skills)
        suggestions.append(f"Missing required skills: {', '.join(missing_skills)}")
    if format_score < 100:
        suggestions.append("Ensure your resume has clear 'Experience', 'Education', and 'Skills' sections.")

    return {
        "overallScore": round(overall, 2),
        "keywordScore": round(keyword_score, 2),
        "skillScore": round(skill_score, 2),
        "experienceScore": round(exp_score, 2),
        "formatScore": round(format_score, 2),
        "missingKeywords": missing_keywords,
        "suggestions": suggestions
    }
