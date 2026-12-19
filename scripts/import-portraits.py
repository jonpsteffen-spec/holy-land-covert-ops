"""Copies the painted operative portraits into assets/portraits/.

Usage: python3 scripts/import-portraits.py <folder that holds portraits/operative-01.png ... operative-36.png>

Each 512 px portrait is shrunk to 128 px (sharp at the 64 px the game shows it, on 2x screens) and
saved as WebP. portraits.json lists them in order, with who is a woman, so a female operative gets a
woman's face. The build inlines all of it into dist/index.html as PORTRAITS.
Update WOMEN if the set changes.
"""
import json, sys
from pathlib import Path
from PIL import Image

PX = 128
WOMEN = {2, 5, 7, 9, 12, 14, 17, 19, 22, 24, 26, 28, 33, 35}   # by number in the file name

def main(src):
    src = Path(src) / 'portraits'; out = Path(__file__).resolve().parent.parent / 'assets' / 'portraits'
    out.mkdir(parents=True, exist_ok=True)
    files = sorted(src.glob('operative-*.png')); meta = []
    for f in files:
        n = int(f.stem.split('-')[1]); name = f'op-{n:02d}'
        Image.open(f).convert('RGB').resize((PX, PX), Image.LANCZOS).save(out / f'{name}.webp', quality=82, method=6)
        meta.append({'id': name, 'f': int(n in WOMEN)})
    (out / 'portraits.json').write_text(json.dumps(meta, separators=(',', ':')))
    print(f'{len(meta)} portraits written to {out}, {sum(m["f"] for m in meta)} of them women')

if __name__ == '__main__':
    main(sys.argv[1])
