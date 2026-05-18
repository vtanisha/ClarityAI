import logging
import traceback
import uuid

import aiofiles
from fastapi import APIRouter, BackgroundTasks, HTTPException, UploadFile

from config import settings
from schemas import DocumentUploadResponse
from services.ingest import ingest_document

log = logging.getLogger(__name__)

router = APIRouter()

_doc_status: dict[str, dict] = {}


@router.post("/upload", response_model=DocumentUploadResponse)
async def upload_document(file: UploadFile, background_tasks: BackgroundTasks):
    if file.content_type not in ("application/pdf", "application/octet-stream"):
        if not (file.filename or "").lower().endswith(".pdf"):
            raise HTTPException(status_code=400, detail="Only PDF files are accepted")

    content = await file.read()
    if len(content) > settings.max_upload_bytes:
        raise HTTPException(status_code=413, detail="File exceeds 20 MB limit")

    doc_id = uuid.uuid4().hex
    dest = f"{settings.upload_dir}/{doc_id}.pdf"

    async with aiofiles.open(dest, "wb") as f:
        await f.write(content)

    page_count = _count_pages(content)
    _doc_status[doc_id] = {"status": "processing", "filename": file.filename, "page_count": page_count}

    background_tasks.add_task(_run_ingest, doc_id, dest, file.filename or "document.pdf")

    return DocumentUploadResponse(
        doc_id=doc_id,
        filename=file.filename or "document.pdf",
        page_count=page_count,
        status="processing",
    )


@router.get("/{doc_id}", response_model=DocumentUploadResponse)
async def get_document(doc_id: str):
    entry = _doc_status.get(doc_id)
    if not entry:
        raise HTTPException(status_code=404, detail="Document not found")
    return DocumentUploadResponse(
        doc_id=doc_id,
        filename=entry["filename"],
        page_count=entry["page_count"],
        status=entry["status"],
        error_message=entry.get("error_message"),
    )


def _count_pages(content: bytes) -> int:
    try:
        import fitz
        doc = fitz.open(stream=content, filetype="pdf")
        return doc.page_count
    except Exception:
        return 0


async def _run_ingest(doc_id: str, path: str, filename: str):
    log.info("ingest starting — doc_id=%s", doc_id[:8])
    try:
        await ingest_document(doc_id, path, filename)
        _doc_status[doc_id]["status"] = "ready"
        log.info("ingest complete — doc_id=%s", doc_id[:8])
    except Exception as e:
        _doc_status[doc_id]["status"] = "error"
        _doc_status[doc_id]["error_message"] = str(e)
        log.error("ingest FAILED — doc_id=%s\n%s", doc_id[:8], traceback.format_exc())


@router.get("/{doc_id}/debug")
async def debug_document(doc_id: str):
    """Shows full status + error for a document. Use this when processing fails."""
    entry = _doc_status.get(doc_id)
    if not entry:
        raise HTTPException(status_code=404, detail="Document not found")
    return entry
