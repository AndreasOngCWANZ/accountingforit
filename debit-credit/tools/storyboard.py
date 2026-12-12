from PIL import Image, ImageDraw, ImageFont
import sys
S = 'storyboard/'
shots = [
 ('s1_3.4.jpg',  '1  Intro, Mid-century Cartoon', '0:00-0:08 · wide, slow push', '"Debit and credit. Two words every accountant lives by, and every engineer misreads."'),
 ('s_9.5.jpg',   '2  The problem: one list', '0:09-0:19 · medium, hold', '"Merchants kept one list of money in, and money out. A mistake could hide in plain sight."'),
 ('s_21.0.jpg',  '3  Write every event twice', '0:19-0:30 · pen leads the camera', '"...where the value went, and where it came from. Double entry is a checksum for money."'),
 ('s_26.5.jpg',  '4  Debit = left, credit = right', '0:30-0:41 · push on the T', '"Debit is the left column. Credit is the right."'),
 ('s_30.9.jpg',  '5  Not good, not bad', '0:35-0:41 · eraser wipes good?/bad?', '"Not good, not bad. Just left, and right."'),
 ('s_40.3.jpg',  '6  Example: pay $100 for hosting', '0:41-0:55 · magnet slides the value', '"The expense goes up, on the left. Cash goes down, on the right. Debits equal credits."'),
 ('s_52.9.jpg',  '7  Why: one equation sums to zero', '0:55-1:02 · medium, hold', '"Assets equal liabilities plus equity. Move everything to one side, and it sums to zero."'),
 ('s_63.3.jpg',  '8  Debit +, credit -', '1:02-1:12 · medium, hold', '"Software stores debits as positive, credits as negative. Every entry nets to zero."'),
 ('s_72.0.jpg',  '9  Just a convention', '1:12-1:18 · pull back, circle the zero', '"Like endianness. Pick a side, agree on it, and the sums check themselves."'),
 ('s_75.9.jpg',  '10  The whole board', '1:18-1:24 · pull back to the wall', '(end: the whole lesson as one picture)'),
]
cols, tw = 2, 900; th = 506; lab = 92; pad = 14
try:
    F1 = ImageFont.truetype('C:/Windows/Fonts/segoeuib.ttf', 22); F2 = ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf', 18)
except Exception:
    F1 = F2 = ImageFont.load_default()
rows = (len(shots) + cols - 1) // cols
im = Image.new('RGB', (cols * (tw + pad) + pad, rows * (th + lab + pad) + pad), '#1b1c20')
d = ImageDraw.Draw(im)
for i, (f, a, b, c) in enumerate(shots):
    x = pad + (i % cols) * (tw + pad); y = pad + (i // cols) * (th + lab + pad)
    im.paste(Image.open(S + f).convert('RGB').resize((tw, th), Image.LANCZOS), (x, y))
    d.text((x + 4, y + th + 6), a, fill='#ffffff', font=F1)
    d.text((x + 4, y + th + 36), b, fill='#e8b43a', font=F2)
    d.text((x + 4, y + th + 60), c, fill='#cfd2d8', font=F2)
im.save(S + 'storyboard.jpg', quality=90); print(im.size)
