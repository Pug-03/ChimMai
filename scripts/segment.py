"""Find the horizontally-separated objects in the transparent mascot image
so we can crop to a specific durian."""
from PIL import Image

img = Image.open("src/assets/durian-mascot.png").convert("RGBA")
w, h = img.size
px = img.load()

# A column is "empty" if every pixel is (near) transparent.
empty = []
for x in range(w):
    col_max = 0
    for y in range(h):
        a = px[x, y][3]
        if a > col_max:
            col_max = a
        if col_max > 12:
            break
    empty.append(col_max <= 12)

# Group consecutive non-empty columns into runs, merging runs that are
# separated by only a thin transparent sliver (< 18px).
GAP = 18
runs = []
x = 0
while x < w:
    if empty[x]:
        x += 1
        continue
    start = x
    gap = 0
    while x < w and (not empty[x] or gap < GAP):
        if empty[x]:
            gap += 1
        else:
            gap = 0
            end = x
        x += 1
    runs.append((start, end))

print(f"image {w}x{h}, {len(runs)} segments:")
for i, (a, b) in enumerate(runs):
    print(f"  segment {i}: x={a}..{b} width={b - a + 1}")
