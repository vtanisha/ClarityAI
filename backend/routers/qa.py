from fastapi import APIRouter, HTTPException

from schemas import AskRequest, AskResponse
from services.qa_chain import answer_question

router = APIRouter()


@router.post("/{doc_id}/ask", response_model=AskResponse)
async def ask_question(doc_id: str, body: AskRequest):
    try:
        result = await answer_question(doc_id, body.question)
        return result
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"QA error: {e}")
