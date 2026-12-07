"""Holiday greeting on the Strawbery Banke winter card (needs Pillow).
Writes the 6 x 4 card and the print file with bleed. The bleed render has the same pixel scale with 37.5 px
of extra scene each side, so the text is drawn at the card's positions shifted by (37.5, 37.5)."""
import sys
from PIL import Image, ImageDraw, ImageFont, ImageFilter

SUP = '/System/Library/Fonts/Supplemental/'
def script(n): return ImageFont.truetype(SUP + 'SnellRoundhand.ttc', n, index=2)   # Snell Roundhand Black

def draw(src, dst, off, k=1.0, c0=(900, 600), c1=None, dy=0, dx=0):
    """k scales the 6 x 4 card's layout about its centre c0 to c1 in the target (the 5 x 7 render: same lens
    across, 7/6 the pixels); dy moves the greeting (not the credit) down."""
    im = Image.open(src).convert('RGBA')
    c1 = c1 or (c0[0] + off, c0[1] + off)
    X = lambda x: (x - c0[0]) * k + c1[0]; Y = lambda y: (y - c0[1]) * k + c1[1]
    HAND = ImageFont.truetype(SUP + 'Bradley Hand Bold.ttf', round(40 * k))
    layer = Image.new('RGBA', im.size, (0, 0, 0, 0)); shadow = Image.new('RGBA', im.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer); s = ImageDraw.Draw(shadow)
    for t, y, cx, fs, sw in [("Happy", 715, 330, 140, 4), ("Holidays", 860, 470, 140, 4),
                             ("from Portsmouth, NH", 1035, 470, 80, 3)]:
        f = script(round(fs * k)); sw = round(sw * k)
        x = X(cx) - d.textlength(t, font=f) / 2 + dx; y = Y(y) + dy
        s.text((x + 5, y + 6), t, font=f, fill=(0, 0, 0, 170))
        d.text((x, y), t, font=f, fill=(236, 194, 84, 255), stroke_width=sw, stroke_fill=(150, 20, 30, 255))
    for t, y in [("Brought to you by", 1035), ("Ted and Claude", 1085)]:   # right of the lower tug
        s.text((X(1205) + 3, Y(y) + 4), t, font=HAND, fill=(0, 0, 0, 160))
        d.text((X(1205), Y(y)), t, font=HAND, fill=(250, 244, 228, 255))
    shadow = shadow.filter(ImageFilter.GaussianBlur(5))
    Image.alpha_composite(Image.alpha_composite(im, shadow), layer).convert('RGB').save(dst, quality=92, dpi=(300, 300))

P = 'postcards/'
draw(P + 'pm-postcard-6x4-banke-winter.jpg', P + 'pm-postcard-6x4-banke-winter-holidays.jpg', 0)
draw(P + 'print/pm-postcard-6x4-banke-winter-bleed.jpg', P + 'print/pm-postcard-6x4-banke-winter-holidays-bleed.jpg', 37.5)

# 5 x 7 top-fold card (card-5x7/): front panel 2175 x 1575 with bleed, then the outside sheet 7.25 x 10.25 in:
# back panel on top, turned 180 degrees so it reads upright when the card is turned round, front below the fold.
C = P + 'print/card-5x7/'
draw(C + 'pm-card-5x7-front-render-bleed.jpg', C + 'pm-card-5x7-front-bleed.jpg', 0, k=7/6, c1=(1087.5, 787.5), dy=40, dx=75)   # dx: the f's swash inside Staples' safe line
if len(sys.argv) > 1:   # the back panel's 2175 x 1575 screenshot
    front = Image.open(C + 'pm-card-5x7-front-bleed.jpg'); back = Image.open(sys.argv[1]).convert('RGB')
    back.save(C + 'pm-card-5x7-back-bleed.jpg', quality=95, dpi=(300, 300))
    sheet = Image.new('RGB', (2175, 3075), 'white')
    sheet.paste(back.rotate(180).crop((0, 0, 2175, 1537)), (0, 0))     # its fold-side bleed dropped
    sheet.paste(front.crop((0, 37, 2175, 1575)), (0, 1537))            # likewise
    sheet.save(C + 'pm-card-5x7-outside-sheet.jpg', quality=95, dpi=(300, 300))
    Image.new('RGB', (2175, 3075), 'white').save(C + 'pm-card-5x7-inside-sheet.jpg', quality=95, dpi=(300, 300))
