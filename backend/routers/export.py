import json
import tempfile

from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse, JSONResponse

from services.pdf_exporter import build_pdf
from services.vector_store import get_summary

router = APIRouter()


@router.get("/{doc_id}/export/json")
async def export_json(doc_id: str):
    summary = await get_summary(doc_id)
    if not summary:
        raise HTTPException(status_code=404, detail="Summary not found")
    return JSONResponse(
        content=json.loads(summary.model_dump_json()),
        headers={"Content-Disposition": f'attachment; filename="clarity_{doc_id}.json"'},
    )


@router.get("/{doc_id}/export/pdf")
async def export_pdf(doc_id: str):
    summary = await get_summary(doc_id)
    if not summary:
        raise HTTPException(status_code=404, detail="Summary not found")

    tmp = tempfile.NamedTemporaryFile(suffix=".pdf", delete=False)
    await build_pdf(summary, tmp.name)

    return FileResponse(
        tmp.name,
        media_type="application/pdf",
        filename=f"clarity_{doc_id}.pdf",
    )
