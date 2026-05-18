import asyncio
import json
import re
from datetime import datetime, timezone

from langchain_core.documents import Document
from langchain_core.output_parsers import StrOutputParser
from langchain_ollama import OllamaLLM

from config import settings
from prompts.summary_prompt import summary_prompt
from schemas import DocumentSummary, ExtractedEntity, RiskItem


def _get_llm() -> OllamaLLM:
    return OllamaLLM(
        model=settings.ollama_model,
        base_url=settings.ollama_base_url,
        temperature=0,
    )


def _extract_json(text: str) -> dict:
    text = text.strip()
    text = re.sub(r"^```(?:json)?\s*", "", text)
    text = re.sub(r"\s*```$", "", text)
    try:
        return json.loads(text)
    except json.JSONDecodeError:
        match = re.search(r"\{.*\}", text, re.DOTALL)
        if match:
            return json.loads(match.group())
        raise ValueError(f"Could not parse JSON from LLM response: {text[:200]}")


async def generate_summary(doc_id: str, chunks: list[Document], filename: str) -> DocumentSummary:
    full_text = " ".join(c.page_content for c in chunks)
    excerpt = full_text[:3000]

    chain = summary_prompt | _get_llm() | StrOutputParser()
    raw = await asyncio.to_thread(chain.invoke, {"document_text": excerpt})

    data = _extract_json(raw)

    entities = [
        ExtractedEntity(text=e.get("text", ""), type=e.get("type", "OTHER"))
        for e in data.get("entities", [])
        if e.get("text")
    ]
    risks = [
        RiskItem(description=r.get("description", ""), severity=r.get("severity", "low"))
        for r in data.get("risks", [])
        if r.get("description")
    ]

    return DocumentSummary(
        doc_id=doc_id,
        title=data.get("title") or filename,
        key_points=data.get("key_points", []),
        entities=entities,
        important_dates=data.get("important_dates", []),
        risks=risks,
        generated_at=datetime.now(timezone.utc),
        model_used=settings.ollama_model,
    )
