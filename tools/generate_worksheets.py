#!/usr/bin/env python3
"""
Vortigate platform - worksheet + asset generation pipeline.

Generates:
  1. Printable line-art worksheets (A4 @150dpi, 1654x2336) with:
     - 4 corner fiducial markers (solid black squares) used for detection
       and perspective correction at scan time.
     - A 12-cell worksheet-ID strip (guard + 8 data bits + guard) used to
       identify which worksheet is being scanned.
     - Closed coloring regions drawn with thick black outlines.
  2. Web preview images (590px wide).
  3. Colored "photo" samples (paper tint + slight rotation + noise) used for
     demos and pipeline testing.
  4. Square colored thumbnails for activity cards.
  5. src/lib/config/regions.ts - the EXACT normalized region polygons for the
     runtime color-extraction engine (generated, never hand-edited).

Usage:  python3 tools/generate_worksheets.py
"""
import json
import math
import os

from PIL import Image, ImageDraw, ImageFont, ImageFilter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
WS_DIR = os.path.join(ROOT, "public", "assets", "worksheets")
THUMB_DIR = os.path.join(ROOT, "public", "assets", "thumbnails")
REGIONS_OUT = os.path.join(ROOT, "src", "lib", "config", "regions.ts")

W, H = 1654, 2336
MARK = 140          # marker center inset
MARK_R = 80         # marker half size
STRIP_X = 351       # id strip start x (kept clear of corner markers)
STRIP_Y = 2140
CELL_W, CELL_H = 96, 80
N_CELLS = 10        # guard + 6 data bits + guard

FONT_BOLD = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FONT_REG = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"


# ---------------------------------------------------------------- geometry
def ellipse_poly(cx, cy, rx, ry, rot_deg=0.0, n=64):
    rot = math.radians(rot_deg)
    pts = []
    for i in range(n):
        t = 2 * math.pi * i / n
        x = rx * math.cos(t)
        y = ry * math.sin(t)
        px = x * math.cos(rot) - y * math.sin(rot)
        py = x * math.sin(rot) + y * math.cos(rot)
        pts.append((cx + px, cy + py))
    return pts


def dome_poly(x0, x1, top_y, base_y, n=48):
    """Half ellipse dome sitting on a base line (rocket nose)."""
    cx, rx, ry = (x0 + x1) / 2, (x1 - x0) / 2, base_y - top_y
    pts = []
    for i in range(n + 1):
        t = math.pi * i / n  # pi..0 upper half
        pts.append((cx + rx * math.cos(t), base_y - ry * math.sin(t)))
    pts.append((x1, base_y))
    pts.append((x0, base_y))
    return pts


def rounded_rect_poly(x0, y0, x1, y1, r=40, n=12):
    pts = [(x0 + r, y0), (x1 - r, y0)]
    corners = [
        (x1 - r, y0 + r, -math.pi / 2, 0),
        (x1 - r, y1 - r, 0, math.pi / 2),
        (x0 + r, y1 - r, math.pi / 2, math.pi),
        (x0 + r, y0 + r, math.pi, 3 * math.pi / 2),
    ]
    for cx, cy, a0, a1 in corners:
        for i in range(n + 1):
            a = a0 + (a1 - a0) * i / n
            pts.append((cx + r * math.cos(a), cy + r * math.sin(a)))
    return pts


def draw_shape(d, pts, fill, width=9):
    d.polygon(pts, fill=fill, outline="#111111", width=width)


# ---------------------------------------------------------------- sheets
# Every shape = (region_id, points). "exclude" removes overlapping child
# shapes from sampling so each region only samples its own pixels.
SHEETS = {
    "dinosaur-001": {
        "title": "REXY THE DINOSAUR",
        "code": 1,
        "category": "dinosaurs",
        "bg": "#FFF8E1",
        "palette": {
            "head": "#9CCC65", "body": "#8BC34A", "belly": "#FFF3E0",
            "tail": "#8BC34A", "legs": "#7CB342", "spikes": "#FF7043",
        },
        "shapes": [
            ("tail",   [(560, 1180), (430, 1060), (300, 1030), (250, 1120),
                        (350, 1190), (300, 1300), (380, 1400), (300, 1470),
                        (420, 1520), (560, 1450)]),
            ("body",   ellipse_poly(870, 1330, 330, 250)),
            ("legs",   rounded_rect_poly(600, 1540, 720, 1810, 45)),
            ("legs",   rounded_rect_poly(960, 1540, 1080, 1810, 45)),
            ("belly",  ellipse_poly(860, 1400, 205, 140)),
            ("head",   ellipse_poly(1245, 930, 205, 170)),
            ("spikes", [(560, 1150), (620, 990), (690, 1130)]),
            ("spikes", [(730, 1120), (800, 960), (880, 1110)]),
            ("spikes", [(910, 1120), (980, 980), (1050, 1150)]),
        ],
        "regions": [
            {"id": "head", "exclude": []},
            {"id": "body", "exclude": ["belly", "head", "legs", "spikes", "tail"]},
            {"id": "belly", "exclude": []},
            {"id": "tail", "exclude": ["body"]},
            {"id": "legs", "exclude": []},
            {"id": "spikes", "exclude": []},
        ],
        "face": "dinosaur",
    },
    "cat-001": {
        "title": "MILO THE CAT",
        "code": 2,
        "category": "animals",
        "bg": "#FBE9E7",
        "palette": {
            "head": "#FFB74D", "ears": "#FFB74D", "body": "#FFCC80",
            "tail": "#FFA726",
        },
        "shapes": [
            ("ears", [(620, 640), (770, 330), (905, 660)]),
            ("ears", [(1031, 660), (1166, 330), (1316, 640)]),
            ("tail", [(1240, 1540), (1400, 1370), (1500, 1470),
                      (1440, 1700), (1290, 1730), (1245, 1650)]),
            ("body", rounded_rect_poly(700, 1150, 1236, 1770, 90)),
            ("head", ellipse_poly(968, 880, 268, 268)),
        ],
        "regions": [
            {"id": "head", "exclude": []},
            {"id": "ears", "exclude": ["head"]},
            {"id": "body", "exclude": ["head"]},
            {"id": "tail", "exclude": ["body"]},
        ],
        "face": "cat",
    },
    "rocket-001": {
        "title": "STAR ROCKET",
        "code": 3,
        "category": "space",
        "bg": "#EDE7F6",
        "palette": {
            "nose": "#EF5350", "body": "#CFD8DC", "fins": "#EF5350",
            "window": "#4FC3F7", "flames": "#FFB74D",
        },
        "shapes": [
            ("flames", [(700, 1720), (640, 1880), (760, 1730)]),
            ("flames", [(770, 1730), (827, 1950), (884, 1730)]),
            ("flames", [(894, 1730), (1014, 1880), (954, 1720)]),
            ("fins",   [(708, 1330), (520, 1720), (708, 1700)]),
            ("fins",   [(946, 1330), (1134, 1720), (946, 1700)]),
            ("body",   rounded_rect_poly(704, 620, 950, 1730, 115)),
            ("nose",   dome_poly(704, 950, 430, 660)),
            ("window", ellipse_poly(827, 990, 98, 98)),
        ],
        "regions": [
            {"id": "body", "exclude": ["nose", "window"]},
            {"id": "nose", "exclude": []},
            {"id": "fins", "exclude": ["body"]},
            {"id": "window", "exclude": []},
            {"id": "flames", "exclude": []},
        ],
        "face": "rocket",
    },
    "fish-001": {
        "title": "BUBBLES THE FISH",
        "code": 4,
        "category": "marine-life",
        "bg": "#E0F2F1",
        "palette": {
            "body": "#FF8A65", "tailfin": "#FF7043",
            "dorsalfin": "#FFD54F", "sidefin": "#FFD54F",
        },
        "shapes": [
            ("tailfin",   [(1130, 1180), (1390, 990), (1470, 1110),
                           (1390, 1190), (1470, 1260), (1390, 1380)]),
            ("dorsalfin", [(690, 1020), (860, 780), (1040, 1010)]),
            ("body",      ellipse_poly(850, 1190, 340, 215)),
            ("sidefin",   [(800, 1300), (950, 1410), (880, 1500), (750, 1410)]),
        ],
        "regions": [
            {"id": "body", "exclude": ["sidefin"]},
            {"id": "tailfin", "exclude": ["body"]},
            {"id": "dorsalfin", "exclude": ["body"]},
            {"id": "sidefin", "exclude": []},
        ],
        "face": "fish",
    },
    "butterfly-001": {
        "title": "FLUTTERS THE BUTTERFLY",
        "code": 5,
        "category": "nature",
        "bg": "#F3E5F5",
        "palette": {
            "wings": "#CE93D8", "body": "#A1887F", "head": "#8D6E63",
        },
        "shapes": [
            ("wings", ellipse_poly(520, 930, 300, 215, rot_deg=22)),
            ("wings", ellipse_poly(1134, 930, 300, 215, rot_deg=-22)),
            ("wings", ellipse_poly(610, 1340, 205, 160, rot_deg=-15)),
            ("wings", ellipse_poly(1044, 1340, 205, 160, rot_deg=15)),
            ("body", ellipse_poly(827, 1160, 58, 290)),
            ("head", ellipse_poly(827, 790, 62, 62)),
        ],
        "regions": [
            {"id": "wings", "exclude": ["body", "head"]},
            {"id": "body", "exclude": ["head"]},
            {"id": "head", "exclude": []},
        ],
        "face": "butterfly",
    },
}

# decorative black details (never colorable)
WING_SPOTS = [
    ellipse_poly(520, 930, 52, 52), ellipse_poly(1134, 930, 52, 52),
]


def draw_face(d, kind):
    lw = 9
    if kind == "dinosaur":
        d.ellipse((1282, 862, 1320, 900), fill="#111111")
        d.ellipse((1290, 870, 1304, 884), fill="#FFFFFF")
        d.arc((1300, 950, 1420, 1050), 20, 110, fill="#111111", width=lw)
        d.ellipse((1392, 928, 1410, 946), fill="#111111")
    elif kind == "cat":
        for ex in (884, 1052):
            d.ellipse((ex - 20, 816, ex + 20, 856), fill="#111111")
            d.ellipse((ex - 8, 824, ex + 4, 836), fill="#FFFFFF")
        d.polygon([(948, 926), (988, 926), (968, 956)], fill="#111111")
        d.arc((908, 946, 968, 1010), 0, 90, fill="#111111", width=lw)
        d.arc((968, 946, 1028, 1010), 90, 180, fill="#111111", width=lw)
        for x0, y0, x1, y1 in [(700, 900, 560, 870), (700, 950, 560, 950),
                               (700, 1000, 560, 1030), (1236, 900, 1376, 870),
                               (1236, 950, 1376, 950), (1236, 1000, 1376, 1030)]:
            d.line((x0, y0, x1, y1), fill="#111111", width=7)
    elif kind == "rocket":
        d.polygon([(540, 700), (566, 760), (514, 760)], outline="#111111", width=7)
        d.polygon([(1120, 640), (1146, 700), (1094, 700)], outline="#111111", width=7)
        d.ellipse((560, 1450, 580, 1470), fill="#111111")
        d.ellipse((1090, 1520, 1110, 1540), fill="#111111")
    elif kind == "fish":
        d.ellipse((560, 1084, 620, 1144), fill="#111111")
        d.ellipse((570, 1094, 590, 1114), fill="#FFFFFF")
        d.arc((470, 1160, 600, 1290), 300, 60, fill="#111111", width=lw)
        d.arc((660, 1080, 820, 1300), 250, 110, fill="#111111", width=lw)
    elif kind == "butterfly":
        d.arc((790, 770, 864, 830), 30, 150, fill="#111111", width=7)
        d.line((800, 745, 740, 640), fill="#111111", width=7)
        d.line((854, 745, 914, 640), fill="#111111", width=7)
        d.ellipse((728, 618, 752, 642), fill="#111111")
        d.ellipse((902, 618, 926, 642), fill="#111111")


def draw_frame(d, code):
    """Fiducial markers + worksheet ID strip. Always black."""
    for cx, cy in [(MARK, MARK), (W - MARK, MARK), (MARK, H - MARK), (W - MARK, H - MARK)]:
        d.rectangle((cx - MARK_R, cy - MARK_R, cx + MARK_R, cy + MARK_R), fill="#111111")
    bits = [1, 0] + [(code >> (5 - i)) & 1 for i in range(6)] + [0, 1]
    for i, b in enumerate(bits):
        x0 = STRIP_X + i * CELL_W
        if b:
            d.rectangle((x0 + 6, STRIP_Y + 6, x0 + CELL_W - 6, STRIP_Y + CELL_H - 6),
                        fill="#111111")
        else:
            d.rectangle((x0 + 6, STRIP_Y + 6, x0 + CELL_W - 6, STRIP_Y + CELL_H - 6),
                        outline="#111111", width=5)


def draw_text(d, title, ws_id):
    f_title = ImageFont.truetype(FONT_BOLD, 84)
    f_sub = ImageFont.truetype(FONT_REG, 46)
    f_small = ImageFont.truetype(FONT_REG, 38)
    tw = d.textlength(title, font=f_title)
    d.text(((W - tw) / 2, 190), title, font=f_title, fill="#111111")
    sub = "Color me, then scan me in the app!"
    tw = d.textlength(sub, font=f_sub)
    d.text(((W - tw) / 2, 300), sub, font=f_sub, fill="#444444")
    foot = f"vortigate  -  worksheet {ws_id}"
    tw = d.textlength(foot, font=f_small)
    d.text(((W - tw) / 2, 2262), foot, font=f_small, fill="#444444")


def make_sheet(sheet, ws_id, colored=False, alt_palette=None):
    img = Image.new("RGB", (W, H), (246, 243, 236) if colored else "#FFFFFF")
    d = ImageDraw.Draw(img)
    pal = alt_palette or sheet["palette"]
    if colored:
        for region_id, pts in sheet["shapes"]:
            d.polygon(pts, fill=pal.get(region_id, "#DDDDDD"))
        for region_id, pts in sheet["shapes"]:
            d.line(pts + [pts[0]], fill="#111111", width=9, joint="curve")
        if sheet["face"] == "butterfly":
            for spot in WING_SPOTS:
                d.line(spot + [spot[0]], fill="#111111", width=7, joint="curve")
    else:
        for region_id, pts in sheet["shapes"]:
            draw_shape(d, pts, "#FFFFFF")
        if sheet["face"] == "butterfly":
            for spot in WING_SPOTS:
                draw_shape(d, spot, "#FFFFFF", width=7)
    draw_face(d, sheet["face"])
    draw_frame(d, sheet["code"])
    draw_text(d, sheet["title"], ws_id)
    return img


def make_photo(sheet, ws_id, out_path, alt_palette=None):
    """Simulate a photo of the colored sheet: tint, rotation, noise."""
    img = make_sheet(sheet, ws_id, colored=True, alt_palette=alt_palette)
    img = img.rotate(1.8, resample=Image.BICUBIC, expand=False,
                     fillcolor=(241, 237, 229))
    img = img.filter(ImageFilter.GaussianBlur(0.6))
    noise = Image.effect_noise((W, H), 18).convert("L")
    img = Image.blend(img, Image.merge("RGB", (noise, noise, noise)), 0.08)
    ratio = 1000 / W
    img = img.resize((1000, int(H * ratio)), Image.LANCZOS)
    img.save(out_path, "JPEG", quality=82)


def make_thumbnail(sheet, ws_id, out_path):
    size = 900
    img = Image.new("RGB", (size, size), sheet["bg"])
    art = make_sheet(sheet, ws_id, colored=True)
    art = art.crop((220, 620, 1480, 2000))
    ar = (1480 - 220) / (2000 - 620)
    tw = 760 if ar >= 1 else int(760 * ar)
    th = int(760 / ar) if ar >= 1 else 760
    art = art.resize((tw, th), Image.LANCZOS)
    img.paste(art, ((size - tw) // 2, (size - th) // 2))
    img.save(out_path, "PNG")


def main():
    os.makedirs(THUMB_DIR, exist_ok=True)
    os.makedirs(os.path.join(WS_DIR, "samples"), exist_ok=True)
    masks = {}
    for ws_id, sheet in SHEETS.items():
        cat = sheet["category"]
        out_dir = os.path.join(WS_DIR, cat)
        os.makedirs(out_dir, exist_ok=True)

        printout = make_sheet(sheet, ws_id, colored=False)
        printout.save(os.path.join(out_dir, f"{ws_id}-print.png"), "PNG")
        prev = printout.resize((590, int(H * 590 / W)), Image.LANCZOS)
        prev.save(os.path.join(out_dir, f"{ws_id}-preview.png"), "PNG")

        make_photo(sheet, ws_id, os.path.join(WS_DIR, "samples", f"{ws_id}-photo.jpg"))
        if ws_id == "dinosaur-001":
            alt = dict(sheet["palette"], body="#F06292", head="#F48FB1",
                       belly="#B39DDB", spikes="#26A69A", legs="#FFB74D",
                       tail="#F06292")
            make_photo(sheet, ws_id,
                       os.path.join(WS_DIR, "samples", f"{ws_id}-photo-alt.jpg"), alt)
        if ws_id == "rocket-001":
            alt = dict(sheet["palette"], body="#FFD54F", nose="#8D6E63",
                       fins="#26A69A", window="#EF9A9A", flames="#FF7043")
            make_photo(sheet, ws_id,
                       os.path.join(WS_DIR, "samples", f"{ws_id}-photo-alt.jpg"), alt)

        make_thumbnail(sheet, ws_id, os.path.join(THUMB_DIR, f"activity-{ws_id}.png"))

        regs = []
        for r in sheet["regions"]:
            polys = [pts for rid, pts in sheet["shapes"] if rid == r["id"]]
            regs.append({
                "id": r["id"],
                "exclude": r["exclude"],
                "polys": [[[round(x / W, 5), round(y / H, 5)] for x, y in poly]
                          for poly in polys],
            })
        masks[ws_id] = regs
        print(f"  sheet {ws_id}: print + preview + photos + thumbnail done")

    with open(REGIONS_OUT, "w", encoding="utf-8") as f:
        f.write("// AUTO-GENERATED by tools/generate_worksheets.py - do not edit by hand.\n")
        f.write("// Normalized region polygons (x in [0,1] of page width, y in [0,1] of page height).\n")
        f.write("// 'exclude' lists other region ids whose pixels must not be sampled for this region.\n\n")
        f.write("export interface RegionDef {\n  id: string\n  exclude: string[]\n  polys: number[][][]\n}\n\n")
        f.write("export const REGION_MASKS: Record<string, RegionDef[]> = ")
        f.write(json.dumps(masks, indent=2))
        f.write("\n")
    print(f"  regions -> {REGIONS_OUT}")


if __name__ == "__main__":
    main()
