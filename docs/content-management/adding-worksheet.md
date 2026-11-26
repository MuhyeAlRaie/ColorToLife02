# Adding a Coloring Worksheet

A worksheet is not just a PNG — it is a printable page **plus** a machine-
readable geometry description (region polygons) and catalog entries. A PNG
alone carries no meaning; the scanner needs the registered regions.

## Worksheet page anatomy (fixed layout)

Every worksheet is generated on an A4 canvas at 150 dpi (1654 x 2336 px):

- **4 corner fiducial markers**: solid black squares, 160px, centers inset
  140px from each corner — used for detection + perspective correction.
- **Worksheet-ID strip**: 10 cells (96 x 80 px) starting at x=351, y=2140 —
  encodes `[guard 1,0] + 6 data bits + [guard 0,1]`.
- **Closed coloring regions** drawn with thick black outlines.
- Title/subtitle text at the top, `vortigate - worksheet <id>` footer.

Do not redesign this layout casually — the scanner expects it.

## Adding a new worksheet, step by step

### 1. Draw the illustration

Edit `tools/generate_worksheets.py` and add a `SHEETS` entry. Art area is
roughly x 220..1480, y 620..2050 (keep clear of markers/strip). Use the
provided helpers:

- `ellipse_poly(cx, cy, rx, ry, rot_deg)` — circles/ellipses/tilted shapes
- `rounded_rect_poly(x0, y0, x1, y1, r)` — legs, bodies, capsules
- `dome_poly(x0, x1, top_y, base_y)` — rocket-style noses
- raw polygons for anything else

```python
"rocket-002": {
    "title": "MOON ROCKET",
    "code": 6,                    # unique 1..63 strip code
    "category": "space",
    "bg": "#EDE7F6",              # thumbnail background
    "palette": { "body": "#CFD8DC", "nose": "#EF5350", ... },
    "shapes": [ ("nose", dome_poly(704, 950, 430, 660)), ... ],
    "regions": [
        { "id": "body", "exclude": ["nose", "window"] },
        ...
    ],
    "face": "rocket",
},
```

Rules:

- Every region is one or more closed shapes with a **unique region id**.
- `exclude` lists overlapping child regions (a belly inside a body) so the
  scanner never samples their pixels for the parent.
- Shapes drawn later cover earlier ones — draw order = z-order.

### 2. Generate everything

```bash
npm run assets
```

Outputs per sheet:

| File | Purpose |
| --- | --- |
| `public/assets/worksheets/<category>/<id>-print.png` | printable A4 page |
| `public/assets/worksheets/<category>/<id>-preview.png` | web preview |
| `public/assets/worksheets/samples/<id>-photo.jpg` | demo photo (palette colors) |
| `public/assets/worksheets/samples/<id>-photo-alt.jpg` | optional second demo with odd colors (verification) |
| `public/assets/thumbnails/activity-<id>.png` | colored thumbnail |
| `src/lib/config/regions.ts` | **regenerated** normalized polygons |

Print one copy and verify by eye that regions are closed shapes with clear
outlines and that markers/strip are intact.

### 3. Register the worksheet

`src/lib/config/worksheets.ts`:

```ts
{
  id: 'rocket-002',
  code: 6,                       // must match the strip code above
  title: { en: 'Moon Rocket', ar: 'صاروخ القمر' },
  description: { en: '...', ar: '...' },
  category: 'space',
  ageGroup: '4-9',
  characterId: 'rocket-main',
  regionMap: {                   // region id -> Character_* mesh
    body: 'Character_Body',
    nose: 'Character_Accessories',
    fins: 'Character_Fins',
    window: 'Character_Window',
    flames: 'Character_Flames',
  },
  printPath: '/assets/worksheets/space/rocket-002-print.png',
  previewPath: '/assets/worksheets/space/rocket-002-preview.png',
  samplePhoto: '/assets/worksheets/samples/rocket-002-photo.jpg',
  samplePhotoAlt: '/assets/worksheets/samples/rocket-002-photo-alt.jpg',
}
```

`regionMap` values must be meshes of the linked character; every region in
`regions.ts` for this sheet must appear in `regionMap` exactly once.

### 4. Test recognition and extraction

`npm run dev` → `#/scan?sheet=rocket-002` → **Try a sample photo**:

- The identified sheet must match your selection.
- Every region must show a color chip with a sane confidence.
- Scan the `photo-alt` variant if generated — different colors prove the
  pipeline extracts genuinely (not defaults).
- Print the sheet, color it by hand with crayons, scan with a phone.

### 5. Publish

Add the activity (or reuse an existing one), run the
[validation checklist](validation-checklist.md), bump the SW version, deploy.

## Replacing an existing worksheet image

The safe procedure (keeps references intact) is in
[replacing-assets.md](replacing-assets.md). Short version: keep the same
worksheet `id` and `code`, change only the drawing in the generator, rerun
`npm run assets`, then re-test recognition — `regions.ts` updates
automatically because it is generated from the same shapes.

## File naming examples

```
dinosaur-001-print.png      dinosaur-001-preview.png
dinosaur-001-photo.jpg      dinosaur-001-photo-alt.jpg
activity-dinosaur-001.png
```

Pattern: `<worksheet-id>-<variant>.png|jpg` inside the category folder;
thumbnails are always `activity-<worksheet-id>.png`.
