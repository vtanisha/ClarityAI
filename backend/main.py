import logging
import os
from contextlib import asynccontextmanager

logging.basicConfig(
    level=logging.INFO,
    format="%(levelname)s  %(name)s: %(message)s",
)

import httpx
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from config import settings
from routers import documents, export, qa, summary


@asynccontextmanager
async def lifespan(app: FastAPI):
    os.makedirs(settings.upload_dir, exist_ok=True)
    os.makedirs(settings.chroma_persist_dir, exist_ok=True)
    yield


app = FastAPI(
    title="ClarityAI",
    description="Document intelligence API — RAG-powered Q&A and structured summaries",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.cors_origin],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(documents.router, prefix="/api/documents", tags=["documents"])
app.include_router(summary.router, prefix="/api/documents", tags=["summary"])
app.include_router(qa.router, prefix="/api/documents", tags=["qa"])
app.include_router(export.router, prefix="/api/documents", tags=["export"])


@app.get("/api/health", tags=["health"])
async def health():
    from chromadb import PersistentClient

    ollama_ok = False
    try:
        async with httpx.AsyncClient(timeout=3.0) as client:
            r = await client.get(f"{settings.ollama_base_url}/api/tags")
            ollama_ok = r.status_code == 200
    except Exception:
        pass

    try:
        chroma = PersistentClient(path=settings.chroma_persist_dir)
        n_collections = len(chroma.list_collections())
    except Exception:
        n_collections = 0

    return {"status": "ok", "ollama_reachable": ollama_ok, "chroma_collections": n_collections}
