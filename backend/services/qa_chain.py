import asyncio

from langchain_core.documents import Document
from langchain_core.output_parsers import StrOutputParser
from langchain_core.runnables import RunnablePassthrough
from langchain_ollama import OllamaLLM

from config import settings
from prompts.qa_prompt import qa_prompt
from schemas import AskResponse, SourceChunk
from services.vector_store import get_retriever


def _get_llm() -> OllamaLLM:
    return OllamaLLM(
        model=settings.ollama_model,
        base_url=settings.ollama_base_url,
        temperature=0,
    )


def _format_docs(docs: list[Document]) -> str:
    return "\n\n".join(d.page_content for d in docs)


async def answer_question(doc_id: str, question: str) -> AskResponse:
    retriever = get_retriever(doc_id)

    source_docs = await asyncio.to_thread(retriever.invoke, question)
    if not source_docs:
        raise ValueError(f"Document {doc_id} not found or not ready")

    chain = (
        {"context": retriever | _format_docs, "question": RunnablePassthrough()}
        | qa_prompt
        | _get_llm()
        | StrOutputParser()
    )

    answer = await asyncio.to_thread(chain.invoke, question)

    seen_pages: set[int] = set()
    sources: list[SourceChunk] = []
    for doc in source_docs:
        page = doc.metadata.get("page", 0)
        if page not in seen_pages:
            seen_pages.add(page)
            snippet = doc.page_content[:200].replace("\n", " ").strip()
            sources.append(SourceChunk(page=page, snippet=snippet))

    return AskResponse(answer=answer, sources=sources, doc_id=doc_id)
