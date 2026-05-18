import asyncio
import logging

from langchain_core.documents import Document

from services.chunker import chunk_documents
from services.document_loader import load_pdf
from services.summarizer import generate_summary
from services.vector_store import store_chunks, store_summary

log = logging.getLogger(__name__)


async def ingest_document(doc_id: str, path: str, filename: str):
    log.info("[%s] Step 1/4: parsing PDF pages", doc_id[:8])
    pages: list[Document] = await asyncio.to_thread(load_pdf, path, doc_id, filename)
    if not pages:
        raise ValueError("No extractable text found in PDF")
    log.info("[%s] Step 2/4: chunking %d pages", doc_id[:8], len(pages))

    chunks = await asyncio.to_thread(chunk_documents, pages)
    log.info("[%s] Step 3/4: embedding %d chunks via Ollama", doc_id[:8], len(chunks))

    await asyncio.to_thread(store_chunks, doc_id, chunks)
    log.info("[%s] Step 4/4: generating summary with LLM", doc_id[:8])

    summary = await generate_summary(doc_id, chunks, filename)
    await store_summary(doc_id, summary)
    log.info("[%s] Done — document ready", doc_id[:8])
