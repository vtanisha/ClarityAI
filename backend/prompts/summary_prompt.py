from langchain_core.prompts import PromptTemplate

SUMMARY_TEMPLATE = """\
You are a document analyst. Read the following document excerpt and extract structured information.

DOCUMENT:
{document_text}

Respond ONLY with a valid JSON object matching this exact schema. \
Do not include markdown fences, explanations, or any text outside the JSON.

{{
  "title": "<concise document title, max 10 words>",
  "key_points": ["<point 1>", "<point 2>", "<up to 7 points max>"],
  "entities": [
    {{"text": "<entity text>", "type": "<PERSON|ORG|DATE|LOCATION|AMOUNT|OTHER>"}}
  ],
  "important_dates": ["<date string as it appears in document>"],
  "risks": [
    {{"description": "<risk description>", "severity": "<low|medium|high>"}}
  ]
}}

JSON:"""

summary_prompt = PromptTemplate(
    input_variables=["document_text"],
    template=SUMMARY_TEMPLATE,
)
