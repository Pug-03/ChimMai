"""Print representative colors of the durian mascot to ground the palette."""
from PIL import Image

img = Image.open("src/assets/durian-mascot.png").convert("RGBA")
# Drop transparent pixels, quantize the rest.
rgb = Image.new("RGB", img.size, (255, 255, 255))
rgb.paste(img, mask=img.split()[3])
opaque = [
    img.getpixel((x, y))[:3]
    for y in range(0, img.height, 3)
    for x in range(0, img.width, 3)
    if img.getpixel((x, y))[3] > 200
]
# Build a small palette via PIL quantize on the opaque-only image.
tmp = Image.new("RGB", (len(opaque), 1))
tmp.putdata(opaque)
pal = tmp.quantize(colors=10, method=Image.Quantize.MEDIANCUT).convert("RGB")
counts = {}
for px in pal.getdata():
    counts[px] = counts.get(px, 0) + 1
for color, n in sorted(counts.items(), key=lambda kv: -kv[1]):
    r, g, b = color
    print(f"#{r:02X}{g:02X}{b:02X}  count={n}")
