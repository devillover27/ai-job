from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sentence_transformers import SentenceTransformer
import spacy

# Load models at startup to avoid reloading per request
print("Loading Sentence Transformer model...")
embedding_model = SentenceTransformer('all-MiniLM-L6-v2')
print("Loading SpaCy model...")
nlp_model = spacy.load('en_core_web_sm')

# Import routers after models are loaded if they depend on them
from routers.parse_resume import router as parse_router
from routers.ats_score import router as ats_router
from routers.recommend import router as recommend_router
from routers.embedding import router as embedding_router

app = FastAPI(title="AI Job Platform API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict to backend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(parse_router)
app.include_router(ats_router)
app.include_router(recommend_router)
app.include_router(embedding_router)

@app.get("/health")
def health_check():
    return {"status": "ok", "service": "AI Microservice"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
