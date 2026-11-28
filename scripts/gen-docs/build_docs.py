"""Generate PDFs, DOCX and scanned PNG. Requires venv with fpdf2, python-docx, Pillow."""
import os, random, math
from fpdf import FPDF
from docx import Document
from docx.shared import Pt
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import content as C

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
OUT = [os.path.join(ROOT, "docs"), os.path.join(ROOT, "public", "docs")]
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
FONTB = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"

class PDF(FPDF):
    banner = None
    title_short = ""
    def header(self):
        if self.banner:
            self.set_fill_color(200, 30, 30); self.set_text_color(255, 255, 255)
            self.set_font("D", "B", 10)
            self.cell(0, 9, self.banner, fill=True, align="C", new_x="LMARGIN", new_y="NEXT")
            self.set_text_color(0, 0, 0); self.ln(3)
        self.set_font("D", "", 8); self.set_text_color(110, 110, 110)
        self.cell(0, 5, "Larder & Lane Market | " + self.title_short, new_x="LMARGIN", new_y="NEXT")
        self.set_text_color(0, 0, 0); self.ln(2)
    def footer(self):
        self.set_y(-14); self.set_font("D", "", 8); self.set_text_color(110, 110, 110)
        txt = f"Page {self.page_no()} of {{nb}}"
        if self.banner: txt = "ARCHIVED, superseded by version 3.0 effective 1 Oct 2026  |  " + txt
        self.cell(0, 8, txt, align="C")

def make_pdf(doc, fname, banner=None):
    pdf = PDF(format="A4"); pdf.banner = banner; pdf.title_short = doc["title"]
    pdf.add_font("D", "", FONT); pdf.add_font("D", "B", FONTB)
    pdf.set_margins(18, 15, 18); pdf.set_auto_page_break(True, 18)
    pdf.alias_nb_pages(); pdf.add_page()
    pdf.set_title(doc["title"]); pdf.set_author("Larder & Lane Market")
    pdf.set_font("D", "B", 20); pdf.multi_cell(0, 10, doc["title"], new_x="LMARGIN", new_y="NEXT")
    pdf.set_font("D", "", 9); pdf.set_text_color(90, 90, 90)
    pdf.multi_cell(0, 5, doc["meta"], new_x="LMARGIN", new_y="NEXT"); pdf.set_text_color(0, 0, 0); pdf.ln(4)
    for kind, val in doc["blocks"]:
        if kind == "h":
            pdf.ln(2); pdf.set_font("D", "B", 13); pdf.multi_cell(0, 7, val, new_x="LMARGIN", new_y="NEXT"); pdf.ln(1)
        elif kind == "p":
            pdf.set_font("D", "", 10); pdf.multi_cell(0, 5.5, val, new_x="LMARGIN", new_y="NEXT"); pdf.ln(2)
        elif kind == "b":
            pdf.set_font("D", "", 10)
            for it in val:
                pdf.set_x(22); pdf.multi_cell(0, 5.5, "•  " + it, new_x="LMARGIN", new_y="NEXT")
            pdf.ln(2)
        elif kind == "t":
            pdf.set_font("D", "", 9)
            with pdf.table(text_align="LEFT", line_height=5, first_row_as_headings=True, padding=1.5) as tb:
                for r in val:
                    row = tb.row()
                    for c in r: row.cell(c)
            pdf.ln(3)
    for d in OUT: pdf.output(os.path.join(d, fname))

def make_docx(doc, fname):
    d = Document()
    d.styles["Normal"].font.name = "Calibri"; d.styles["Normal"].font.size = Pt(11)
    d.add_heading(doc["title"], 0)
    d.add_paragraph(doc["meta"]).italic = True
    for kind, val in doc["blocks"]:
        if kind == "h": d.add_heading(val, 1)
        elif kind == "p": d.add_paragraph(val)
        elif kind == "b":
            for it in val: d.add_paragraph(it, style="List Bullet")
        elif kind == "t":
            t = d.add_table(rows=len(val), cols=len(val[0])); t.style = "Light Grid Accent 1"
            for i, r in enumerate(val):
                for j, c in enumerate(r): t.cell(i, j).text = c
            d.add_paragraph()
    d.core_properties.title = doc["title"]; d.core_properties.author = "Larder & Lane Market"
    for o in OUT: d.save(os.path.join(o, fname))

ZONES = [
 ("PNQ-A", "Pune", "411001, 411045, 411014, 411038", "Rs 49", "Yes (Rs 99)"),
 ("BOM-A", "Mumbai", "400050, 400076, 400001, 400051", "Rs 49", "Yes (Rs 99)"),
 ("BLR-A", "Bengaluru", "560038, 560001, 560034, 560102", "Rs 49", "No"),
 ("HYD-A", "Hyderabad", "500033, 500081, 500034", "Rs 49", "No"),
 ("AMD-A", "Ahmedabad", "380015, 380009, 380054", "Rs 49", "No"),
]
def make_scan(fname):
    W, H = 1100, 700
    img = Image.new("RGB", (W, H), (246, 242, 228))
    d = ImageDraw.Draw(img)
    f = lambda s, b=False: ImageFont.truetype(FONTB if b else FONT, s)
    d.text((40, 28), "LARDER & LANE MARKET - DELIVERY ZONES", font=f(30, True), fill=(30, 30, 30))
    d.text((40, 72), "Rev. 3.0 | Effective 1 Oct 2026 | Sample serviceable pincodes", font=f(18), fill=(60, 60, 60))
    cols = [40, 170, 330, 740, 850]
    heads = ["Zone", "City", "Sample pincodes", "Std fee", "Express"]
    y = 120
    d.rectangle([30, y - 6, W - 30, y + 38], fill=(215, 210, 190))
    for x, h in zip(cols, heads): d.text((x, y), h, font=f(22, True), fill=(20, 20, 20))
    y += 52
    for z in ZONES:
        d.line([30, y - 8, W - 30, y - 8], fill=(150, 145, 130), width=2)
        for x, v in zip(cols, z): d.text((x, y + 10), v, font=f(22), fill=(25, 25, 25))
        y += 62
    d.line([30, y - 8, W - 30, y - 8], fill=(150, 145, 130), width=2)
    d.text((40, y + 14), "Free standard delivery on orders of Rs 999 or more. Same-day if ordered before 14:00.", font=f(18), fill=(40, 40, 40))
    d.text((40, y + 44), "Express (within 2 hrs) only in Pune and Mumbai. Other pincodes: NOT SERVICEABLE.", font=f(18), fill=(40, 40, 40))
    d.text((40, y + 74), "Slots: 2 hrs, 7:00-22:00. Stamp ref: DZ-2026-10", font=f(18), fill=(40, 40, 40))
    random.seed(7)
    px = img.load()
    for _ in range(60000):
        x, yy = random.randrange(W), random.randrange(H)
        v = random.randint(-40, 0); r, g, b = px[x, yy]
        px[x, yy] = (max(r + v, 0), max(g + v, 0), max(b + v, 0))
    img = img.filter(ImageFilter.GaussianBlur(0.7))
    img = img.rotate(-1.6, resample=Image.BICUBIC, expand=True, fillcolor=(120, 120, 118))
    for o in OUT: img.save(os.path.join(o, fname))

if __name__ == "__main__":
    for o in OUT: os.makedirs(o, exist_ok=True)
    make_pdf(C.RETURNS_2026, "returns-and-refunds-policy.pdf")
    make_pdf(C.ALLERGEN, "allergen-and-food-safety.pdf")
    make_pdf(C.RETURNS_2023, "returns-policy-2023-ARCHIVED.pdf",
             banner="ARCHIVED - superseded by version 3.0 effective 1 Oct 2026")
    make_docx(C.PRIVACY, "privacy-policy.docx")
    make_scan("delivery-zones-scanned.png")
    print("done")
