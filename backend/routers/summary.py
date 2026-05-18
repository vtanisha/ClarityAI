from fastapi import APIRouter, HTTPException

from schemas import DocumentSummary
from services.vector_store import get_summary

router = APIRouter()


@router.get("/{doc_id}/summary", response_model=DocumentSummary)
async def get_document_summary(doc_id: str):
    summary = await get_summary(doc_id)
    if not summary:
        raise HTTPException(status_code=404, detail="Summary not found — document may still be processing")
    return summary
