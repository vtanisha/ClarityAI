from langchain_core.documents import Document


def load_pdf(path: str, doc_id: str, filename: str) -> list[Document]:
    import fitz  # PyMuPDF

    pdf = fitz.open(path)
    docs: list[Document] = []

    for page_num in range(pdf.page_count):
        page = pdf[page_num]
        text = page.get_text("text").strip()
        if not text:
            continue
        docs.append(
            Document(
                page_content=text,
                metadata={
                    "doc_id": doc_id,
                    "filename": filename,
                    "page": page_num + 1,
                    "source": f"{filename}#page={page_num + 1}",
                },
            )
        )

    pdf.close()
    return docs
