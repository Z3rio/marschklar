"""Crops and grades the photographs in assets/images/foton. Needs Pillow and numpy.

Usage: python scripts/make-photos.py <folder with the originals>
The originals are on Wikimedia Commons, see THIRD_PARTY.md. File names: dusk, ice, fells, abisko, skerries, river, lake.
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageEnhance, ImageFilter

SOURCE = Path(sys.argv[1])
OUT = Path(__file__).parent.parent / 'assets/images'
PHOTOS = OUT / 'foton'
PHOTOS.mkdir(parents=True, exist_ok=True)
NIGHT, SNOW = (14, 21, 24), (219, 230, 242)


def crop(name, box, size, saturation=1.0, contrast=1.0, brightness=1.0):
    """`box` is left, top, right, bottom as parts of the original."""
    im = Image.open(SOURCE / f'{name}.jpg').convert('RGB')
    w, h = im.size
    l, t, r, b = box
    # Keep the shape of the target: the height decides, around the middle of the box.
    ph = (b - t) * h
    pw = ph * size[0] / size[1]
    x = min(max((l + r) / 2 * w - pw / 2, 0), w - pw)
    im = im.crop((round(x), round(t * h), round(x + pw), round(b * h))).resize(size, Image.LANCZOS)
    im = ImageEnhance.Color(im).enhance(saturation)
    im = ImageEnhance.Contrast(im).enhance(contrast)
    return ImageEnhance.Brightness(im).enhance(brightness)


def wash(im, colour, stops):
    """Blend towards a colour down the picture. `stops` are (height, strength) pairs."""
    a = np.asarray(im, float)
    y = np.linspace(0, 1, a.shape[0])
    k = np.interp(y, [s[0] for s in stops], [s[1] for s in stops])[:, None, None]
    return Image.fromarray((a * (1 - k) + np.array(colour, float) * k + np.random.default_rng(1).normal(0, 0.8, a.shape)).clip(0, 255).astype('uint8'))


def save(im, name, quality=80):
    im.save(PHOTOS / f'{name}.webp', quality=quality, method=6)
    print(f'{name}: {(PHOTOS / f"{name}.webp").stat().st_size // 1024} kB')


HOME, BAND, FULL = (1170, 1640), (1170, 780), (1170, 2532)

# Home. The upper part carries a headline, so bright pictures are lifted there and dark ones are held down.
save(wash(crop('dusk', (0.02, 0.0, 0.5, 0.985), HOME), NIGHT, [(0, 0.5), (0.4, 0.46), (0.62, 0.1), (0.8, 0)]), 'dusk')
save(wash(crop('lake', (0.2, 0.0, 0.9, 1.0), HOME, 0.9), NIGHT, [(0, 0.46), (0.22, 0.45), (0.35, 0.1), (0.5, 0)]), 'lake')
save(wash(crop('ice', (0.5, 0.2, 0.78, 0.86), HOME, 0.45, 1.15), SNOW, [(0, 0.2), (1, 0.1)]), 'ice')
save(wash(crop('fells', (0.12, 0.0, 0.5, 1.0), HOME, 0.75), SNOW, [(0, 0.5), (0.3, 0.45), (0.45, 0.08), (1, 0)]), 'fells')
save(wash(crop('abisko', (0.35, 0.0, 0.9, 1.0), HOME, 0.6), SNOW, [(0, 0.62), (0.32, 0.5), (0.5, 0.1), (1, 0)]), 'abisko')
save(wash(crop('skerries', (0.3, 0.0, 0.75, 1.0), HOME, 0.8), SNOW, [(0, 0.55), (0.35, 0.42), (0.55, 0.05), (1, 0)]), 'skerries')
save(wash(crop('river', (0.3, 0.0, 0.8, 1.0), HOME, 0.8), SNOW, [(0, 0.62), (0.36, 0.55), (0.55, 0.05), (1, 0)]), 'river')

# Goals.
save(crop('ice', (0.47, 0.489, 0.73, 0.749), BAND, 0.45, 1.15), 'mal-monstring')
for name, target, box in [('fells', 'mal-jagare', (0.0, 0.3, 0.4, 0.74)), ('skerries', 'mal-amfibie', (0.2, 0.36, 0.9, 0.84)), ('abisko', 'mal-sog', (0.1, 0.42, 0.95, 0.98)), ('lake', 'mal-rojdyk', (0.1, 0.12, 0.95, 0.9))]:
    save(wash(crop(name, box, BAND, 0.4 if target == 'mal-sog' else 0.85), NIGHT, [(0, 0.05), (0.3, 0.12), (0.5, 0.42), (1, 0.62)]), target)


# Workout. The ground is at 0.717 of the height, where src/ui/Ground.tsx draws the line.
def standing(name, colour, feet, centre, scale, **grade):
    """Places the photograph so that `feet` (part of its height) is on the ground, and fills the rest."""
    im = Image.open(SOURCE / f'{name}.jpg').convert('RGB')
    h = round(FULL[1] * scale)
    w = round(im.width * h / im.height)
    im = im.resize((w, h), Image.LANCZOS)
    im = ImageEnhance.Contrast(ImageEnhance.Color(im).enhance(grade.get('saturation', 1))).enhance(grade.get('contrast', 1))
    top = round(0.717 * FULL[1] - feet * h)
    left = round(FULL[0] / 2 - centre * w)
    left = min(0, max(FULL[0] - w, left))
    a = np.asarray(im)
    rows = np.clip(np.arange(FULL[1]) - top, 0, h - 1)
    out = Image.fromarray(a[rows][:, -left:-left + FULL[0]])
    if top > 0:  # Continue the sky above the picture without streaks.
        out.paste(Image.new('RGB', (FULL[0], top), tuple(a[:40].reshape(-1, 3).mean(0).astype(int))), (0, 0))
        soft = out.crop((0, 0, FULL[0], top + 200)).filter(ImageFilter.GaussianBlur(60))
        out.paste(soft, (0, 0))
    return out


save(wash(standing('ice', SNOW, 0.668, 0.655, 1.55, saturation=0.45, contrast=1.15), SNOW, [(0, 0.15), (0.72, 0), (0.78, 0.3), (1, 0.6)]), 'pass-is')
save(wash(standing('dusk', NIGHT, 0.955, 0.2, 0.75), NIGHT, [(0, 0.46), (0.43, 0.42), (0.6, 0), (0.7, 0.3), (0.76, 1), (1, 1)]), 'pass-natt')

def contrast(name, ink, rows, least):
    """The weakest contrast (WCAG) between text and picture where text stands, apart from the odd two percent."""
    a = np.asarray(Image.open(PHOTOS / f'{name}.webp').convert('RGB'), float)
    a = a[round(rows[0] * len(a)):round(rows[1] * len(a)), 60:1000]
    light = lambda c: np.dot(np.where(c / 255 <= 0.04045, c / 255 / 12.92, ((c / 255 + 0.055) / 1.055) ** 2.4), [0.2126, 0.7152, 0.0722])
    x, y = light(a), light(np.array(ink, float))
    worst = np.percentile((np.maximum(x, y) + 0.05) / (np.minimum(x, y) + 0.05), 2)
    print(f'{name}: contrast {worst:.1f}{"" if worst >= least else "  TOO LOW"}')


DARK_INK, LIGHT_INK = (18, 32, 46), (233, 238, 240)
for name in ('dusk', 'lake'):
    contrast(name, LIGHT_INK, (0.12, 0.4), 4.5)
for name in ('ice', 'fells', 'abisko', 'skerries', 'river'):
    contrast(name, DARK_INK, (0.12, 0.4), 4.5)
contrast('pass-is', DARK_INK, (0.06, 0.42), 4.5)
contrast('pass-natt', LIGHT_INK, (0.06, 0.42), 4.5)
contrast('mal-monstring', DARK_INK, (0.6, 1), 4.5)
for name in ('mal-jagare', 'mal-amfibie', 'mal-rojdyk'):
    contrast(name, LIGHT_INK, (0.5, 0.95), 4.5)

# Icon and start screen: the pine from the same hillside at dusk.
tree = Image.open(SOURCE / 'dusk.jpg').convert('RGB').crop((2776, 0, 4608, 1832)).resize((1024, 1024), Image.LANCZOS)
tree.save(OUT / 'icon.png')
tree.save(OUT / 'icon-background.png')
Image.new('RGBA', (1024, 1024), (0, 0, 0, 0)).save(OUT / 'icon-foreground.png')
circle = Image.new('L', (1920, 1920), 0)
ImageDraw.Draw(circle).ellipse((0, 0, 1919, 1919), fill=255)
splash = tree.resize((480, 480), Image.LANCZOS)
splash.putalpha(circle.resize((480, 480), Image.LANCZOS))
splash.save(OUT / 'splash.png')
# One colour, for themed icons: the tree is what is darker than the sky at the same height, to the left and right of it.
grey = np.asarray(tree.convert('L').filter(ImageFilter.GaussianBlur(3)), float)
left, right = np.median(grey[:, 150:360], 1)[:, None], np.median(grey[:, 880:980], 1)[:, None]
x = np.linspace(0, 1, 1024)[None, :]
sky = left + (right - left) * np.clip((x - 0.25) / 0.65, 0, 1)
alpha = ((sky - 30 - grey) / 14).clip(0, 1) * (abs(x - 0.6) < 0.27)
alpha[:, :] *= np.interp(np.arange(1024), [0, 1, 930, 931], [1, 1, 1, 0])[:, None]
mono = Image.new('RGBA', (1024, 1024), (255, 255, 255, 0))
mono.putalpha(Image.fromarray((alpha * 255).astype('uint8')))
small = mono.crop((300, 0, 930, 930)).resize((600, 886), Image.LANCZOS)
out = Image.new('RGBA', (1024, 1024), (255, 255, 255, 0))
out.paste(small, (212, 0))
out.save(OUT / 'icon-monochrome.png')
