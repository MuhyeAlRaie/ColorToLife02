#!/usr/bin/env python3
"""
Vortigate platform - branding asset pipeline.

Generates:
  - PWA icons (192, 512, maskable 512, apple-touch 180) with a smiling
    star mascot.
  - Brand logo mark (transparent, 512).
  - Physical coloring book covers (2 books).

Usage:  python3 tools/generate_branding.py
"""
import math
import os

from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ICON_DIR = os.path.join(ROOT, "public", "icons")
BRAND_DIR = os.path.join(ROOT, "public", "assets", "branding")
BOOK_DIR = os.path.join(ROOT, "public", "assets", "books")
THUMB_DIR = os.path.join(ROOT, "public", "assets", "thumbnails")

FONT_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FONT_REG = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"


def star_pts(cx, cy, r_out, r_in, n=5, rot=-90):
    pts = []
    for i in range(n * 2):
        r = r_out if i % 2 == 0 else r_in
        a = math.radians(rot + i * 180.0 / n)
        pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return pts


def draw_mascot(d, cx, cy, r, outline="#111111"):
    """Smiling star mascot centered at cx,cy with outer radius r."""
    pts = star_pts(cx, cy, r, r * 0.45)
    d.polygon(pts, fill="#FFD54F", outline=outline, width=max(4, int(r * 0.05)))
    er = r * 0.09
    for ex in (-0.22, 0.22):
        d.ellipse((cx + r * ex - er, cy - r * 0.12 - er,
                   cx + r * ex + er, cy - r * 0.12 + er), fill="#111111")
    d.arc((cx - r * 0.22, cy - r * 0.05, cx + r * 0.22, cy + r * 0.28),
          15, 165, fill="#111111", width=max(3, int(r * 0.045)))
    # cheeks
    cr = r * 0.06
    for ex in (-0.38, 0.38):
        d.ellipse((cx + r * ex - cr, cy + r * 0.05 - cr,
                   cx + r * ex + cr, cy + r * 0.05 + cr), fill="#FF8A65")


def make_icon(size, maskable=False):
    img = Image.new("RGB", (size, size), "#FB8C00")
    d = ImageDraw.Draw(img)
    # soft radial-ish background blobs
    d.ellipse((size * -0.2, size * -0.25, size * 0.75, size * 0.55), fill="#FFA726")
    d.ellipse((size * 0.35, size * 0.5, size * 1.25, size * 1.3), fill="#F57C00")
    scale = 0.62 if maskable else 0.74
    draw_mascot(d, size / 2, size / 2, size * scale / 2)
    return img


def make_logo():
    s = 512
    img = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    draw_mascot(d, s / 2, s / 2, s * 0.46, outline="#3E2723")
    # crayon accent
    d.rounded_rectangle((s * 0.06, s * 0.78, s * 0.94, s * 0.90), radius=24,
                        fill="#EF5350", outline="#3E2723", width=6)
    d.polygon([(s * 0.06, s * 0.79), (s * 0.06, s * 0.89), (s * 0.0, s * 0.84)],
              fill="#FFB74D")
    return img


BOOKS = [
    {
        "file": "book-friends-cover.png",
        "title": "My First Friends",
        "sub": "20 coloring adventures",
        "ages": "Ages 4 - 8",
        "bg": "#FFF3E0",
        "band": "#FF8A65",
        "thumbs": ["activity-dinosaur-001.png", "activity-cat-001.png"],
    },
    {
        "file": "book-dino-space-cover.png",
        "title": "Dino & Space World",
        "sub": "24 coloring adventures",
        "ages": "Ages 5 - 9",
        "bg": "#E0F2F1",
        "band": "#26A69A",
        "thumbs": ["activity-rocket-001.png", "activity-dinosaur-001.png"],
    },
]


def make_book_cover(book):
    w, h = 1240, 1656
    img = Image.new("RGB", (w, h), book["bg"])
    d = ImageDraw.Draw(img)
    d.rounded_rectangle((48, 48, w - 48, h - 48), radius=48,
                        outline="#111111", width=10)
    d.rounded_rectangle((84, 84, w - 84, h - 84), radius=36,
                        outline="#111111", width=4)
    d.ellipse((-160, -160, 320, 320), fill=book["band"])
    d.ellipse((w - 320, h - 320, w + 160, h + 160), fill=book["band"])

    f_title = ImageFont.truetype(FONT_BOLD, 110)
    f_sub = ImageFont.truetype(FONT_REG, 52)
    f_small = ImageFont.truetype(FONT_REG, 44)
    f_brand = ImageFont.truetype(FONT_BOLD, 54)

    tw = d.textlength(book["title"], font=f_title)
    d.text(((w - tw) / 2, 240), book["title"], font=f_title, fill="#111111")
    tw = d.textlength(book["sub"], font=f_sub)
    d.text(((w - tw) / 2, 400), book["sub"], font=f_sub, fill="#444444")

    x = 170
    for t in book["thumbs"]:
        thumb = Image.open(os.path.join(THUMB_DIR, t)).resize((430, 430),
                                                              Image.LANCZOS)
        d.rounded_rectangle((x - 14, 560 - 14, x + 430 + 14, 560 + 430 + 14),
                            radius=28, fill="#FFFFFF", outline="#111111", width=6)
        img.paste(thumb, (x, 560))
        x += 470

    tw = d.textlength(book["ages"], font=f_small)
    d.text(((w - tw) / 2, 1130), book["ages"], font=f_small, fill="#444444")
    # mascot row
    draw_mascot(d, w / 2 - 180, 1330, 110)
    draw_mascot(d, w / 2 + 180, 1330, 110)
    tw = d.textlength("VORTIGATE", font=f_brand)
    d.text(((w - tw) / 2, 1470), "VORTIGATE", font=f_brand, fill="#111111")
    img.save(os.path.join(BOOK_DIR, book["file"]), "PNG")


def main():
    os.makedirs(ICON_DIR, exist_ok=True)
    os.makedirs(BRAND_DIR, exist_ok=True)
    os.makedirs(BOOK_DIR, exist_ok=True)

    icon512 = make_icon(512)
    icon512.save(os.path.join(ICON_DIR, "icon-512.png"), "PNG")
    make_icon(192).save(os.path.join(ICON_DIR, "icon-192.png"), "PNG")
    make_icon(512, maskable=True).save(os.path.join(ICON_DIR, "icon-maskable-512.png"), "PNG")
    make_icon(180).save(os.path.join(ICON_DIR, "apple-touch-icon.png"), "PNG")
    make_icon(64).save(os.path.join(ICON_DIR, "favicon-64.png"), "PNG")
    make_logo().save(os.path.join(BRAND_DIR, "logo.png"), "PNG")
    print("  icons + logo done")
    for b in BOOKS:
        make_book_cover(b)
        print(f"  cover {b['file']} done")


if __name__ == "__main__":
    main()
