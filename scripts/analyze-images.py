from pathlib import Path

from PIL import Image, ImageChops, ImageStat


ROOT = Path(__file__).resolve().parent.parent
PAIRS = (
    ("desktop-login", "meta/local/desktop-login.png"),
    ("desktop-home", "meta/local/desktop-home.png"),
    ("mobile-home", "meta/local/mobile-home.png"),
)

for name, local_name in PAIRS:
    original = Image.open(ROOT / "raw" / f"{name}.png").convert("RGB")
    local = Image.open(ROOT / local_name).convert("RGB")
    print(name, original.size, local.size)
    if original.size != local.size:
        continue
    difference = ImageChops.difference(original, local)
    stats = ImageStat.Stat(difference)
    print("media", round(sum(stats.mean) / 3, 3))
    print("caixa", difference.getbbox())
    difference.save(ROOT / local_name.replace(".png", "-diff.png"))

    width, height = original.size
    columns = 32
    rows = 32
    print("mapa de diferenca")
    for row in range(rows):
        line = []
        for column in range(columns):
            box = (
                column * width // columns,
                row * height // rows,
                (column + 1) * width // columns,
                (row + 1) * height // rows,
            )
            region = difference.crop(box).convert("L")
            mean = sum(region.getdata()) / max(1, region.width * region.height)
            line.append("#" if mean > 50 else "O" if mean > 25 else "+" if mean > 10 else ".")
        print("".join(line))

for name in ("desktop-home", "mobile-home", "desktop-login"):
    image = Image.open(ROOT / "raw" / f"{name}.png").convert("RGB")
    width, height = image.size
    print(name, image.size)
    for y in (0, height // 10, height // 4, height // 2, height * 3 // 4, height - 80, height - 20):
        print(
            y,
            image.getpixel((width // 2, y)),
            image.getpixel((15, y)),
            image.getpixel((width - 15, y)),
        )
