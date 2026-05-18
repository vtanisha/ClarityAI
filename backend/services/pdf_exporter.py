from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import (
    HRFlowable,
    ListFlowable,
    ListItem,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)

from schemas import DocumentSummary

SEVERITY_COLORS = {"low": "#22c55e", "medium": "#f59e0b", "high": "#ef4444"}
ENTITY_COLORS = {
    "PERSON": "#3b82f6",
    "ORG": "#8b5cf6",
    "DATE": "#06b6d4",
    "LOCATION": "#10b981",
    "AMOUNT": "#f97316",
    "OTHER": "#6b7280",
}


async def build_pdf(summary: DocumentSummary, output_path: str):
    doc = SimpleDocTemplate(
        output_path,
        pagesize=A4,
        leftMargin=20 * mm,
        rightMargin=20 * mm,
        topMargin=20 * mm,
        bottomMargin=20 * mm,
    )

    styles = getSampleStyleSheet()
    title_style = ParagraphStyle("Title", parent=styles["Title"], fontSize=22, spaceAfter=6, textColor=colors.HexColor("#1e293b"))
    h2_style = ParagraphStyle("H2", parent=styles["Heading2"], fontSize=13, spaceBefore=14, spaceAfter=4, textColor=colors.HexColor("#334155"))
    body_style = ParagraphStyle("Body", parent=styles["Normal"], fontSize=10, leading=15, textColor=colors.HexColor("#475569"))
    meta_style = ParagraphStyle("Meta", parent=styles["Normal"], fontSize=8, textColor=colors.HexColor("#94a3b8"))
    badge_style = ParagraphStyle("Badge", parent=styles["Normal"], fontSize=9, textColor=colors.white)

    elements = []

    # Header
    elements.append(Paragraph("ClarityAI", ParagraphStyle("Brand", parent=styles["Normal"], fontSize=10, textColor=colors.HexColor("#6366f1"))))
    elements.append(Paragraph(summary.title, title_style))
    elements.append(Paragraph(f"Generated {summary.generated_at.strftime('%B %d, %Y %H:%M UTC')} · Model: {summary.model_used}", meta_style))
    elements.append(Spacer(1, 4 * mm))
    elements.append(HRFlowable(width="100%", thickness=1, color=colors.HexColor("#e2e8f0")))
    elements.append(Spacer(1, 4 * mm))

    # Key Points
    if summary.key_points:
        elements.append(Paragraph("Key Points", h2_style))
        items = [ListItem(Paragraph(pt, body_style), leftIndent=10) for pt in summary.key_points]
        elements.append(ListFlowable(items, bulletType="bullet", start="•"))
        elements.append(Spacer(1, 3 * mm))

    # Important Dates
    if summary.important_dates:
        elements.append(Paragraph("Important Dates", h2_style))
        date_rows = [[Paragraph(d, body_style)] for d in summary.important_dates]
        t = Table(date_rows, colWidths=["100%"])
        t.setStyle(TableStyle([("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#f8fafc")), ("BOX", (0, 0), (-1, -1), 0.5, colors.HexColor("#e2e8f0")), ("ROWBACKGROUNDS", (0, 0), (-1, -1), [colors.HexColor("#f8fafc"), colors.white])]))
        elements.append(t)
        elements.append(Spacer(1, 3 * mm))

    # Entities
    if summary.entities:
        elements.append(Paragraph("Entities", h2_style))
        entity_rows = [[
            Paragraph(e.text, body_style),
            Paragraph(f'<font color="{ENTITY_COLORS.get(e.type, "#6b7280")}">{e.type}</font>', body_style),
        ] for e in summary.entities]
        t = Table(entity_rows, colWidths=["70%", "30%"])
        t.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#f8fafc")),
            ("ROWBACKGROUNDS", (0, 0), (-1, -1), [colors.HexColor("#f8fafc"), colors.white]),
            ("BOX", (0, 0), (-1, -1), 0.5, colors.HexColor("#e2e8f0")),
            ("GRID", (0, 0), (-1, -1), 0.25, colors.HexColor("#e2e8f0")),
        ]))
        elements.append(t)
        elements.append(Spacer(1, 3 * mm))

    # Risks
    if summary.risks:
        elements.append(Paragraph("Risk Flags", h2_style))
        for risk in summary.risks:
            sev_color = colors.HexColor(SEVERITY_COLORS.get(risk.severity, "#6b7280"))
            row = Table(
                [[Paragraph(risk.description, body_style), Paragraph(risk.severity.upper(), ParagraphStyle("Sev", parent=styles["Normal"], fontSize=8, textColor=sev_color))]],
                colWidths=["80%", "20%"],
            )
            row.setStyle(TableStyle([
                ("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#fff7ed") if risk.severity == "high" else colors.white),
                ("BOX", (0, 0), (-1, -1), 0.5, sev_color),
                ("TOPPADDING", (0, 0), (-1, -1), 4),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
            ]))
            elements.append(row)
            elements.append(Spacer(1, 1.5 * mm))

    doc.build(elements)
