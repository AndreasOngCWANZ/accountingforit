"""YouTube cover (thumbnail) for an Amazing Stools episode, in the series' title-card look.
python make_cover.py <config.json> <out.jpg>

The config names a still (a PNG grabbed from the finished episode), how to crop it, and the cover text:
{"frame": "h2.png", "crop": [x, y, w, h], "lines": ["WHERE'D", "IT GO?"], "badge": "EP 2",
 "box": [x, y], "size": 118, "tilt": -3, "tick": false}
Optional: "ring": [cx, cy, rx, ry] circles one detail of the still in red.
Every cover shares one layout: the scene fills the frame, the words sit on the red title-card plate
(cream rim, ink outline, drop shadow) used by the episode title cards, and a yellow starburst carries
the episode number, like the JULY badge in the film. Fonts: Alfa Slab One and Jost (SIL OFL), from toon/fonts.
"""
import json, math, os, sys
from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
FONTS = os.path.join(HERE, '..', 'day-two', 'toon', 'fonts')
RED, CREAM, INK, YEL, GREEN = (229, 97, 64), (249, 244, 232), (44, 36, 40), (242, 190, 72), (64, 160, 90)
W, H = 1280, 720
S = 2  # draw at 2x, then downsample for clean edges


def font(name, px):
    return ImageFont.truetype(os.path.join(FONTS, name), px)


def plate(lines, size, tick):
    f = font('AlfaSlabOne-Regular.ttf', size * S)
    d = ImageDraw.Draw(Image.new('RGBA', (8, 8)))
    boxes = [d.textbbox((0, 0), l, font=f) for l in lines]
    tw = max(b[2] - b[0] for b in boxes)
    lh = int(size * S * 1.08)
    tick_w = int(size * S * 0.9) if tick else 0
    pad_x, pad_y = int(size * S * 0.42), int(size * S * 0.30)
    pw, ph = tw + tick_w + 2 * pad_x, lh * len(lines) + 2 * pad_y - int(size * S * 0.12)
    m = 40 * S
    im = Image.new('RGBA', (pw + 2 * m, ph + 2 * m), (0, 0, 0, 0))
    # shadow
    sh = Image.new('RGBA', im.size, (0, 0, 0, 0))
    ImageDraw.Draw(sh).rounded_rectangle((m + 14 * S, m + 16 * S, m + pw + 14 * S, m + ph + 16 * S), 22 * S, fill=(30, 20, 20, 120))
    im = Image.alpha_composite(im, sh.filter(ImageFilter.GaussianBlur(6 * S)))
    dr = ImageDraw.Draw(im)
    r = 22 * S
    dr.rounded_rectangle((m - 9 * S, m - 9 * S, m + pw + 9 * S, m + ph + 9 * S), r + 9 * S, fill=INK)          # outer ink
    dr.rounded_rectangle((m - 5 * S, m - 5 * S, m + pw + 5 * S, m + ph + 5 * S), r + 5 * S, fill=CREAM)        # cream rim
    dr.rounded_rectangle((m + 2 * S, m + 2 * S, m + pw - 2 * S, m + ph - 2 * S), r, fill=INK)                  # inner ink
    dr.rounded_rectangle((m + 5 * S, m + 5 * S, m + pw - 5 * S, m + ph - 5 * S), r - 3 * S, fill=RED)          # plate
    y = m + pad_y - int(size * S * 0.10)
    for l, b in zip(lines, boxes):
        x = m + pad_x + (tw - (b[2] - b[0])) // 2 - b[0]
        dr.text((x + 5 * S, y + 6 * S), l, font=f, fill=(120, 40, 30))                                       # offset print
        dr.text((x, y), l, font=f, fill=CREAM, stroke_width=3 * S, stroke_fill=INK)
        y += lh
    if tick:  # the green audit tick from Episode 1
        cx, cy, k = m + pw - pad_x - tick_w // 2, m + ph // 2, size * S * 0.36
        pts = [(cx - k, cy), (cx - k * 0.3, cy + k * 0.7), (cx + k, cy - k * 0.8)]
        dr.line(pts, fill=INK, width=int(k * 0.62), joint='curve')
        dr.line(pts, fill=GREEN, width=int(k * 0.40), joint='curve')
    return im


def starburst(text, r):
    r *= S
    im = Image.new('RGBA', (2 * r + 40 * S, 2 * r + 40 * S), (0, 0, 0, 0))
    c = im.size[0] / 2
    n = 14
    pts = [(c + (r if i % 2 == 0 else r * 0.80) * math.cos(math.pi * i / n - math.pi / 2),
            c + (r if i % 2 == 0 else r * 0.80) * math.sin(math.pi * i / n - math.pi / 2)) for i in range(2 * n)]
    dr = ImageDraw.Draw(im)
    dr.polygon([(x + 6 * S, y + 7 * S) for x, y in pts], fill=(30, 20, 20, 110))
    dr.polygon(pts, fill=YEL, outline=INK, width=5 * S)
    f = font('AlfaSlabOne-Regular.ttf', int(r * 0.52))
    b = dr.textbbox((0, 0), text, font=f)
    dr.text((c - (b[2] + b[0]) / 2, c - (b[3] + b[1]) / 2), text, font=f, fill=INK)
    return im.rotate(-12, resample=Image.BICUBIC)


def series_tag(text):
    f = font('Jost.ttf', 26 * S)
    try:
        f.set_variation_by_axes([700])
    except Exception:
        pass
    d = ImageDraw.Draw(Image.new('RGBA', (8, 8)))
    b = d.textbbox((0, 0), text, font=f)
    w, h = b[2] - b[0] + 36 * S, b[3] - b[1] + 22 * S
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    dr = ImageDraw.Draw(im)
    dr.rounded_rectangle((0, 0, w - 1, h - 1), h // 2, fill=INK + (235,))
    dr.text((18 * S - b[0], 11 * S - b[1]), text, font=f, fill=CREAM)
    return im


def main(cfg_path, out):
    c = json.load(open(cfg_path))
    base = os.path.dirname(os.path.abspath(cfg_path))
    fr = Image.open(os.path.join(base, c['frame'])).convert('RGB')
    x, y, w, h = c['crop']
    img = fr.crop((x, y, x + w, y + h)).resize((W * S, H * S), Image.LANCZOS).convert('RGBA')
    if c.get('ring'):  # red marker ring round one detail: [cx, cy, rx, ry] in cover pixels
        cx, cy, rx, ry = (v * S for v in c['ring'])
        d = ImageDraw.Draw(img)
        d.ellipse((cx - rx, cy - ry, cx + rx, cy + ry), outline=INK, width=18 * S)
        d.ellipse((cx - rx + 3 * S, cy - ry + 3 * S, cx + rx - 3 * S, cy + ry - 3 * S), outline=RED, width=12 * S)
    p = plate(c['lines'], c.get('size', 118), c.get('tick', False)).rotate(c.get('tilt', -3), resample=Image.BICUBIC, expand=True)
    bx, by = c['box']
    img.alpha_composite(p, (int(bx * S), int(by * S)))
    sb = starburst(c['badge'], c.get('badge_r', 78))
    sx, sy = c.get('badge_at', [18, 14])
    img.alpha_composite(sb, (int(sx * S), int(sy * S)))
    tag = series_tag(c.get('tag', 'AMAZING STOOLS  ·  ACCOUNTING FOR ENGINEERS'))
    tx, ty = c.get('tag_at', [W - 24 - tag.size[0] // S, H - 24 - tag.size[1] // S])
    img.alpha_composite(tag, (int(tx * S), int(ty * S)))
    img = img.resize((W, H), Image.LANCZOS).convert('RGB')
    img.save(out, quality=92, optimize=True)
    print(out, os.path.getsize(out) // 1024, 'KB')


if __name__ == '__main__':
    main(*sys.argv[1:3])
