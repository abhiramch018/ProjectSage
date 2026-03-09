"""
ingest.py — Load seed data into ChromaDB vector store.
"""
import json
import os
import chromadb
from chromadb.utils import embedding_functions

CHROMA_DIR = os.path.join(os.path.dirname(__file__), "chroma_db")
SEED_FILE = os.path.join(os.path.dirname(__file__), "seed_data.json")
COLLECTION_NAME = "senior_projects"


def build_document_text(proj: dict) -> str:
    """Combine project fields into a single searchable document."""
    parts = [
        f"Title: {proj['title']}",
        f"Domain: {proj['domain']}",
        f"Year: {proj['year']}",
        f"Problem Statement: {proj['problem_statement']}",
        f"Methodology: {proj['methodology']}",
        f"Tech Stack: {', '.join(proj['tech_stack'])}",
        f"Results: {proj['results']}",
        f"Strengths: {proj['strengths']}",
        f"Common Mistakes: {proj['common_mistakes']}",
        f"Improvement Scope: {proj['improvement_scope']}",
        f"Effort Level: {proj['effort_level']}",
        f"Win Score: {proj['win_score']}",
    ]
    return "\n".join(parts)


def ingest():
    with open(SEED_FILE, "r", encoding="utf-8") as f:
        projects = json.load(f)

    client = chromadb.PersistentClient(path=CHROMA_DIR)

    # Delete existing collection if present so we start fresh
    try:
        client.delete_collection(COLLECTION_NAME)
    except Exception:
        pass

    # Use default embedding function (all-MiniLM-L6-v2 via sentence-transformers)
    ef = embedding_functions.DefaultEmbeddingFunction()
    collection = client.get_or_create_collection(
        name=COLLECTION_NAME,
        embedding_function=ef,
    )

    documents = []
    metadatas = []
    ids = []

    for proj in projects:
        doc_text = build_document_text(proj)
        meta = {
            "title": proj["title"],
            "domain": proj["domain"],
            "year": proj["year"],
            "effort_level": proj["effort_level"],
            "win_score": proj["win_score"],
            "tech_stack": ", ".join(proj["tech_stack"]),
            "problem_statement": proj["problem_statement"],
            "methodology": proj["methodology"],
            "results": proj["results"],
            "strengths": proj["strengths"],
            "common_mistakes": proj["common_mistakes"],
            "improvement_scope": proj["improvement_scope"],
        }
        documents.append(doc_text)
        metadatas.append(meta)
        ids.append(proj["id"])

    collection.add(documents=documents, metadatas=metadatas, ids=ids)
    print(f"✅ Ingested {len(projects)} projects into ChromaDB at {CHROMA_DIR}")


if __name__ == "__main__":
    ingest()
