# Art assets

`sprites/` holds the character sprite sheets the game draws, taken from the *Holy Land Regional Factions* art pack (96 rigged GLB models with sprite sheets rendered from them). Only the sheets in use are kept here, cropped to the clips the game plays and saved as lossless WebP. The full pack, with its models, portraits and concept art, stays outside the repository because the models alone are 117 MB.

To refresh or add sheets, extract the pack and run:

```bash
python3 scripts/import-sprites.py path/to/assets/factions
```

Each sheet is 64×96 pixels a frame with the feet at (32, 88). Rows are the eight facings N, NE, E, SE, S, SW, W, NW. Clips: idle, walk, aim, fire (with a separate muzzle-flash sheet), hit, death, crouch, and carry crate for the Haganah.
