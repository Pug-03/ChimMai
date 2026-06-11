"""Make the durian mascot's white background transparent.

Uses an edge flood-fill so only the *background* white (connected to the
image border) is removed — interior whites (eyes, flesh highlights, the
sign) are kept. Then trims empty margins so the art fills its box.
"""
from collections import deque
from PIL import Image

SRC = "src/assets/durian-mascot.png"
OUT = "src/assets/durian-mascot.png"
THRESHOLD = 236  # pixels brighter than this (per channel) count as "white"

img = Image.open(SRC).convert("RGBA")
w, h = img.size
px = img.load()


def is_white(x, y):
    r, g, b, a = px[x, y]
    return a > 0 and r >= THRESHOLD and g >= THRESHOLD and b >= THRESHOLD


# Flood fill from every border pixel; mark connected white as background.
visited = bytearray(w * h)
q = deque()
for x in range(w):
    for y in (0, h - 1):
        q.append((x, y))
for y in range(h):
    for x in (0, w - 1):
        q.append((x, y))

while q:
    x, y = q.popleft()
    if x < 0 or y < 0 or x >= w or y >= h:
        continue
    idx = y * w + x
    if visited[idx]:
        continue
    visited[idx] = 1
    if not is_white(x, y):
        continue
    r, g, b, _ = px[x, y]
    px[x, y] = (r, g, b, 0)
    q.append((x + 1, y))
    q.append((x - 1, y))
    q.append((x, y + 1))
    q.append((x, y - 1))

# Soften 1px halo: any opaque pixel touching transparency that is near-white
# gets a reduced alpha so edges don't keep a white fringe.
for y in range(h):
    for x in range(w):
        r, g, b, a = px[x, y]
        if a == 0:
            continue
        if r >= THRESHOLD and g >= THRESHOLD and b >= THRESHOLD:
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                nx, ny = x + dx, y + dy
                if 0 <= nx < w and 0 <= ny < h and px[nx, ny][3] == 0:
                    px[x, y] = (r, g, b, 0)
                    break

bbox = img.getbbox()
if bbox:
    img = img.crop(bbox)

img.save(OUT)
print(f"saved {OUT} size={img.size}")
