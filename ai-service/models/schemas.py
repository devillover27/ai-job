from pydantic import BaseModel
from typing import List, Optional, Dict, Any

class ParseResumeRequest(BaseModel):
    text: str

class ATSScoreRequest(BaseModel):
    resumeText: str
    jdText: str

class JobVector(BaseModel):
    id: str
    vector: List[float]

class RecommendRequest(BaseModel):
    resumeVector: List[float]
    jobVectors: List[JobVector]

class EmbeddingRequest(BaseModel):
    text: str
