"""Copies the character sprites the game uses out of an art pack into assets/sprites/.

Usage: python3 scripts/import-sprites.py <pack folder that holds manifest.json and sprites/>

Each sheet is cropped to the animation columns the game plays (no run cycle) and saved as
lossless WebP. The flash layer and the clip timings and fall offsets go into
assets/sprites/sprites.json. The build inlines all of it into dist/index.html.
Add a sheet to SHEETS when a new unit needs one.
"""
import json, sys
from pathlib import Path
from PIL import Image

SHEETS = [f'char_haganah_{r}_{k}' for r in ('rifleman', 'raider', 'gunner', 'medic') for k in ('recruit', 'veteran', 'leader')] + [
    'char_british_rifleman_recruit', 'char_british_rifleman_veteran', 'char_british_raider_leader',
    'char_jaffa_rifleman_recruit', 'char_jaffa_rifleman_veteran', 'char_jaffa_gunner_veteran', 'char_jaffa_raider_leader',
]
KEEP = ('idle', 'walk', 'aim_rifle', 'fire', 'hit_react', 'death', 'crouch', 'carry_box')
FW, FH = 64, 96

def main(pack):
    pack = Path(pack); out = Path(__file__).resolve().parent.parent / 'assets' / 'sprites'
    out.mkdir(parents=True, exist_ok=True)
    man = json.loads((pack / 'manifest.json').read_text())
    meta = {'frame': man['frame'], 'pivot': man['pivot'], 'dirs': man['directions'], 'sheets': {}}
    for sid in SHEETS:
        item = man['items'][sid]
        anims = {k: v for k, v in item['animations'].items() if k in KEEP}
        cols = max(a['first'] + a['frames'] for a in anims.values())
        Image.open(pack / 'sprites' / f'{sid}.png').convert('RGBA').crop((0, 0, cols * FW, 8 * FH)).save(out / f'{sid}.webp', lossless=True, method=6)
        Image.open(pack / 'sprites' / f'{sid}_flash.png').convert('RGBA').save(out / f'{sid}_flash.webp', lossless=True, method=6)
        meta['sheets'][sid] = {'anims': {k: [a['first'], a['frames'], a['seconds']] for k, a in anims.items()},
                               'offsets': [o for o in item.get('offsets', []) if o[0] < cols]}
    (out / 'sprites.json').write_text(json.dumps(meta, separators=(',', ':')))
    print(f'{len(SHEETS)} sheets written to {out}')

if __name__ == '__main__':
    main(sys.argv[1])
