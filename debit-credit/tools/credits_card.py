"""Credits card from an episode's CREDITS.txt: 1920x1080 PNG, paper colour of the stories, Jost text, headings bold."""
import sys, textwrap
from PIL import Image, ImageDraw, ImageFont
src, out, fonts = sys.argv[1], sys.argv[2], sys.argv[3]
W, H = 1920, 1080
im = Image.new('RGB', (W, H), '#F4EAD5'); d = ImageDraw.Draw(im)
def jost(px, wght):
    f = ImageFont.truetype(f'{fonts}/Jost.ttf', px)
    try: f.set_variation_by_axes([wght])
    except Exception: pass
    return f
title, head, body = ImageFont.truetype(f'{fonts}/AlfaSlabOne-Regular.ttf', 54), jost(32, 650), jost(28, 420)
d.text((W // 2, 110), 'Credits', font=title, fill='#2B2420', anchor='mm')
lines = open(src, encoding='utf-8').read().strip().split('\n')
y = 190; x0 = 170
for i, L in enumerate(lines):
    if not L.strip(): y += 14; continue
    is_head = i > 0 and not L.startswith('-') and lines[i - 1].strip() == '' and i + 1 < len(lines) and lines[i + 1].startswith('-')
    f = head if (is_head or i == 0) else body
    for part in textwrap.wrap(L, 125 if f is body else 110):
        d.text((x0, y), part, font=f, fill='#2B2420' if f is not body else '#4A3F38'); y += 42 if f is body else 46
d.rounded_rectangle((110, 60, W - 110, H - 60), 30, outline='#2B2420', width=5)
im.save(out); print(out, 'last y', y)
