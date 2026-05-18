from __future__ import annotations

from datetime import datetime
from typing import Literal

from pydantic import BaseModel, Field


class DocumentUploadResponse(BaseModel):
    doc_id: str
    filename: str
    page_count: int
    status: Literal["processing", "ready", "error"]
    error_message: str | None = None


class ExtractedEntity(BaseModel):
    text: str
    type: str  # PERSON | ORG | DATE | LOCATION | AMOUNT | OTHER


class RiskItem(BaseModel):
    description: str
    severity: Literal["low", "medium", "high"]


class DocumentSummary(BaseModel):
    doc_id: str
    title: str
    key_points: list[str] = Field(default_factory=list)
    entities: list[ExtractedEntity] = Field(default_factory=list)
    important_dates: list[str] = Field(default_factory=list)
    risks: list[RiskItem] = Field(default_factory=list)
    generated_at: datetime
    model_used: str


class AskRequest(BaseModel):
    question: str = Field(min_length=3, max_length=500)


class SourceChunk(BaseModel):
    page: int
    snippet: str


class AskResponse(BaseModel):
    answer: str
    sources: list[SourceChunk]
    doc_id: str


class HealthResponse(BaseModel):
    status: Literal["ok"]
    ollama_reachable: bool
    chroma_collections: int
