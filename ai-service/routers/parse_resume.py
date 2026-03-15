from fastapi import APIRouter
from models.schemas import ParseResumeRequest
from main import embedding_model, nlp_model
import re

router = APIRouter()

BASE_SKILLS = [
    "Python", "Java", "JavaScript", "React", "Node.js", "SQL", "PostgreSQL", "MongoDB", "AWS", 
    "Docker", "Kubernetes", "Machine Learning", "FastAPI", "HTML", "CSS", "C++", "C#", "Go", "Rust",
    "Git", "Linux", "Agile", "Scrum", "REST API", "Microservices"
]

@router.post("/parse-resume")
def parse_resume(request: ParseResumeRequest):
    text = request.text
    doc = nlp_model(text)
    
    # Extract entities
    names = [ent.text for ent in doc.ents if ent.label_ == "PERSON"]
    orgs = list(set([ent.text for ent in doc.ents if ent.label_ == "ORG"]))
    
    name = names[0] if names else "Unknown"
    
    # Extract email and phone
    email_match = re.search(r'[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}', text)
    email = email_match.group(0) if email_match else "Unknown"
    
    phone_match = re.search(r'(\+\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}', text)
    phone = phone_match.group(0) if phone_match else "Unknown"
    
    # Extract skills
    text_lower = text.lower()
    skills_found = [skill for skill in BASE_SKILLS if skill.lower() in text_lower]
    
    # Extract basic sections (mocked as simple dicts for now)
    experience = []
    if orgs:
        for org in orgs[:3]: # limit to 3 orgs
            experience.append({
                "company": org,
                "title": "Employee",
                "description": "Worked on various projects."
            })
            
    education = []
    if re.search(r'(bachelor|master|phd|b\.s|m\.s|degree)', text_lower):
        education.append({
            "degree": "Degree (Extracted)",
            "institution": "University",
            "year": "Unknown"
        })

    # Generate keywords (using top noun chunks)
    keywords = [chunk.text for chunk in doc.noun_chunks if len(chunk.text.split()) < 3][:5]

    # Generate Embedding
    vector = embedding_model.encode(text).tolist()

    return {
        "name": name,
        "email": email,
        "phone": phone,
        "skills": skills_found,
        "experience": experience,
        "education": education,
        "keywords": keywords,
        "embedding": vector
    }
