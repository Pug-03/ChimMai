"""Crop the mascot to the second durian (right durian + cut-open half)."""
from PIL import Image

img = Image.open("src/assets/durian-mascot.png").convert("RGBA")
# Keep a backup of the full composition (not imported, just for reference).
img.save("src/assets/durian-mascot-full.png")

# Segment 1 from segment.py: x = 621..1286
crop = img.crop((621, 0, img.width, img.height))
bbox = crop.getbbox()
if bbox:
    crop = crop.crop(bbox)

crop.save("src/assets/durian-mascot.png")
print(f"saved second durian, size={crop.size}")
