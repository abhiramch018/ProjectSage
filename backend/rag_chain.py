"""
rag_chain.py — LangChain RAG pipeline with ChromaDB + Ollama.
"""
import os
import chromadb
from chromadb.utils import embedding_functions
from langchain_ollama import ChatOllama
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser

CHROMA_DIR = os.path.join(os.path.dirname(__file__), "chroma_db")
COLLECTION_NAME = "senior_projects"

SYSTEM_PROMPT = """\
You are an academic project advisor. Using the past projects below, answer the student's question.

Structure your response in bullet points under these headings:

## Suggested Project Ideas
- For each idea give: Title, Problem Statement (2 lines), Major Ideas/Approach (3-4 points), Expected Output
- Base suggestions on the past projects data

## Key Observations
- What patterns or trends emerge from similar past projects
- Which approaches scored highest and why

## Common Mistakes to Avoid
- List specific mistakes past teams made (in detail, not single words)
- Explain why each mistake hurts the project

## Improvement Strategy
- Specific actionable steps to make the project better than past ones
- What to add, change, or focus on

## Key Points to Remember
- Critical success factors based on past winning projects
- Effort level recommendation with practical tips

Use bullet points throughout. Be detailed and specific, not vague.

Past Projects:
{context}

Question: {question}

Detailed Answer:"""

prompt = ChatPromptTemplate.from_template(SYSTEM_PROMPT)


def get_retriever(domain_filter: str | None = None):
    """Get ChromaDB collection and query it."""
    client = chromadb.PersistentClient(path=CHROMA_DIR)
    ef = embedding_functions.DefaultEmbeddingFunction()
    collection = client.get_or_create_collection(
        name=COLLECTION_NAME,
        embedding_function=ef,
    )
    return collection, domain_filter


def query_projects(question: str, domain_filter: str | None = None) -> dict:
    """
    Query the RAG pipeline.
    Returns: { response: str, retrieved_projects: list[dict] }
    """
    collection, domain_filter = get_retriever(domain_filter)

    # Build ChromaDB query with optional domain filter
    where_filter = {"domain": domain_filter} if domain_filter else None
    results = collection.query(
        query_texts=[question],
        n_results=3,
        where=where_filter,
    )

    # Format retrieved docs as context
    retrieved_projects = []
    context_parts = []
    if results and results["metadatas"] and results["metadatas"][0]:
        for i, meta in enumerate(results["metadatas"][0]):
            proj_info = {
                "title": meta.get("title", ""),
                "domain": meta.get("domain", ""),
                "year": meta.get("year", 0),
                "win_score": meta.get("win_score", 0),
                "effort_level": meta.get("effort_level", ""),
                "tech_stack": meta.get("tech_stack", ""),
                "problem_statement": meta.get("problem_statement", ""),
                "methodology": meta.get("methodology", ""),
                "results": meta.get("results", ""),
                "strengths": meta.get("strengths", ""),
                "common_mistakes": meta.get("common_mistakes", ""),
                "improvement_scope": meta.get("improvement_scope", ""),
            }
            retrieved_projects.append(proj_info)

            # Include enough context for rich answers
            ctx = (
                f"{i+1}. {proj_info['title']} ({proj_info['domain']}, "
                f"{proj_info['year']}, Score:{proj_info['win_score']}/5, "
                f"{proj_info['effort_level']})\n"
                f"   Problem: {proj_info['problem_statement'][:120]}\n"
                f"   Approach: {proj_info['methodology'][:120]}\n"
                f"   Strengths: {proj_info['strengths'][:100]}\n"
                f"   Mistakes: {proj_info['common_mistakes'][:100]}\n"
                f"   Improve: {proj_info['improvement_scope'][:100]}"
            )
            context_parts.append(ctx)

    context = "\n".join(context_parts) if context_parts else "No relevant projects found."

    # Run through Ollama LLM
    llm = ChatOllama(
        model="qwen2:0.5b",
        temperature=0.3,
        num_predict=800,
        timeout=120,
    )
    chain = prompt | llm | StrOutputParser()
    response = chain.invoke({"context": context, "question": question})

    return {
        "response": response,
        "retrieved_projects": retrieved_projects,
    }


def get_all_projects() -> list[dict]:
    """Return all projects from ChromaDB."""
    client = chromadb.PersistentClient(path=CHROMA_DIR)
    ef = embedding_functions.DefaultEmbeddingFunction()
    collection = client.get_or_create_collection(
        name=COLLECTION_NAME,
        embedding_function=ef,
    )
    results = collection.get(include=["metadatas"])
    projects = []
    if results and results["metadatas"]:
        for meta in results["metadatas"]:
            projects.append(meta)
    return projects


def get_domains() -> list[str]:
    """Return unique domains from ChromaDB."""
    projects = get_all_projects()
    domains = sorted(set(p.get("domain", "") for p in projects))
    return domains
