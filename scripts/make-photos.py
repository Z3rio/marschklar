"""Crops and grades the photographs in assets/images/foton. Needs Pillow and numpy.

Usage: python scripts/make-photos.py <folder with the originals>
The originals are on Wikimedia Commons, see THIRD_PARTY.md. File names: dusk, ice, river,
ranger, raft, combatboat, combatboat-turn, divers, hercules, barracks.
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageEnhance, ImageFilter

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
save(wash(crop('ice', (0.5, 0.2, 0.78, 0.86), HOME, 0.45, 1.15), SNOW, [(0, 0.2), (1, 0.1)]), 'ice')
save(wash(crop('river', (0.3, 0.0, 0.8, 1.0), HOME, 0.8), SNOW, [(0, 0.62), (0.36, 0.55), (0.55, 0.05), (1, 0)]), 'river')


def lowered(name, centre, height, top, calm):
    """Makes room for the headline. The picture is scaled to `height` and starts `top` down. The calm upper part, `calm` of
    its height, is stretched to the top edge, and the last rows go on below, where the app fades to the ground."""
    im = Image.open(SOURCE / f'{name}.jpg').convert('RGB')
    im = im.resize((round(im.width * height / im.height), height), Image.LANCZOS)
    left = round(min(max(centre * im.width - HOME[0] / 2, 0), im.width - HOME[0]))
    a = np.asarray(im.crop((left, 0, left + HOME[0], height)), float)
    n = round(calm * height)
    t = np.linspace(0, 1, top + n)
    k = (top + n) / n
    rows = np.clip(n * (t / k + (1 - 1 / k) * t ** 2.2), 0, n - 1.001)
    i, f = rows.astype(int), (rows % 1)[:, None, None]
    out = np.concatenate([a[i] * (1 - f) + a[i + 1] * f, a[n:]])[:HOME[1]]
    if len(out) < HOME[1]:
        out = np.concatenate([out, out[::-1][:HOME[1] - len(out)]])
    return Image.fromarray(out.astype('uint8'))


def night(im):
    """The same picture after dark, for phones in dark mode."""
    im = ImageEnhance.Brightness(ImageEnhance.Color(im).enhance(0.45)).enhance(0.52)
    return Image.fromarray((np.asarray(im, float) * (0.86, 0.98, 1.1)).clip(0, 255).astype('uint8'))


ranger, combatboat = ImageEnhance.Color(lowered('ranger', 0.56, 1130, 420, 0.13)).enhance(0.8), lowered('combatboat', 0.4, 900, 450, 0.03)
save(wash(ranger, SNOW, [(0, 0.66), (0.36, 0.56), (0.5, 0.06), (1, 0)]), 'ranger')
save(wash(night(ranger), NIGHT, [(0, 0.62), (0.36, 0.5), (0.5, 0), (1, 0)]), 'ranger-night')
save(wash(combatboat, SNOW, [(0, 0.45), (0.38, 0.4), (0.46, 0), (1, 0)]), 'combatboat')
save(wash(night(combatboat), NIGHT, [(0, 0.62), (0.38, 0.5), (0.48, 0), (1, 0)]), 'combatboat-night')
save(wash(ImageEnhance.Color(lowered('raft', 0.4, 1100, 340, 0.18)).enhance(0.8), SNOW, [(0, 0.45), (0.38, 0.4), (0.46, 0), (1, 0)]), 'raft')
save(wash(lowered('divers', 0.62, 1130, 330, 0.1), NIGHT, [(0, 0.6), (0.36, 0.5), (0.5, 0.05), (1, 0)]), 'divers')
save(wash(crop('hercules', (0.2, 0.0, 0.7, 1.0), HOME), NIGHT, [(0, 0.72), (0.34, 0.6), (0.48, 0.05), (1, 0)]), 'hercules')

# Goals.
for name, target, box in [('barracks', 'mal-monstring', (0, 0.02, 1, 0.98)), ('ranger', 'mal-jagare', (0.08, 0.05, 1, 0.93)), ('combatboat-turn', 'mal-amfibie', (0.4, 0.05, 1, 0.98)), ('divers', 'mal-rojdyk', (0.3, 0, 1, 1)), ('hercules', 'mal-sog', (0, 0.08, 1, 1))]:
    save(wash(crop(name, box, BAND, 0.6 if name == 'barracks' else 0.9), NIGHT, [(0, 0.7), (0.24, 0.62), (0.36, 0.2), (0.5, 0.55), (1, 0.8)] if name == 'barracks' else [(0, 0.05), (0.32, 0.08), (0.5, 0.58), (1, 0.8)]), target)

# The landing page.
SITE = Path(__file__).parent.parent / 'site/public/img'
for name, target, saturation in [('barracks', 'mal-monstring', 0.7), ('ranger', 'mal-jagare', 1), ('combatboat-turn', 'mal-amfibie', 1), ('divers', 'mal-rojdyk', 1), ('hercules', 'mal-sog', 1)]:
    im = Image.open(SOURCE / f'{name}.jpg').convert('RGB')
    im = ImageEnhance.Color(im.resize((1920, round(1920 * im.height / im.width)), Image.LANCZOS)).enhance(saturation)
    im.save(SITE / f'{target}.webp', quality=76, method=6)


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
for name in ('dusk', 'divers', 'hercules', 'ranger-night', 'combatboat-night'):
    contrast(name, LIGHT_INK, (0.12, 0.4), 4.5)
for name in ('ice', 'river', 'ranger', 'raft', 'combatboat'):
    contrast(name, DARK_INK, (0.12, 0.4), 4.5)
contrast('pass-is', DARK_INK, (0.06, 0.42), 4.5)
contrast('pass-natt', LIGHT_INK, (0.06, 0.42), 4.5)
for name in ('mal-monstring', 'mal-jagare', 'mal-amfibie', 'mal-rojdyk', 'mal-sog'):
    contrast(name, LIGHT_INK, (0.5, 0.95), 4.5)
contrast('mal-monstring', LIGHT_INK, (0.04, 0.22), 4.5)
