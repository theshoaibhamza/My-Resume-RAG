"""
RAG Chatbot — FastAPI entry point
Run with:  python -m uvicorn main:app --reload
"""

from __future__ import annotations

import logging
import os
from contextlib import asynccontextmanager
from pathlib import Path

from dotenv import load_dotenv

# Load .env before anything else (must be before rag_pipeline import)
load_dotenv()

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from rag_pipeline import (
    KNOWLEDGE_BASE_DIR,
    VECTORSTORE_DIR,
    build_vectorstore,
    get_rag_chain,
    load_documents,
)

# ── Logging ───────────────────────────────────────────────────────────────────
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)
logger = logging.getLogger(__name__)

# ── Global RAG chain (initialised once at startup) ────────────────────────────
_rag_chain = None


@asynccontextmanager
async def lifespan(app: FastAPI):
    """
    Build the RAG chain once when the server starts.
    Gracefully degrades when the API key is missing or the vectorstore has not
    been built yet — the server starts successfully in both cases and the
    /ingest endpoint can be used to populate it later.
    """
    global _rag_chain
    logger.info("Initialising RAG pipeline …")

    api_key = os.getenv("OPENAI_API_KEY", "")
    if not api_key or api_key.startswith("sk-proj-..."):
        logger.warning(
            "OPENAI_API_KEY is not set or is still the placeholder value. "
            "Copy backend/.env.example → backend/.env and fill in your key. "
            "The server is starting anyway — call POST /ingest once the key is set."
        )

    try:
        _rag_chain = get_rag_chain()
        logger.info("RAG pipeline ready.")
    except Exception as exc:
        logger.warning(
            "RAG pipeline could not initialise at startup (%s). "
            "The server is running — add documents to knowledge_base/ and call "
            "POST /ingest (with a valid OPENAI_API_KEY) to activate the chain.",
            exc,
        )

    yield
    logger.info("Server shutting down.")


# ── FastAPI app ───────────────────────────────────────────────────────────────
app = FastAPI(
    title="RAG Chatbot API",
    description=(
        "Retrieval-Augmented Generation chatbot built with LangChain + OpenAI + FAISS.\n\n"
        "Reads documents from `knowledge_base/`, chunks, embeds, stores in FAISS, "
        "retrieves relevant passages, and generates grounded answers via gpt-4o-mini."
    ),
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],      # tighten in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Schemas ───────────────────────────────────────────────────────────────────

class ChatRequest(BaseModel):
    message: str
    session_id: str | None = None  # reserved for future conversation history


class SourceDoc(BaseModel):
    source: str
    page: int | None = None
    excerpt: str | None = None


class ChatResponse(BaseModel):
    answer: str
    sources: list[SourceDoc]


class IngestResponse(BaseModel):
    status: str
    documents_loaded: int
    chunks_indexed: int


class HealthResponse(BaseModel):
    status: str
    knowledge_base_dir: str
    vectorstore_dir: str
    vectorstore_ready: bool


# ── Endpoints ─────────────────────────────────────────────────────────────────

@app.get("/health", response_model=HealthResponse, tags=["system"])
async def health():
    """Liveness + readiness probe."""
    vs_ready = VECTORSTORE_DIR.exists() and any(VECTORSTORE_DIR.iterdir())
    return HealthResponse(
        status="ok",
        knowledge_base_dir=str(KNOWLEDGE_BASE_DIR),
        vectorstore_dir=str(VECTORSTORE_DIR),
        vectorstore_ready=vs_ready,
    )


@app.post("/chat", response_model=ChatResponse, tags=["chat"])
async def chat(request: ChatRequest):
    """
    Send a user message and receive a context-grounded answer.

    The RAG pipeline:
      1. Embeds the question with text-embedding-3-small
      2. Retrieves the top-k most relevant chunks from FAISS
      3. Sends [system prompt + context + question] to gpt-4o-mini
      4. Returns the answer and the source documents used
    """
    if not request.message.strip():
        raise HTTPException(status_code=400, detail="message must not be empty")

    if _rag_chain is None:
        raise HTTPException(status_code=503, detail="RAG pipeline not initialised yet")

    try:
        result = _rag_chain.invoke({"input": request.message})
    except Exception as exc:
        logger.exception("RAG chain error: %s", exc)
        raise HTTPException(status_code=500, detail=f"RAG pipeline error: {exc}") from exc

    # Deduplicate source references
    seen: set[tuple] = set()
    sources: list[SourceDoc] = []
    for doc in result.get("context", []):
        src = doc.metadata.get("source", "unknown")
        page = doc.metadata.get("page", None)
        key = (src, page)
        if key not in seen:
            seen.add(key)
            excerpt = " ".join((doc.page_content or "").split())
            sources.append(
                SourceDoc(
                    source=Path(src).name,
                    page=page,
                    excerpt=excerpt[:320] if excerpt else None,
                )
            )

    return ChatResponse(answer=result["answer"], sources=sources)


@app.post("/ingest", response_model=IngestResponse, tags=["admin"])
async def ingest():
    """
    Re-index the knowledge_base/ directory.

    Call this endpoint after adding, removing, or editing documents
    so the vector store is rebuilt with the latest content.
    The in-memory RAG chain is hot-swapped after indexing completes.
    """
    global _rag_chain

    documents = load_documents()
    if not documents:
        raise HTTPException(
            status_code=404,
            detail=f"No .txt, .md, or .pdf files found in {KNOWLEDGE_BASE_DIR}",
        )

    try:
        vectorstore = build_vectorstore(documents)
        chunks_indexed: int = vectorstore.index.ntotal
    except Exception as exc:
        logger.exception("Ingestion error: %s", exc)
        raise HTTPException(status_code=500, detail=f"Ingestion error: {exc}") from exc

    # Hot-swap the running chain
    _rag_chain = get_rag_chain()

    return IngestResponse(
        status="ok",
        documents_loaded=len(documents),
        chunks_indexed=chunks_indexed,
    )
