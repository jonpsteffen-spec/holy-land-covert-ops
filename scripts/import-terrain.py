"""Copies a terrain pack (see docs/terrain-brief-astra.md) into assets/terrain/.

Usage: python3 scripts/import-terrain.py <pack folder that holds manifest-terrain.json and sprites/>

Every sheet the manifest names is saved as WebP (lossy, quality 86: the pieces are painted, so this
keeps them sharp at a fraction of the size). terrain.json is the manifest with each piece's sheet
renamed to its WebP's key. Pieces the game doesn't draw yet (SKIP) are left out, because the build
inlines everything here into the page, which has to load on phones. The build inlines all of it into dist/index.html. Pieces whose sheet is
missing are skipped with a warning, so a partial pack imports cleanly. Rerunning replaces the folder.
"""
import json, shutil, sys
from pathlib import Path
from PIL import Image

# not drawn yet: rural setting, ground blends, roofs, edge scenery. Remove a prefix when the game uses it.
SKIP = ('ground_rural_', 'cover_rural', 'wall_dry_stone', 'transition_', 'roof_', 'edge_')

def main(pack):
    pack = Path(pack); found = sorted(pack.rglob('manifest-terrain.json'))
    if not found: sys.exit(f'no manifest-terrain.json under {pack}')
    man_path = found[0]; base = man_path.parent; man = json.loads(man_path.read_text())
    out = Path(__file__).resolve().parent.parent / 'assets' / 'terrain'
    if out.exists(): shutil.rmtree(out)
    out.mkdir(parents=True)
    pieces, done = {}, {}
    for pid, p in man['pieces'].items():
        if pid.startswith(SKIP): continue
        src = base / p['sheet']
        if not src.exists(): print('missing sheet, skipped:', pid, p['sheet']); continue
        key = src.stem
        if key not in done:
            im = Image.open(src).convert('RGBA')
            im.save(out / f'{key}.webp', quality=86, method=6, alpha_quality=90)
            done[key] = im.size
        cw, ch = p.get('cell', man['tile']); w, h = done[key]
        if w % cw or h % ch or h // ch != 4:
            print(f'warning: {pid}: sheet {w}x{h} is not a whole number of {cw}x{ch} cells in 4 rows')
        pieces[pid] = {**p, 'sheet': key}
    meta = {'tile': man['tile'], 'pieces': pieces}
    (out / 'terrain.json').write_text(json.dumps(meta, separators=(',', ':')))
    print(f'{len(pieces)} pieces from {len(done)} sheets written to {out}')

if __name__ == '__main__':
    main(sys.argv[1])
