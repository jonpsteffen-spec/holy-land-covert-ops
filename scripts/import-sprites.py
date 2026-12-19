"""Copies the character sprites the game uses out of an art pack into assets/sprites/.

Usage: python3 scripts/import-sprites.py <pack folder that holds manifest*.json and sprites/>
       python3 scripts/import-sprites.py --recolor   (only reapply RECOLOR to the sheets already in assets/sprites/)

Each sheet is cropped to the animation columns the game plays (no run cycle) and saved as
lossless WebP. The flash layer (if the sheet has one) and the clip timings and fall offsets go into
assets/sprites/sprites.json. Sheets the pack doesn't have are left as they are, so packs can be
imported one at a time (the main pack, then the civilians pack). The build inlines all of it into dist/index.html.
Add a sheet to SHEETS when a new unit needs one.
"""
import colorsys, json, sys
from pathlib import Path
from PIL import Image

SHEETS = [f'char_haganah_{r}_{k}' for r in ('rifleman', 'raider', 'gunner', 'medic') for k in ('recruit', 'veteran', 'leader')] + [
    'char_british_rifleman_recruit', 'char_british_rifleman_veteran', 'char_british_raider_leader',
    'char_jaffa_rifleman_recruit', 'char_jaffa_rifleman_veteran', 'char_jaffa_gunner_veteran', 'char_jaffa_raider_leader',
] + [f'char_civ_{k}' for k in ('refugee_man', 'refugee_woman', 'refugee_elder', 'villager', 'detainee_man', 'detainee_woman')]
KEEP = ('idle', 'walk', 'aim_rifle', 'fire', 'hit_react', 'death', 'crouch', 'carry_box', 'cower')
FW, FH = 64, 96

def maroon(im):
    # The pack paints British berets, helmet bands and shoulder flashes a crimson-pink (about 220,40,90).
    # Airborne berets were maroon, so darken every strong pink-red pixel to that.
    px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if a < 10: continue
            h, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
            if (h > 0.88 or h < 0.01) and s > 0.55 and v > 0.3:
                px[x, y] = (round(r * .56), round(g * .42), round(b * .42), a)
    return im

RECOLOR = {'char_british_': maroon}   # sheet name prefix: fix applied on import

def recolor(sid, im):
    for pre, fn in RECOLOR.items():
        if sid.startswith(pre): im = fn(im)
    return im

def main(pack):
    pack = Path(pack); out = Path(__file__).resolve().parent.parent / 'assets' / 'sprites'
    out.mkdir(parents=True, exist_ok=True)
    man = {'items': {}}
    for f in sorted(pack.glob('manifest*.json')):
        m = json.loads(f.read_text()); man = {**m, 'items': {**man['items'], **m['items']}}
    old = out / 'sprites.json'
    meta = json.loads(old.read_text()) if old.exists() else {'sheets': {}}
    meta.update({'frame': man['frame'], 'pivot': man['pivot'], 'dirs': man['directions']})
    done = 0
    for sid in SHEETS:
        if sid not in man['items']: continue
        item = man['items'][sid]; done += 1
        anims = {k: v for k, v in item['animations'].items() if k in KEEP}
        cols = max(a['first'] + a['frames'] for a in anims.values())
        recolor(sid, Image.open(pack / 'sprites' / f'{sid}.png').convert('RGBA').crop((0, 0, cols * FW, 8 * FH))).save(out / f'{sid}.webp', lossless=True, method=6)
        fl = pack / 'sprites' / f'{sid}_flash.png'
        if fl.exists(): Image.open(fl).convert('RGBA').save(out / f'{sid}_flash.webp', lossless=True, method=6)
        meta['sheets'][sid] = {'anims': {k: [a['first'], a['frames'], a['seconds']] for k, a in anims.items()},
                               'offsets': [o for o in item.get('offsets', []) if o[0] < cols]}
    meta['sheets'] = {k: meta['sheets'][k] for k in SHEETS if k in meta['sheets']}
    (out / 'sprites.json').write_text(json.dumps(meta, separators=(',', ':')))
    print(f'{done} sheets written to {out}')

def recolor_existing():
    out = Path(__file__).resolve().parent.parent / 'assets' / 'sprites'
    for sid in SHEETS:
        if any(sid.startswith(p) for p in RECOLOR):
            recolor(sid, Image.open(out / f'{sid}.webp').convert('RGBA')).save(out / f'{sid}.webp', lossless=True, method=6)
            print('recoloured', sid)

if __name__ == '__main__':
    recolor_existing() if sys.argv[1] == '--recolor' else main(sys.argv[1])
