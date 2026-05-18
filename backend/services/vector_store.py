import json

import chromadb
from langchain_chroma import Chroma
from langchain_core.documents import Document

from config import settings
from schemas import DocumentSummary
from services.embedder import get_embedder

_SUMMARY_DOC_ID = "__summary__"


def _get_collection_name(doc_id: str) -> str:
    return f"doc_{doc_id}"


def store_chunks(doc_id: str, chunks: list[Document]) -> Chroma:
    return Chroma.from_documents(
        documents=chunks,
        embedding=get_embedder(),
        collection_name=_get_collection_name(doc_id),
        persist_directory=settings.chroma_persist_dir,
        collection_metadata={"hnsw:space": "cosine"},
    )


def get_retriever(doc_id: str):
    vs = Chroma(
        collection_name=_get_collection_name(doc_id),
        embedding_function=get_embedder(),
        persist_directory=settings.chroma_persist_dir,
    )
    return vs.as_retriever(
        search_type="similarity",
        search_kwargs={"k": 4, "filter": {"type": {"$ne": "summary"}}},
    )


async def store_summary(doc_id: str, summary: DocumentSummary):
    client = chromadb.PersistentClient(path=settings.chroma_persist_dir)
    col = client.get_or_create_collection(_get_collection_name(doc_id))
    col.upsert(
        ids=[_SUMMARY_DOC_ID],
        documents=[summary.model_dump_json()],
        metadatas=[{"type": "summary"}],
    )


async def get_summary(doc_id: str) -> DocumentSummary | None:
    try:
        client = chromadb.PersistentClient(path=settings.chroma_persist_dir)
        col = client.get_collection(_get_collection_name(doc_id))
        result = col.get(ids=[_SUMMARY_DOC_ID])
        if not result["documents"]:
            return None
        return DocumentSummary.model_validate(json.loads(result["documents"][0]))
    except Exception:
        return None
