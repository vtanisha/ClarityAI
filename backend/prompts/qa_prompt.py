from langchain_core.prompts import PromptTemplate

QA_TEMPLATE = """\
You are a precise document assistant. Answer the question using ONLY the provided context.
If the answer is not in the context, say "I couldn't find that in the document."

Context:
{context}

Question: {question}

Answer:"""

qa_prompt = PromptTemplate(
    input_variables=["context", "question"],
    template=QA_TEMPLATE,
)
