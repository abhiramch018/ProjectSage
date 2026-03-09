"""
main.py — FastAPI backend for Academic Project Intelligence AI.
"""
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from rag_chain import query_projects, get_domains, get_all_projects

app = FastAPI(
    title="Academic Project Intelligence AI",
    version="1.0.0",
    description="RAG-powered API for exploring and improving academic projects",
)

# CORS for Vite dev server
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ChatRequest(BaseModel):
    query: str
    domain: str | None = None


class ChatResponse(BaseModel):
    response: str
    retrieved_projects: list[dict]


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/domains")
def list_domains():
    """Return all unique project domains."""
    try:
        domains = get_domains()
        return {"domains": domains}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/projects")
def list_projects(domain: str | None = None):
    """Return all projects, optionally filtered by domain."""
    try:
        projects = get_all_projects()
        if domain:
            projects = [p for p in projects if p.get("domain") == domain]
        return {"projects": projects}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/chat", response_model=ChatResponse)
def chat(req: ChatRequest):
    """Query the RAG pipeline with a student question."""
    if not req.query.strip():
        raise HTTPException(status_code=400, detail="Query cannot be empty")
    try:
        result = query_projects(req.query, req.domain)
        return ChatResponse(
            response=result["response"],
            retrieved_projects=result["retrieved_projects"],
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
