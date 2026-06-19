from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import mm, cm
from reportlab.lib import colors
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle,
    HRFlowable, KeepTogether, PageBreak
)
from reportlab.lib.enums import TA_LEFT, TA_CENTER, TA_JUSTIFY
from reportlab.platypus import Flowable

# ── Color Palette ────────────────────────────────────────────────────────────
DARK_NAVY   = colors.HexColor("#0D1B2A")
MID_BLUE    = colors.HexColor("#1B4F72")
ACCENT_BLUE = colors.HexColor("#2E86C1")
ACCENT_TEAL = colors.HexColor("#17A589")
LIGHT_BG    = colors.HexColor("#EBF5FB")
LIGHT_TEAL  = colors.HexColor("#E8F8F5")
LIGHT_GREY  = colors.HexColor("#F2F3F4")
DARK_TEXT   = colors.HexColor("#1A1A2E")
MID_TEXT    = colors.HexColor("#34495E")
WHITE       = colors.white
AMBER       = colors.HexColor("#E67E22")
AMBER_LIGHT = colors.HexColor("#FEF9E7")
RED_SOFT    = colors.HexColor("#E74C3C")


# ── Custom Flowables ─────────────────────────────────────────────────────────
class ColorBar(Flowable):
    """Decorative left-border color bar for section headers."""
    def __init__(self, width, height, bar_color, bg_color=None):
        Flowable.__init__(self)
        self.width = width
        self.height = height
        self.bar_color = bar_color
        self.bg_color = bg_color

    def draw(self):
        if self.bg_color:
            self.canv.setFillColor(self.bg_color)
            self.canv.rect(0, 0, self.width, self.height, fill=1, stroke=0)
        self.canv.setFillColor(self.bar_color)
        self.canv.rect(0, 0, 4, self.height, fill=1, stroke=0)


class PhaseTag(Flowable):
    """Pill-shaped tag badge."""
    def __init__(self, text, bg_color, text_color=WHITE, width=90, height=20):
        Flowable.__init__(self)
        self.text = text
        self.bg_color = bg_color
        self.text_color = text_color
        self.width = width
        self.height = height

    def draw(self):
        self.canv.setFillColor(self.bg_color)
        self.canv.roundRect(0, 0, self.width, self.height, 8, fill=1, stroke=0)
        self.canv.setFillColor(self.text_color)
        self.canv.setFont("Helvetica-Bold", 8)
        self.canv.drawCentredString(self.width / 2, 5, self.text)


# ── Style Definitions ─────────────────────────────────────────────────────────
def build_styles():
    base = getSampleStyleSheet()

    styles = {
        "cover_title": ParagraphStyle(
            "cover_title", parent=base["Title"],
            fontSize=32, leading=40, textColor=WHITE,
            fontName="Helvetica-Bold", alignment=TA_CENTER, spaceAfter=6,
        ),
        "cover_subtitle": ParagraphStyle(
            "cover_subtitle", parent=base["Normal"],
            fontSize=14, textColor=colors.HexColor("#AED6F1"),
            fontName="Helvetica", alignment=TA_CENTER, spaceAfter=4,
        ),
        "cover_meta": ParagraphStyle(
            "cover_meta", parent=base["Normal"],
            fontSize=10, textColor=colors.HexColor("#85C1E9"),
            fontName="Helvetica", alignment=TA_CENTER,
        ),
        "h1": ParagraphStyle(
            "h1", parent=base["Heading1"],
            fontSize=20, leading=26, textColor=DARK_NAVY,
            fontName="Helvetica-Bold", spaceBefore=22, spaceAfter=6,
        ),
        "h2": ParagraphStyle(
            "h2", parent=base["Heading2"],
            fontSize=14, leading=18, textColor=MID_BLUE,
            fontName="Helvetica-Bold", spaceBefore=16, spaceAfter=4,
        ),
        "h3": ParagraphStyle(
            "h3", parent=base["Heading3"],
            fontSize=11, leading=15, textColor=ACCENT_BLUE,
            fontName="Helvetica-Bold", spaceBefore=10, spaceAfter=3,
        ),
        "body": ParagraphStyle(
            "body", parent=base["Normal"],
            fontSize=10, leading=16, textColor=DARK_TEXT,
            fontName="Helvetica", spaceAfter=6, alignment=TA_JUSTIFY,
        ),
        "body_small": ParagraphStyle(
            "body_small", parent=base["Normal"],
            fontSize=9, leading=14, textColor=MID_TEXT,
            fontName="Helvetica", spaceAfter=4, alignment=TA_JUSTIFY,
        ),
        "bullet": ParagraphStyle(
            "bullet", parent=base["Normal"],
            fontSize=10, leading=15, textColor=DARK_TEXT,
            fontName="Helvetica", spaceAfter=3,
            leftIndent=14, firstLineIndent=0,
        ),
        "sub_bullet": ParagraphStyle(
            "sub_bullet", parent=base["Normal"],
            fontSize=9, leading=14, textColor=MID_TEXT,
            fontName="Helvetica", spaceAfter=2,
            leftIndent=28, firstLineIndent=0,
        ),
        "note": ParagraphStyle(
            "note", parent=base["Normal"],
            fontSize=9, leading=14, textColor=colors.HexColor("#6E2F00"),
            fontName="Helvetica-Oblique", spaceAfter=4,
            leftIndent=10, rightIndent=10,
        ),
        "tag_label": ParagraphStyle(
            "tag_label", parent=base["Normal"],
            fontSize=8, textColor=WHITE, fontName="Helvetica-Bold",
        ),
        "toc_entry": ParagraphStyle(
            "toc_entry", parent=base["Normal"],
            fontSize=10, leading=18, textColor=MID_BLUE,
            fontName="Helvetica", leftIndent=0,
        ),
        "toc_sub": ParagraphStyle(
            "toc_sub", parent=base["Normal"],
            fontSize=9, leading=16, textColor=MID_TEXT,
            fontName="Helvetica", leftIndent=16,
        ),
        "chapter_label": ParagraphStyle(
            "chapter_label", parent=base["Normal"],
            fontSize=9, textColor=ACCENT_TEAL, fontName="Helvetica-Bold",
            spaceAfter=2, spaceBefore=14,
        ),
        "footer": ParagraphStyle(
            "footer", parent=base["Normal"],
            fontSize=8, textColor=colors.HexColor("#999999"),
            fontName="Helvetica", alignment=TA_CENTER,
        ),
    }
    return styles


# ── Helper Builders ───────────────────────────────────────────────────────────
def section_header(title, styles, color=ACCENT_BLUE, bg=LIGHT_BG):
    """Returns a styled section header block."""
    return [
        HRFlowable(width="100%", thickness=1, color=color, spaceAfter=4),
        Paragraph(title, styles["h2"]),
    ]


def info_box(title, paragraphs, styles, bg=LIGHT_BG, bar=ACCENT_BLUE):
    """Bordered info box with title."""
    content = f"<b>{title}</b><br/>" + "<br/>".join(paragraphs)
    return Table(
        [[Paragraph(content, styles["body_small"])]],
        colWidths=[155 * mm],
        style=TableStyle([
            ("BACKGROUND", (0, 0), (-1, -1), bg),
            ("LEFTPADDING", (0, 0), (-1, -1), 12),
            ("RIGHTPADDING", (0, 0), (-1, -1), 10),
            ("TOPPADDING", (0, 0), (-1, -1), 8),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 8),
            ("LINEAFTER", (0, 0), (-1, -1), 0, WHITE),
            ("LINEBEFORE", (0, 0), (0, -1), 4, bar),
            ("ROWBACKGROUNDS", (0, 0), (-1, -1), [bg]),
        ]),
    )


def tool_table(rows, styles):
    """Table: Tool | Why Use It."""
    header = [
        Paragraph("<b>Tool / Technology</b>", ParagraphStyle(
            "th", parent=styles["body_small"],
            textColor=WHITE, fontName="Helvetica-Bold")),
        Paragraph("<b>Purpose</b>", ParagraphStyle(
            "th2", parent=styles["body_small"],
            textColor=WHITE, fontName="Helvetica-Bold")),
        Paragraph("<b>Why This Choice</b>", ParagraphStyle(
            "th3", parent=styles["body_small"],
            textColor=WHITE, fontName="Helvetica-Bold")),
    ]
    data = [header]
    for i, (tool, purpose, reason) in enumerate(rows):
        bg = LIGHT_BG if i % 2 == 0 else WHITE
        data.append([
            Paragraph(f"<b>{tool}</b>", styles["body_small"]),
            Paragraph(purpose, styles["body_small"]),
            Paragraph(reason, styles["body_small"]),
        ])

    return Table(
        data,
        colWidths=[38 * mm, 48 * mm, 69 * mm],
        style=TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), MID_BLUE),
            ("TEXTCOLOR", (0, 0), (-1, 0), WHITE),
            ("ALIGN", (0, 0), (-1, -1), "LEFT"),
            ("VALIGN", (0, 0), (-1, -1), "TOP"),
            ("TOPPADDING", (0, 0), (-1, -1), 6),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
            ("LEFTPADDING", (0, 0), (-1, -1), 7),
            ("RIGHTPADDING", (0, 0), (-1, -1), 7),
            ("GRID", (0, 0), (-1, -1), 0.4, colors.HexColor("#D5D8DC")),
            ("ROWBACKGROUNDS", (0, 1), (-1, -1), [LIGHT_BG, WHITE]),
        ]),
    )


def feature_table(rows, styles, col_widths=None):
    """Two-column feature breakdown table."""
    if col_widths is None:
        col_widths = [50 * mm, 105 * mm]
    header = [
        Paragraph("<b>Feature / Task</b>", ParagraphStyle(
            "th", parent=styles["body_small"], textColor=WHITE, fontName="Helvetica-Bold")),
        Paragraph("<b>What the Developer Must Deliver</b>", ParagraphStyle(
            "th2", parent=styles["body_small"], textColor=WHITE, fontName="Helvetica-Bold")),
    ]
    data = [header]
    for feature, detail in rows:
        data.append([
            Paragraph(f"<b>{feature}</b>", styles["body_small"]),
            Paragraph(detail, styles["body_small"]),
        ])
    return Table(
        data,
        colWidths=col_widths,
        style=TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), ACCENT_TEAL),
            ("TEXTCOLOR", (0, 0), (-1, 0), WHITE),
            ("ALIGN", (0, 0), (-1, -1), "LEFT"),
            ("VALIGN", (0, 0), (-1, -1), "TOP"),
            ("TOPPADDING", (0, 0), (-1, -1), 6),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
            ("LEFTPADDING", (0, 0), (-1, -1), 7),
            ("RIGHTPADDING", (0, 0), (-1, -1), 7),
            ("GRID", (0, 0), (-1, -1), 0.4, colors.HexColor("#D5D8DC")),
            ("ROWBACKGROUNDS", (0, 1), (-1, -1), [LIGHT_TEAL, WHITE]),
        ]),
    )


def warning_box(text, styles):
    return Table(
        [[Paragraph(f"&#9888;  <b>Important:</b>  {text}", styles["note"])]],
        colWidths=[155 * mm],
        style=TableStyle([
            ("BACKGROUND", (0, 0), (-1, -1), AMBER_LIGHT),
            ("LINEBEFORE", (0, 0), (0, -1), 4, AMBER),
            ("LEFTPADDING", (0, 0), (-1, -1), 12),
            ("RIGHTPADDING", (0, 0), (-1, -1), 10),
            ("TOPPADDING", (0, 0), (-1, -1), 8),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 8),
        ]),
    )


# ── Page Templates ────────────────────────────────────────────────────────────
def on_page(canvas, doc):
    """Draw header/footer on every page except cover."""
    if doc.page == 1:
        return
    w, h = A4
    # Top strip
    canvas.setFillColor(DARK_NAVY)
    canvas.rect(0, h - 18 * mm, w, 18 * mm, fill=1, stroke=0)
    canvas.setFillColor(WHITE)
    canvas.setFont("Helvetica-Bold", 9)
    canvas.drawString(15 * mm, h - 11 * mm, "Vehicle Tracking System")
    canvas.setFont("Helvetica", 9)
    canvas.drawRightString(w - 15 * mm, h - 11 * mm, "Phase 3 — Developer Guide")
    # Bottom line
    canvas.setStrokeColor(colors.HexColor("#D5D8DC"))
    canvas.setLineWidth(0.5)
    canvas.line(15 * mm, 14 * mm, w - 15 * mm, 14 * mm)
    canvas.setFillColor(MID_TEXT)
    canvas.setFont("Helvetica", 8)
    canvas.drawCentredString(w / 2, 9 * mm, f"Page {doc.page}")
    canvas.drawString(15 * mm, 9 * mm, "CONFIDENTIAL — Internal Development Use Only")
    canvas.drawRightString(w - 15 * mm, 9 * mm, "Version 1.0")


# ── Cover Page ────────────────────────────────────────────────────────────────
def build_cover(styles):
    story = []
    # Full-page navy background via a large colored rect
    story.append(Spacer(1, 0))  # placeholder; actual bg drawn in canvas

    # We'll simulate cover with a big table
    cover_inner = [
        Paragraph("VEHICLE TRACKING SYSTEM", styles["cover_subtitle"]),
        Spacer(1, 4),
        Paragraph("Phase 3 Developer Guide", styles["cover_title"]),
        Spacer(1, 6),
        Paragraph("Android Application &amp; ESP32 Receiver Unit", styles["cover_subtitle"]),
        Spacer(1, 30),
    ]
    cover_table = Table(
        [
            [Table([[item] for item in cover_inner],
                   colWidths=[155 * mm],
                   style=TableStyle([
                       ("BACKGROUND", (0, 0), (-1, -1), DARK_NAVY),
                       ("LEFTPADDING", (0, 0), (-1, -1), 20),
                       ("RIGHTPADDING", (0, 0), (-1, -1), 20),
                       ("TOPPADDING", (0, 0), (-1, -1), 6),
                       ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
                   ]))]
        ],
        colWidths=[170 * mm],
        style=TableStyle([
            ("BACKGROUND", (0, 0), (-1, -1), DARK_NAVY),
            ("TOPPADDING", (0, 0), (-1, -1), 50),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 50),
            ("LEFTPADDING", (0, 0), (-1, -1), 0),
            ("RIGHTPADDING", (0, 0), (-1, -1), 0),
        ]),
    )
    story.append(cover_table)
    # Metadata strip
    meta_rows = [
        ["Document Type", "Phase 3 Development Specification"],
        ["Scope", "Android Mobile App + ESP32 Hardware Firmware"],
        ["Backend API", "FastAPI (Phase 1 & 2 — already complete)"],
        ["Audience", "Android Developer / Embedded Firmware Engineer"],
        ["Version", "1.0"],
    ]
    meta_table = Table(
        meta_rows,
        colWidths=[50 * mm, 105 * mm],
        style=TableStyle([
            ("BACKGROUND", (0, 0), (0, -1), MID_BLUE),
            ("BACKGROUND", (1, 0), (1, -1), DARK_NAVY),
            ("TEXTCOLOR", (0, 0), (-1, -1), WHITE),
            ("FONT", (0, 0), (0, -1), "Helvetica-Bold", 9),
            ("FONT", (1, 0), (1, -1), "Helvetica", 9),
            ("TOPPADDING", (0, 0), (-1, -1), 7),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 7),
            ("LEFTPADDING", (0, 0), (-1, -1), 12),
            ("GRID", (0, 0), (-1, -1), 0.3, colors.HexColor("#2980B9")),
        ]),
    )
    story.append(meta_table)
    story.append(PageBreak())
    return story


# ── Table of Contents ─────────────────────────────────────────────────────────
def build_toc(styles):
    story = []
    story.append(Paragraph("Table of Contents", styles["h1"]))
    story.append(HRFlowable(width="100%", thickness=2, color=ACCENT_BLUE, spaceAfter=10))

    entries = [
        ("1.", "Project Overview & Phase Recap", None),
        ("2.", "Android Application Development", None),
        ("", "2.1  Architecture & Project Structure", True),
        ("", "2.2  Authentication Module", True),
        ("", "2.3  Map & Search Module", True),
        ("", "2.4  Travel Distance Module", True),
        ("", "2.5  Nearby Places Module", True),
        ("", "2.6  Notifications Module", True),
        ("", "2.7  Recommended Tool Stack — Android", True),
        ("3.", "ESP32 Receiver Unit Development", None),
        ("", "3.1  Hardware Overview", True),
        ("", "3.2  Connectivity & API Communication", True),
        ("", "3.3  Display Handling", True),
        ("", "3.4  Notification Sync from Backend", True),
        ("", "3.5  Recommended Tool Stack — ESP32", True),
        ("4.", "API Integration Reference", None),
        ("5.", "Security Considerations", None),
    ]
    for num, title, is_sub in entries:
        if is_sub:
            story.append(Paragraph(f"&nbsp;&nbsp;&nbsp;&nbsp;{num} {title}", styles["toc_sub"]))
        else:
            story.append(Paragraph(f"<b>{num} {title}</b>", styles["toc_entry"]))
    story.append(PageBreak())
    return story


# ── Section 1: Overview ───────────────────────────────────────────────────────
def build_overview(styles):
    story = []
    story.append(Paragraph("SECTION 1", styles["chapter_label"]))
    story.append(Paragraph("Project Overview & Phase Recap", styles["h1"]))
    story.append(HRFlowable(width="100%", thickness=2, color=ACCENT_BLUE, spaceAfter=8))

    story.append(Paragraph(
        "The Vehicle Tracking System is a multi-phase project designed to provide end-to-end "
        "vehicle monitoring, user-driven map interaction, and IoT-driven notifications. "
        "Phases 1 and 2 established the backend REST API using FastAPI, with SQLite as the "
        "persistence layer. The backend is now fully operational and exposes all data-handling "
        "endpoints required for Phase 3.",
        styles["body"]
    ))

    story.append(Paragraph("Phase Summary", styles["h2"]))
    phase_rows = [
        ["Phase 1", "Backend Foundation", "FastAPI REST API, SQLite schema, all CRUD endpoints live."],
        ["Phase 2", "Backend Hardening", "Pydantic validation, password hashing, ESP32 notification column added."],
        ["Phase 3 ★", "Client Development", "Android App (full-featured) + ESP32 Receiver Unit firmware."],
    ]
    phase_table = Table(
        [["Phase", "Name", "Status / Scope"]] + phase_rows,
        colWidths=[22 * mm, 40 * mm, 93 * mm],
        style=TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), DARK_NAVY),
            ("TEXTCOLOR", (0, 0), (-1, 0), WHITE),
            ("FONT", (0, 0), (-1, 0), "Helvetica-Bold", 9),
            ("FONT", (0, 1), (-1, -1), "Helvetica", 9),
            ("BACKGROUND", (0, 3), (-1, 3), colors.HexColor("#D6EAF8")),
            ("FONT", (0, 3), (0, 3), "Helvetica-Bold", 9),
            ("FONT", (1, 3), (-1, 3), "Helvetica-Bold", 9),
            ("TEXTCOLOR", (0, 3), (-1, 3), DARK_NAVY),
            ("GRID", (0, 0), (-1, -1), 0.4, colors.HexColor("#AED6F1")),
            ("TOPPADDING", (0, 0), (-1, -1), 7),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 7),
            ("LEFTPADDING", (0, 0), (-1, -1), 8),
            ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ]),
    )
    story.append(phase_table)
    story.append(Spacer(1, 10))

    story.append(Paragraph("What Phase 3 Must Achieve", styles["h2"]))
    goals = [
        "Deliver a fully functional Android application that consumes every endpoint exposed by the Phase 1/2 backend.",
        "Develop firmware for an ESP32 Super Mini device that connects to the backend over Wi-Fi, pulls notification data, and displays it on a vehicle-mounted screen.",
        "Ensure both clients are independently deployable and communicate only through the documented REST API — no direct database access.",
        "Maintain backward compatibility with the existing backend schema without modifying it.",
    ]
    for g in goals:
        story.append(Paragraph(f"&#x2714;  {g}", styles["bullet"]))
    story.append(Spacer(1, 6))
    story.append(warning_box(
        "Phase 3 developers must NOT modify database.py, schemas.py, or any backend files. "
        "All integration must be done purely through the documented HTTP API.",
        styles
    ))
    story.append(PageBreak())
    return story


# ── Section 2: Android App ────────────────────────────────────────────────────
def build_android(styles):
    story = []
    story.append(Paragraph("SECTION 2", styles["chapter_label"]))
    story.append(Paragraph("Android Application Development", styles["h1"]))
    story.append(HRFlowable(width="100%", thickness=2, color=ACCENT_BLUE, spaceAfter=8))

    story.append(Paragraph(
        "The Android application is the primary interface through which users interact with "
        "the vehicle tracking system. It must handle account management, real-time map display, "
        "search history logging, travel distance tracking, nearby-place lookups, and notification "
        "browsing — all backed by the Phase 2 REST API.",
        styles["body"]
    ))

    # 2.1 Architecture
    story.append(Paragraph("2.1  Architecture & Project Structure", styles["h2"]))
    story.append(Paragraph(
        "The application must follow the <b>MVVM (Model-View-ViewModel)</b> architectural pattern "
        "with a <b>Repository layer</b> sitting between the ViewModel and the remote data source. "
        "This separation of concerns makes each layer independently testable and keeps UI code "
        "free of business logic.",
        styles["body"]
    ))

    arch_rows = [
        ["UI Layer (View)", "Jetpack Compose screens / composable functions. No business logic here — only render state and emit events."],
        ["ViewModel Layer", "Holds UI state using StateFlow. Calls repository methods, transforms data into UI-ready models."],
        ["Repository Layer", "Single source of truth. Fetches from the remote API via Retrofit; optionally caches in Room for offline use."],
        ["Data Source Layer", "Retrofit service interfaces mapped 1-to-1 against the FastAPI endpoints. Returns raw data models."],
    ]
    story.append(feature_table(arch_rows, styles, col_widths=[45 * mm, 110 * mm]))
    story.append(Spacer(1, 8))

    story.append(info_box(
        "Folder Structure Guideline",
        [
            "feature/ — one sub-package per feature (auth, map, travel, places, notifications)",
            "core/network/ — Retrofit instance, API service interface, auth interceptor",
            "core/db/ — Room database and DAO interfaces",
            "core/model/ — Shared data models (matching API request/response shapes)",
            "core/utils/ — Date formatters, error mappers, extension functions",
        ],
        styles, bg=LIGHT_BG, bar=ACCENT_BLUE
    ))
    story.append(Spacer(1, 8))

    # 2.2 Auth
    story.append(Paragraph("2.2  Authentication Module", styles["h2"]))
    story.append(Paragraph(
        "The backend currently handles authentication via plain user lookup (email + password). "
        "The Android app must implement registration and login screens and persist the logged-in "
        "user's ID locally so it can be attached to every subsequent API request.",
        styles["body"]
    ))

    auth_rows = [
        ["Registration Screen", "Form with username, email, password fields. On submit, calls POST /users. Display inline validation errors. On success navigate to login."],
        ["Login Screen", "Email + password form. Calls GET /users/by-email/{email} to fetch the user record, then compares the hashed password locally (SHA-256 + static salt matching utils.py logic). Store user_id on success."],
        ["Session Persistence", "Store user_id in Jetpack DataStore (encrypted preferences). Restore session automatically on app launch. Provide a logout option that clears stored data."],
        ["Auth Guard", "Any screen that requires login must redirect to the login screen if no session exists. Use a NavGraph with a conditional start destination."],
    ]
    story.append(feature_table(auth_rows, styles))
    story.append(Spacer(1, 6))
    story.append(warning_box(
        "The current backend uses SHA-256 with a static salt. The Android app must replicate "
        "this exact hashing logic for login verification. If the backend upgrades to bcrypt in "
        "future phases, the app must be updated in tandem.",
        styles
    ))
    story.append(Spacer(1, 8))

    # 2.3 Map & Search
    story.append(Paragraph("2.3  Map & Search Module", styles["h2"]))
    story.append(Paragraph(
        "This module displays an interactive map and allows users to search for locations. "
        "Each search must be logged to the backend via the POST /searches endpoint.",
        styles["body"]
    ))

    map_rows = [
        ["Interactive Map View", "Embed a full-screen map using the Google Maps Compose library. The map must show the user's current GPS location with a live marker."],
        ["Location Search Bar", "A top search bar that accepts free-text location queries. Use the Places Autocomplete API for real-time suggestions as the user types."],
        ["Search Logging", "Every time the user selects a search result, silently POST to /searches with the user_id, location_name, and current timestamp. Do not block the UI on this call."],
        ["Search History Screen", "A dedicated screen that GETs /searches?user_id=X and displays past searches in a chronological list. Allow pull-to-refresh."],
        ["Map Camera Control", "When a search result is selected, animate the map camera to centre on that location and drop a pin marker."],
    ]
    story.append(feature_table(map_rows, styles))
    story.append(Spacer(1, 8))

    # 2.4 Travel Distance
    story.append(Paragraph("2.4  Travel Distance Module", styles["h2"]))
    story.append(Paragraph(
        "This module lets users log and review travel records. Distance values may be entered "
        "manually or derived from GPS calculations between two points on the map.",
        styles["body"]
    ))

    travel_rows = [
        ["Log Travel Screen", "Form with destination name and distance (km) fields. On submit, POST to /travel with user_id, distance_km, and destination. Show success/failure feedback."],
        ["Travel History Screen", "GET /travel?user_id=X and show a list of all past travel records with distance and destination. Add a total-distance summary card at the top."],
        ["Optional: GPS Distance", "Allow user to pick two points on the map; calculate the straight-line or road distance using the Maps SDK and auto-fill the distance field."],
    ]
    story.append(feature_table(travel_rows, styles))
    story.append(Spacer(1, 8))

    # 2.5 Nearby Places
    story.append(Paragraph("2.5  Nearby Places Module", styles["h2"]))
    story.append(Paragraph(
        "This module lets the user discover and log nearby places of interest relative to their "
        "current GPS position or a map-selected point.",
        styles["body"]
    ))

    places_rows = [
        ["Places Search", "Use the Google Places Nearby Search API to find businesses/POIs within a configurable radius of the user's location."],
        ["Category Filter", "Provide a filter chip row (e.g. fuel, hospital, restaurant) that is passed as the 'category' parameter in the search. This same value is stored to the backend."],
        ["Log Place", "When a user selects a place result, POST to /places with user_id, place_name, and category. Show a brief toast/snackbar confirmation."],
        ["Saved Places Screen", "GET /places?user_id=X and display logged places grouped by category. Include a map pin option to show any saved place on the map."],
    ]
    story.append(feature_table(places_rows, styles))
    story.append(Spacer(1, 8))

    # 2.6 Notifications
    story.append(Paragraph("2.6  Notifications Module", styles["h2"]))
    story.append(Paragraph(
        "The notifications module bridges in-app alerts with the ESP32 device. The app logs "
        "outgoing notifications to the backend so the ESP32 can pull and display them.",
        styles["body"]
    ))

    notif_rows = [
        ["Notification Log Screen", "GET /notifications?user_id=X and display all past notifications in a timeline view, showing app_name, content, and timestamps."],
        ["Send Notification", "A compose screen where the user selects an app_name (or custom), writes content, and POSTs to /notifications. The esp32_pushed_time field is left null by the app and filled later by the ESP32."],
        ["ESP32 Status Badge", "In the notification list, show a visual badge (e.g. 'Pushed to Device' vs 'Pending') based on whether esp32_pushed_time is populated."],
        ["Pull-to-Refresh", "All list screens must support pull-to-refresh to fetch the latest data from the backend without navigating away."],
    ]
    story.append(feature_table(notif_rows, styles))
    story.append(PageBreak())

    # 2.7 Tool Stack
    story.append(Paragraph("2.7  Recommended Tool Stack — Android", styles["h2"]))
    story.append(Paragraph(
        "The following tools and libraries represent the modern, Google-recommended Android "
        "development ecosystem. Each choice is justified below.",
        styles["body"]
    ))

    tool_rows = [
        ("Kotlin", "Primary language", "Google's official first-class language for Android. Concise, null-safe, and has 100% Java interoperability. Coroutines are built into the language for clean async code."),
        ("Jetpack Compose", "UI framework", "Declarative UI toolkit replacing XML layouts. Reduces boilerplate by 40-60%, makes UI state management natural, and is the official direction from Google as of 2024."),
        ("Android Studio", "IDE", "The only officially supported Android IDE. Provides Compose previews, Layout Inspector, Profiler, and an AVD emulator — all essential for this project."),
        ("Retrofit 2", "HTTP client", "Type-safe REST client for Android. Parses JSON responses directly into Kotlin data classes with zero manual parsing. Integrates seamlessly with Coroutines via suspend functions."),
        ("Gson / Moshi", "JSON serialization", "Converts JSON from the FastAPI responses into Kotlin objects automatically. Moshi is preferred for strict null safety; Gson is simpler to set up."),
        ("OkHttp", "HTTP interceptor layer", "Sits beneath Retrofit to handle logging, timeouts, and future auth token injection. The OkHttp logging interceptor is invaluable during development."),
        ("Jetpack Room", "Local database / cache", "SQLite abstraction for Android. Use it to cache API responses so the app works partially offline. DAO interfaces align cleanly with the backend's data shapes."),
        ("Jetpack DataStore", "Preferences / session", "Replaces SharedPreferences for storing user_id and session state. Async, type-safe, and encryption-ready with the Security library."),
        ("Hilt", "Dependency injection", "Google's official DI framework for Android, built on Dagger. Eliminates manual object wiring for ViewModels, Repositories, and the Retrofit client."),
        ("Jetpack Navigation", "Screen routing", "Compose Navigation handles back-stack, deep links, and conditional routing (e.g. redirect to login). Keeps all route logic in one NavGraph."),
        ("Google Maps Compose", "Map display", "Official Jetpack Compose wrapper around the Maps SDK. Provides MapEffect, Marker, CameraPositionState composables — essential for the map module."),
        ("Places SDK", "Location search", "Google Places Autocomplete and Nearby Search. Required for the search bar suggestions and nearby-places feature."),
        ("Kotlin Coroutines", "Async / concurrency", "Structured concurrency model built into Kotlin. All Retrofit calls and Room queries run on IO dispatchers, keeping the UI thread free."),
        ("JUnit 4 / Mockito", "Unit testing", "Standard Android unit testing stack. Mock Repositories in ViewModel tests and mock the Retrofit service in Repository tests."),
    ]
    story.append(tool_table(tool_rows, styles))
    story.append(PageBreak())
    return story


# ── Section 3: ESP32 ──────────────────────────────────────────────────────────
def build_esp32(styles):
    story = []
    story.append(Paragraph("SECTION 3", styles["chapter_label"]))
    story.append(Paragraph("ESP32 Receiver Unit Development", styles["h1"]))
    story.append(HRFlowable(width="100%", thickness=2, color=ACCENT_TEAL, spaceAfter=8))

    story.append(Paragraph(
        "The ESP32 Super Mini is a compact, Wi-Fi-enabled microcontroller that will be mounted "
        "inside the vehicle. Its role is to periodically contact the backend REST API, retrieve "
        "any pending notifications logged by the Android app, display them on a small screen, "
        "and acknowledge receipt by updating the esp32_pushed_time field.",
        styles["body"]
    ))

    # 3.1 Hardware
    story.append(Paragraph("3.1  Hardware Overview", styles["h2"]))
    story.append(Paragraph(
        "The ESP32 Super Mini combines an Xtensa dual-core processor with built-in 2.4 GHz "
        "Wi-Fi and Bluetooth in a form factor small enough to fit behind a dashboard panel. "
        "The following hardware components are recommended for this build.",
        styles["body"]
    ))

    hw_rows = [
        ["ESP32 Super Mini", "Main controller", "Dual-core 240 MHz, 4 MB Flash, 320 KB RAM, built-in Wi-Fi. Pin-compatible with most breakout accessories."],
        ["0.96\" OLED (SSD1306)", "Notification display", "128x64 pixel I2C display. Lightweight, low power, readable in vehicle ambient light. Connects on just 2 data pins (SDA + SCL)."],
        ["Micro USB / USB-C cable", "Power & flashing", "Power the ESP32 from the vehicle's USB port or a 5 V regulator tapped from the ignition line."],
        ["Optional: Status LED", "Connectivity indicator", "A bi-color LED (green = connected, red = error) gives instant visual feedback without needing the display."],
        ["Optional: Push Button", "Manual refresh", "A single GPIO button allows the driver to manually trigger a notification poll without waiting for the next interval."],
    ]
    story.append(tool_table(hw_rows, styles))
    story.append(Spacer(1, 8))

    story.append(info_box(
        "I2C Wiring for SSD1306 OLED",
        [
            "VCC  →  3.3 V pin on ESP32 Super Mini",
            "GND  →  GND",
            "SDA  →  GPIO 21 (default I2C SDA on ESP32)",
            "SCL  →  GPIO 22 (default I2C SCL on ESP32)",
            "Confirm pin labels on your specific ESP32 Super Mini variant before soldering.",
        ],
        styles, bg=LIGHT_TEAL, bar=ACCENT_TEAL
    ))
    story.append(Spacer(1, 8))

    # 3.2 Connectivity
    story.append(Paragraph("3.2  Connectivity & API Communication", styles["h2"]))
    story.append(Paragraph(
        "The ESP32 uses its built-in Wi-Fi to connect to a local network (vehicle hotspot or "
        "garage/home network) and makes HTTP GET requests to the FastAPI backend. All "
        "communication is over the same RESTful endpoints used by the Android app.",
        styles["body"]
    ))

    conn_rows = [
        ["Wi-Fi Provisioning", "Hard-code SSID and password in a config header during development. In production, consider a BLE provisioning flow or captive portal (WiFiManager library) so credentials can be changed without reflashing."],
        ["HTTP Polling", "Use a repeating timer (millis()-based non-blocking loop) to poll GET /notifications?user_id=X every configurable interval (e.g. 30 seconds). Do not use delay() for timing as it blocks all other operations."],
        ["JSON Parsing", "Parse the JSON array returned by /notifications using the ArduinoJson library. Extract notification_time, app_name, content, and esp32_pushed_time fields."],
        ["Acknowledgement", "After successfully displaying a notification, the firmware should record locally (or via a PATCH/update endpoint if added in a later phase) that the push was handled. For now, log the esp32_pushed_time locally in EEPROM or SPIFFS."],
        ["Error Handling", "If the Wi-Fi drops or the server is unreachable, display a 'No Connection' message on the OLED and retry at the next interval. Do not crash or hang."],
    ]
    story.append(feature_table(conn_rows, styles, col_widths=[45 * mm, 110 * mm]))
    story.append(Spacer(1, 8))

    # 3.3 Display
    story.append(Paragraph("3.3  Display Handling", styles["h2"]))
    story.append(Paragraph(
        "The OLED display is the primary output interface of the receiver unit. Content must "
        "be legible, well-structured, and updated efficiently without screen flicker.",
        styles["body"]
    ))

    display_rows = [
        ["Boot Screen", "On startup, show the project name, firmware version, and a Wi-Fi connecting status. Transition to the idle screen once connected."],
        ["Idle / Status Screen", "When no new notifications are pending, show the current time (synced via NTP), device IP address, and a 'Waiting...' indicator."],
        ["Notification Display", "On receiving a new notification, fill the screen with: app_name on line 1, a divider, and content wrapped across remaining lines. If content is long, scroll it horizontally or vertically using a ticker effect."],
        ["Multi-Notification Queue", "If multiple unread notifications arrive in one poll, display them sequentially with a 5-second pause between each, then return to idle."],
        ["Screen Dimming", "After 60 seconds of no new notifications, reduce OLED brightness (or blank the screen) to extend display lifespan. Wake on next notification or button press."],
    ]
    story.append(feature_table(display_rows, styles, col_widths=[45 * mm, 110 * mm]))
    story.append(Spacer(1, 8))

    # 3.4 Notification Sync
    story.append(Paragraph("3.4  Notification Sync from Backend", styles["h2"]))
    story.append(Paragraph(
        "The ESP32 must intelligently track which notifications it has already displayed to "
        "avoid showing the same message on every poll cycle.",
        styles["body"]
    ))

    sync_rows = [
        ["Last-Seen Tracking", "Store the ID or timestamp of the most recently displayed notification in EEPROM or SPIFFS (flash file system). On each poll, filter the response to only process records newer than the last-seen timestamp."],
        ["SPIFFS vs EEPROM", "Use SPIFFS (SPI Flash File System) if you need to store more than a few bytes (e.g. a JSON config file). Use EEPROM emulation for single values like a last-seen timestamp."],
        ["NTP Time Sync", "Synchronise the ESP32's internal clock with an NTP server on boot and once per hour. This ensures notification_time values are correctly interpreted and displayed."],
        ["User ID Config", "The target user_id must be configurable without reflashing. Store it in SPIFFS as a JSON config file: { \"user_id\": 1, \"poll_interval_sec\": 30 }."],
    ]
    story.append(feature_table(sync_rows, styles, col_widths=[45 * mm, 110 * mm]))
    story.append(Spacer(1, 8))

    # 3.5 Tool Stack ESP32
    story.append(Paragraph("3.5  Recommended Tool Stack — ESP32 Firmware", styles["h2"]))

    esp_tool_rows = [
        ("PlatformIO IDE", "Build system & IDE", "Superior to Arduino IDE for larger projects. Supports dependency management via platformio.ini, multiple build environments, and integrates into VS Code. Handles ESP32 board definitions automatically."),
        ("VS Code + PlatformIO ext.", "Code editor", "Industry-standard editor with IntelliSense for C++, PlatformIO's Serial Monitor, and one-click upload. Far better than Arduino IDE's basic editor."),
        ("Arduino Framework", "Runtime framework", "PlatformIO targets the Arduino framework on ESP32. Gives access to the full Arduino API (WiFi, Wire, Serial) while keeping the project portable."),
        ("WiFi.h (built-in)", "Wi-Fi connectivity", "The ESP32 Arduino core's built-in WiFi library. Handles station mode connection, reconnection callbacks, and returns an IP address once connected."),
        ("HTTPClient.h (built-in)", "HTTP requests", "Built-in HTTP client for ESP32. Handles GET requests, reads the response body as a String, and provides status codes. Sufficient for polling a local API."),
        ("ArduinoJson v6+", "JSON parsing", "The standard JSON library for embedded Arduino/ESP32. Deserialize the /notifications array response into a JsonDocument. Memory-efficient with StaticJsonDocument for known-size responses."),
        ("Adafruit SSD1306", "OLED driver", "Well-maintained library for the SSD1306 OLED. Provides text rendering, line drawing, and page-flip buffering to eliminate flicker. Requires Adafruit GFX as a dependency."),
        ("Adafruit GFX", "Graphics primitives", "Base graphics library used by the SSD1306 driver. Provides font rendering, pixel manipulation, and shape drawing functions."),
        ("NTPClient", "Time synchronisation", "Lightweight NTP client for Arduino/ESP32. Syncs with a public NTP pool and returns Unix timestamps and formatted time strings with minimal code."),
        ("SPIFFS / LittleFS", "Flash file storage", "File system on the ESP32's internal flash. Store config files (user_id, poll interval) and last-seen notification data. LittleFS is preferred over SPIFFS for wear levelling."),
        ("ESPAsyncWebServer (optional)", "Config web portal", "Serve a tiny HTML form over Wi-Fi to let users change user_id or poll interval without reflashing. Useful for non-technical vehicle users."),
    ]
    story.append(tool_table(esp_tool_rows, styles))
    story.append(PageBreak())
    return story


# ── Section 4: API Reference ──────────────────────────────────────────────────
def build_api_ref(styles):
    story = []
    story.append(Paragraph("SECTION 4", styles["chapter_label"]))
    story.append(Paragraph("API Integration Reference", styles["h1"]))
    story.append(HRFlowable(width="100%", thickness=2, color=ACCENT_BLUE, spaceAfter=8))

    story.append(Paragraph(
        "Both the Android app and the ESP32 firmware communicate exclusively through the "
        "following REST endpoints. The base URL must be configurable in both clients to "
        "support different environments (development, staging, production).",
        styles["body"]
    ))

    api_rows = [
        ["GET /health", "Android / ESP32", "Health check on startup to verify connectivity before any data calls."],
        ["POST /users", "Android", "Register a new user. Send username, email, password (pre-hashed with SHA-256 + salt)."],
        ["GET /users/by-email/{email}", "Android", "Login check. Retrieve user record including hashed password for local comparison."],
        ["POST /searches", "Android", "Log a map search. Send user_id, location_name, search_time."],
        ["GET /searches?user_id=", "Android", "Retrieve search history for the current user."],
        ["POST /travel", "Android", "Log a travel record. Send user_id, distance_km, destination."],
        ["GET /travel?user_id=", "Android", "Retrieve travel history for the current user."],
        ["POST /places", "Android", "Log a nearby place. Send user_id, place_name, optional category."],
        ["GET /places?user_id=", "Android", "Retrieve saved nearby places for the current user."],
        ["POST /notifications", "Android", "Create a notification. Send user_id, notification_time, app_name, content."],
        ["GET /notifications?user_id=", "Android + ESP32", "Retrieve notification history. ESP32 polls this endpoint on its interval timer."],
    ]

    hdr = [
        Paragraph("<b>Endpoint</b>", ParagraphStyle("th", parent=styles["body_small"], textColor=WHITE, fontName="Helvetica-Bold")),
        Paragraph("<b>Client</b>", ParagraphStyle("th", parent=styles["body_small"], textColor=WHITE, fontName="Helvetica-Bold")),
        Paragraph("<b>Usage Notes</b>", ParagraphStyle("th", parent=styles["body_small"], textColor=WHITE, fontName="Helvetica-Bold")),
    ]
    data = [hdr]
    for row in api_rows:
        data.append([Paragraph(f"<b>{row[0]}</b>", styles["body_small"]),
                     Paragraph(row[1], styles["body_small"]),
                     Paragraph(row[2], styles["body_small"])])

    story.append(Table(
        data,
        colWidths=[55 * mm, 28 * mm, 72 * mm],
        style=TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), DARK_NAVY),
            ("TEXTCOLOR", (0, 0), (-1, 0), WHITE),
            ("ROWBACKGROUNDS", (0, 1), (-1, -1), [LIGHT_BG, WHITE]),
            ("GRID", (0, 0), (-1, -1), 0.4, colors.HexColor("#D5D8DC")),
            ("TOPPADDING", (0, 0), (-1, -1), 6),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
            ("LEFTPADDING", (0, 0), (-1, -1), 7),
            ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ]),
    ))
    story.append(Spacer(1, 10))
    story.append(info_box(
        "Base URL Configuration",
        [
            "Android: Store BASE_URL in local.properties or a BuildConfig field. Use http://10.0.2.2:8000 for AVD emulator (maps to host localhost), or the actual server IP for physical device testing.",
            "ESP32: Store the server IP and port in the SPIFFS config file as { \"base_url\": \"http://192.168.1.100:8000\" }. Never hard-code IPs in firmware source code.",
        ],
        styles, bg=LIGHT_BG, bar=ACCENT_BLUE
    ))
    story.append(PageBreak())
    return story


# ── Section 5: Security ───────────────────────────────────────────────────────
def build_security(styles):
    story = []
    story.append(Paragraph("SECTION 5", styles["chapter_label"]))
    story.append(Paragraph("Security Considerations", styles["h1"]))
    story.append(HRFlowable(width="100%", thickness=2, color=ACCENT_BLUE, spaceAfter=8))

    items = [
        ("Password Hashing Parity",
         "The Android app must replicate the exact SHA-256 + static salt hashing used in utils.py "
         "to perform the login comparison. Any mismatch will silently break authentication."),
        ("No Passwords on the Wire",
         "Never transmit plaintext passwords over HTTP. Pre-hash the password on the device before "
         "sending it to POST /users. The backend stores only the hash."),
        ("HTTPS in Production",
         "The development server runs HTTP on port 8000. Before any production deployment, the "
         "backend must be placed behind an HTTPS reverse proxy (e.g. Nginx + Let's Encrypt). "
         "Both Android and ESP32 clients must then use HTTPS URLs."),
        ("ESP32 Wi-Fi Credentials",
         "Do not commit Wi-Fi credentials to source control. Use a config file excluded via .gitignore, "
         "or a BLE provisioning flow for production units."),
        ("Input Validation",
         "Although the backend validates inputs via Pydantic, the Android app must also validate "
         "all user inputs client-side to prevent unnecessary API calls and improve UX."),
        ("API Rate Limiting",
         "The ESP32 polling interval should not be set below 15 seconds to avoid overloading the "
         "backend SQLite connection in a multi-device scenario."),
        ("Session Expiry",
         "The current backend has no token-based auth. If expanded to multi-user production use, "
         "a JWT or session-token layer must be added. Plan the Android auth module to accommodate "
         "this future change with minimal refactoring."),
    ]
    for title, body in items:
        story.append(KeepTogether([
            Paragraph(f"&#x2022;  <b>{title}</b>", styles["bullet"]),
            Paragraph(body, ParagraphStyle(
                "sub", parent=styles["body_small"], leftIndent=22, spaceAfter=6
            )),
        ]))

    story.append(PageBreak())
    return story


# ── Section 6: Testing ────────────────────────────────────────────────────────
def build_testing(styles):
    story = []
    story.append(Paragraph("SECTION 6", styles["chapter_label"]))
    story.append(Paragraph("Testing & Quality Checklist", styles["h1"]))
    story.append(HRFlowable(width="100%", thickness=2, color=ACCENT_BLUE, spaceAfter=8))

    story.append(Paragraph("Android App Testing", styles["h2"]))
    android_checks = [
        "Unit tests for every ViewModel (mock the Repository; verify state changes).",
        "Unit tests for the Repository layer (mock Retrofit responses; verify correct data mapping).",
        "Integration test: register a new user end-to-end against a local running backend.",
        "Integration test: login with correct and incorrect credentials; verify outcomes.",
        "UI test (Compose Testing): verify all navigation routes are reachable from the home screen.",
        "UI test: fill and submit each form; verify success and error states render correctly.",
        "Manual test on a physical Android device (not only the emulator) for GPS and Maps SDK.",
        "Test network-offline behaviour: verify the app shows a friendly error and does not crash.",
        "Test with a slow-network simulation: verify loading indicators appear and API calls time out gracefully.",
    ]
    for c in android_checks:
        story.append(Paragraph(f"&#9744;  {c}", styles["bullet"]))

    story.append(Spacer(1, 10))
    story.append(Paragraph("ESP32 Firmware Testing", styles["h2"]))
    esp32_checks = [
        "Serial monitor log: verify Wi-Fi connects, IP is assigned, and NTP time syncs on boot.",
        "Serial monitor log: verify HTTP GET /notifications returns 200 and JSON is parsed without error.",
        "Display test: force-inject a test notification and verify it renders correctly on the OLED.",
        "Long-running test: leave the unit running for 2 hours; verify no memory leaks or watchdog resets.",
        "Disconnection test: disable the Wi-Fi router mid-run; verify the unit shows 'No Connection' and recovers automatically when Wi-Fi returns.",
        "Multiple-notification test: POST 5 notifications via the Android app; verify all 5 are shown in sequence.",
        "SPIFFS test: power-cycle the ESP32; verify last-seen timestamp is retained and old notifications are not re-shown.",
        "Power test: measure current draw in idle vs. active polling and confirm it stays within the vehicle USB port's rated output.",
    ]
    for c in esp32_checks:
        story.append(Paragraph(f"&#9744;  {c}", styles["bullet"]))

    story.append(PageBreak())
    return story


# ── Section 7: Workflow ───────────────────────────────────────────────────────
def build_workflow(styles):
    story = []
    story.append(Paragraph("SECTION 7", styles["chapter_label"]))
    story.append(Paragraph("Recommended Development Workflow", styles["h1"]))
    story.append(HRFlowable(width="100%", thickness=2, color=ACCENT_BLUE, spaceAfter=8))

    story.append(Paragraph(
        "The following order of development minimises integration risk by building on "
        "known-good foundations before adding complexity.",
        styles["body"]
    ))

    steps = [
        ("Step 1 — Environment Setup",
         "Install Android Studio, set up an AVD (API 33+), run the Phase 2 backend locally, and "
         "verify GET /health returns 200 from both the AVD browser and a physical device."),
        ("Step 2 — Core Android Scaffold",
         "Create the Android project with the MVVM folder structure, configure Hilt, add Retrofit "
         "with the base URL, and write a single API call (GET /health) that logs the result to "
         "the console. Confirm the wiring works before adding any feature screens."),
        ("Step 3 — Authentication Module",
         "Build the Register and Login screens with full validation and session persistence. "
         "Test thoroughly before proceeding — every other module depends on a valid user_id."),
        ("Step 4 — Map & Search Module",
         "Integrate Google Maps Compose and the Places SDK. Add the search bar, GPS location, "
         "and search logging to the backend. Confirm search history appears in the history screen."),
        ("Step 5 — Travel & Nearby Places Modules",
         "Build the log forms and history screens for travel distances and nearby places. "
         "These are straightforward CRUD modules once Auth and the core Retrofit setup are stable."),
        ("Step 6 — Notifications Module",
         "Build the notification compose and history screens. Pay attention to the esp32_pushed_time "
         "field and display the badge correctly based on its null/non-null state."),
        ("Step 7 — ESP32 Environment Setup",
         "Install VS Code + PlatformIO, add the ESP32 board to platformio.ini, install ArduinoJson "
         "and Adafruit SSD1306 dependencies, and flash a 'Hello World' to the OLED to confirm wiring."),
        ("Step 8 — ESP32 Wi-Fi & HTTP",
         "Write the Wi-Fi connection routine and the HTTP GET polling loop. Log the raw JSON "
         "response to Serial Monitor before attempting any parsing or display logic."),
        ("Step 9 — ESP32 JSON Parsing & Display",
         "Parse the notification response with ArduinoJson and render each notification on the OLED "
         "in sequence. Implement the last-seen timestamp logic in SPIFFS."),
        ("Step 10 — Integration Testing",
         "Run both clients simultaneously against the live backend. Use the Android app to post a "
         "notification and verify it appears on the ESP32 OLED within one poll interval."),
    ]

    for i, (title, body) in enumerate(steps, 1):
        row_bg = LIGHT_BG if i % 2 == 0 else WHITE
        t = Table(
            [[
                Table([[Paragraph(str(i), ParagraphStyle(
                    "step_num", parent=styles["body"],
                    fontSize=14, fontName="Helvetica-Bold",
                    textColor=WHITE, alignment=TA_CENTER
                ))]],
                    colWidths=[12 * mm],
                    style=TableStyle([
                        ("BACKGROUND", (0, 0), (-1, -1), ACCENT_BLUE),
                        ("TOPPADDING", (0, 0), (-1, -1), 6),
                        ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
                        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
                    ])
                ),
                Table([[
                    Paragraph(f"<b>{title}</b>", styles["body_small"]),
                    Paragraph(body, ParagraphStyle(
                        "step_body", parent=styles["body_small"], spaceAfter=0
                    )),
                ]],
                    colWidths=[138 * mm],
                    style=TableStyle([
                        ("BACKGROUND", (0, 0), (-1, -1), row_bg),
                        ("LEFTPADDING", (0, 0), (-1, -1), 10),
                        ("TOPPADDING", (0, 0), (-1, -1), 6),
                        ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
                    ])
                ),
            ]],
            colWidths=[12 * mm, 143 * mm],
            style=TableStyle([
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ("TOPPADDING", (0, 0), (-1, -1), 0),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 0),
                ("LEFTPADDING", (0, 0), (-1, -1), 0),
                ("RIGHTPADDING", (0, 0), (-1, -1), 0),
                ("GRID", (0, 0), (-1, -1), 0.3, colors.HexColor("#D5D8DC")),
            ]),
        )
        story.append(t)
        story.append(Spacer(1, 2))

    story.append(Spacer(1, 12))
    story.append(warning_box(
        "Always keep the Phase 2 backend server running on a consistent local IP during "
        "development. Use a tool like ngrok to expose it for physical device or ESP32 testing "
        "on a different network segment.",
        styles
    ))
    return story


# ── Main Build ────────────────────────────────────────────────────────────────
def build_pdf(output_path):
    doc = SimpleDocTemplate(
        output_path,
        pagesize=A4,
        leftMargin=15 * mm,
        rightMargin=15 * mm,
        topMargin=22 * mm,
        bottomMargin=20 * mm,
    )

    styles = build_styles()
    story = []
    story += build_cover(styles)
    story += build_toc(styles)
    story += build_overview(styles)
    story += build_android(styles)
    story += build_esp32(styles)
    story += build_api_ref(styles)

    doc.build(story, onFirstPage=on_page, onLaterPages=on_page)
    print(f"PDF generated: {output_path}")


if __name__ == "__main__":
    build_pdf("Phase3_Developer_Guide.pdf")