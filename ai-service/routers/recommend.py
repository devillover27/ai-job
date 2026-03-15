from fastapi import APIRouter
from models.schemas import RecommendRequest
from sklearn.metrics.pairwise import cosine_similarity
import numpy as np

router = APIRouter()

@router.post("/recommend")
def recommend_jobs(request: RecommendRequest):
    if not request.jobVectors:
        return {"recommendations": []}

    resume_matrix = np.array(request.resumeVector).reshape(1, -1)
    
    job_ids = []
    job_matrix_list = []
    for jv in request.jobVectors:
        job_ids.append(jv.id)
        job_matrix_list.append(jv.vector)
        
    job_matrix = np.array(job_matrix_list)
    
    # Compute similarities (returns matrix of shape (1, n_jobs))
    similarities = cosine_similarity(resume_matrix, job_matrix)[0]
    
    recommendations = []
    for i, score in enumerate(similarities):
        match_score = float(score * 100)
        if match_score > 40:  # Threshold from design doc
            recommendations.append({
                "jobId": job_ids[i],
                "score": round(match_score, 2)
            })
            
    # Sort descending
    recommendations.sort(key=lambda x: x["score"], reverse=True)
    
    # Top 20
    return {"recommendations": recommendations[:20]}
