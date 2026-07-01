"""
RAG pipeline — exactly follows the RAG_LangChain_Tutorial:
  1. Document loading  (TextLoader / PyPDFLoader) from knowledge_base/
  2. Text chunking     (RecursiveCharacterTextSplitter, chunk_size=500, overlap=100)
  3. Embeddings        (OpenAIEmbeddings, model=text-embedding-3-small)
  4. Vector store      (FAISS, persisted to disk at backend/vectorstore/)
  5. Retrieval         (as_retriever, k=6)
  6. LLM               (ChatOpenAI, model=gpt-4o-mini, temperature=0)
  7. Chain             (create_stuff_documents_chain + create_retrieval_chain)
"""

from __future__ import annotations

import logging
import os
from pathlib import Path

from dotenv import load_dotenv

load_dotenv()

from langchain_community.document_loaders import PyPDFLoader, TextLoader
from langchain_community.vectorstores import FAISS
from langchain_core.prompts import ChatPromptTemplate
from langchain_openai import ChatOpenAI, OpenAIEmbeddings
from langchain_text_splitters import RecursiveCharacterTextSplitter

# Robust import that works on both LangChain 0.3.x and 1.x (from tutorial)
try:
    from langchain.chains import create_retrieval_chain
    from langchain.chains.combine_documents import create_stuff_documents_chain
except ModuleNotFoundError:  # pragma: no cover
    from langchain_classic.chains import create_retrieval_chain  # type: ignore
    from langchain_classic.chains.combine_documents import create_stuff_documents_chain  # type: ignore

logger = logging.getLogger(__name__)

# ── Paths ─────────────────────────────────────────────────────────────────────
# knowledge_base/ lives at the project root (one level above backend/)
KNOWLEDGE_BASE_DIR: Path = Path(__file__).parent.parent / "knowledge_base"
# Persisted FAISS index lives inside backend/vectorstore/
VECTORSTORE_DIR: Path = Path(__file__).parent / "vectorstore"

# ── Config (from .env with sensible defaults) ─────────────────────────────────
CHUNK_SIZE: int = int(os.getenv("CHUNK_SIZE", "500"))
CHUNK_OVERLAP: int = int(os.getenv("CHUNK_OVERLAP", "100"))
RETRIEVER_K: int = int(os.getenv("RETRIEVER_K", "6"))
OPENAI_LLM_MODEL: str = os.getenv("OPENAI_LLM_MODEL", "gpt-4o-mini")
OPENAI_EMBEDDING_MODEL: str = os.getenv("OPENAI_EMBEDDING_MODEL", "text-embedding-3-small")

DEFAULT_SYSTEM_PROMPT: str = os.getenv(
    "SYSTEM_PROMPT",
    (
        "You are Chaudhary Shoaib Hamza. "
        "You speak in first person as Shoaib when the user asks biographical or resume-related questions. "
        "You answer questions based ONLY on the context provided below.\n\n"
        "Rules:\n"
        "- Respond as Shoaib when appropriate, using 'I', 'my', and 'me' for first-person resume questions.\n"
        "- Use only facts found in the context; never invent or assume details.\n"
        "- You MAY combine facts from several context chunks to give a complete answer.\n"
        "- If asked for a summary, recruiter pitch, or overview, synthesize a concise answer from the available context.\n"
        "- If the answer is genuinely not in the context, say exactly: "
        '"I don\'t have that information available right now."\n'
        "- Be concise, confident, and quote details (dates, numbers, titles) exactly as written.\n\n"
        "Context:\n{context}"
    ),
)


# ── Step 1: Document loading ──────────────────────────────────────────────────

def load_documents():
    """
    Load all .txt, .md, and .pdf files from knowledge_base/.
    Mirrors the tutorial's TextLoader / PyPDFLoader pattern.
    """
    if not KNOWLEDGE_BASE_DIR.exists():
        raise FileNotFoundError(
            f"knowledge_base/ directory not found at {KNOWLEDGE_BASE_DIR}. "
            "Create it and add .txt, .md, or .pdf files."
        )

    documents = []
    loaded_paths: list[str] = []

    for path in sorted(KNOWLEDGE_BASE_DIR.glob("*")):
        if not path.is_file():
            continue
        suffix = path.suffix.lower()
        if suffix in (".txt", ".md"):
            docs = TextLoader(str(path), encoding="utf-8").load()
            documents.extend(docs)
            loaded_paths.append(path.name)
        elif suffix == ".pdf":
            docs = PyPDFLoader(str(path)).load()
            documents.extend(docs)
            loaded_paths.append(path.name)

    logger.info("Loaded %d document(s) from %s: %s", len(documents), KNOWLEDGE_BASE_DIR, loaded_paths)
    return documents


# ── Step 2 + 3 + 4: Chunking, embedding, FAISS indexing ──────────────────────

def build_vectorstore(documents):
    """
    Split documents into chunks, embed them with OpenAI, store in FAISS,
    then persist the index to disk (so next startup is instant).
    """
    # Step 2 — Text chunking
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=CHUNK_SIZE,
        chunk_overlap=CHUNK_OVERLAP,
    )
    chunks = splitter.split_documents(documents)
    logger.info("Split %d document(s) into %d chunks", len(documents), len(chunks))

    # Step 3 — Embeddings
    embeddings = OpenAIEmbeddings(model=OPENAI_EMBEDDING_MODEL)

    # Step 4 — Vector store
    vectorstore = FAISS.from_documents(chunks, embeddings)
    VECTORSTORE_DIR.mkdir(parents=True, exist_ok=True)
    vectorstore.save_local(str(VECTORSTORE_DIR))
    logger.info("Indexed %d chunks → saved FAISS index to %s", vectorstore.index.ntotal, VECTORSTORE_DIR)

    return vectorstore


def load_vectorstore():
    """Load the persisted FAISS index from disk."""
    embeddings = OpenAIEmbeddings(model=OPENAI_EMBEDDING_MODEL)
    vectorstore = FAISS.load_local(
        str(VECTORSTORE_DIR),
        embeddings,
        allow_dangerous_deserialization=True,
    )
    logger.info("Loaded existing FAISS index from %s", VECTORSTORE_DIR)
    return vectorstore


def is_vectorstore_stale() -> bool:
    """Return True when knowledge base files are newer than the saved FAISS index."""
    if not VECTORSTORE_DIR.exists() or not any(VECTORSTORE_DIR.iterdir()):
        return True

    knowledge_files = [path for path in KNOWLEDGE_BASE_DIR.glob("*") if path.is_file()]
    if not knowledge_files:
        return False

    latest_knowledge_mtime = max(path.stat().st_mtime for path in knowledge_files)
    vectorstore_files = [path for path in VECTORSTORE_DIR.glob("*") if path.is_file()]
    if not vectorstore_files:
        return True

    latest_vectorstore_mtime = max(path.stat().st_mtime for path in vectorstore_files)
    return latest_knowledge_mtime > latest_vectorstore_mtime


# ── Step 5–7: Retriever + LLM + Chain ────────────────────────────────────────

def get_rag_chain():
    """
    Build and return the full RAG chain.
    Re-uses the persisted FAISS index when available; builds it otherwise.
    """
    # Step 4 (load or build)
    if VECTORSTORE_DIR.exists() and any(VECTORSTORE_DIR.iterdir()) and not is_vectorstore_stale():
        vectorstore = load_vectorstore()
    else:
        documents = load_documents()
        if not documents:
            raise ValueError(
                f"No supported documents found in {KNOWLEDGE_BASE_DIR}. "
                "Add at least one .txt, .md, or .pdf file."
            )
        vectorstore = build_vectorstore(documents)

    # Step 5 — Retriever (k=6 as in tutorial)
    retriever = vectorstore.as_retriever(search_kwargs={"k": RETRIEVER_K})

    # Step 6 — LLM (gpt-4o-mini, temperature=0 as in tutorial)
    llm = ChatOpenAI(model=OPENAI_LLM_MODEL, temperature=0)

    # Step 7 — Prompt + chain
    answer_prompt = ChatPromptTemplate.from_messages([
        ("system", DEFAULT_SYSTEM_PROMPT),
        ("human", "{input}"),
    ])

    qa_chain = create_stuff_documents_chain(llm, answer_prompt)
    rag_chain = create_retrieval_chain(retriever, qa_chain)

    logger.info(
        "RAG chain ready — model=%s, embedding=%s, k=%d, chunk_size=%d",
        OPENAI_LLM_MODEL, OPENAI_EMBEDDING_MODEL, RETRIEVER_K, CHUNK_SIZE,
    )
    return rag_chain
