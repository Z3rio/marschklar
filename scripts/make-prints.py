"""Turns the generated prints into the three inks of the app and saves them small.

python scripts/make-prints.py <folder with Marschklar-NN-*.png>
"""
import sys
from pathlib import Path

from PIL import Image

NAMES = {1: 'cykel', 2: 'iprov', 3: 'isokai', 4: 'syn', 5: 'farg', 6: 'horsel', 7: 'samtal', 8: 'dagen', 9: 'packa',
         10: 'armhavning', 11: 'knaboj', 12: 'chins', 13: 'marklyft', 14: 'uppsteg', 15: 'planka', 16: 'lopning', 17: 'marsch', 18: 'hoftlyft', 19: 'vila'}
OUT = Path(__file__).parent.parent / 'assets' / 'images' / 'tryck'

OUT.mkdir(parents=True, exist_ok=True)
for number, name in NAMES.items():
    source = next(Path(sys.argv[1]).rglob(f'Marschklar-{number:02}-*.png'))
    picture = Image.open(source).convert('RGB').resize((1152, 768), Image.LANCZOS)
    picture.save(OUT / f'{name}.webp', lossless=False, quality=88, method=6)
    print(name, picture.size, picture.getpixel((4, 4)), (OUT / f'{name}.webp').stat().st_size // 1024, 'kB')
