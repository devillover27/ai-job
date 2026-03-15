from fastapi import APIRouter
from models.schemas import EmbeddingRequest
from main import embedding_model

router = APIRouter()

@router.post("/generate-embedding")
def generate_embedding(request: EmbeddingRequest):
    # Generates a 384-dimensional vector
    vector = embedding_model.encode(request.text).tolist()
    return {"embedding": vector}
