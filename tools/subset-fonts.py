#!/usr/bin/env python3
"""Cut the four fonts down to the characters the game really uses.

    pip install fonttools brotli
    npm pack @fontsource/klee-one @fontsource/yusei-magic @fontsource/yomogi @fontsource/zen-kurenaido
    (unpack them into SRC/<name>/), then:  python3 tools/subset-fonts.py SRC

Run it again whenever the words in js/text.js or index.html change;
tests/fonts.test.js fails if a character is missing.
"""
import json, pathlib, sys
from fontTools import subset
from fontTools.ttLib import TTFont

ROOT = pathlib.Path(__file__).resolve().parent.parent
FONTS = {
    'klee': 'klee-one-japanese-600-normal.woff2',
    'yusei': 'yusei-magic-japanese-400-normal.woff2',
    'yomogi': 'yomogi-japanese-400-normal.woff2',
    'kurenaido': 'zen-kurenaido-japanese-400-normal.woff2',
}

def characters():
    text = (ROOT / 'index.html').read_text('utf8') + ''.join(p.read_text('utf8') for p in sorted((ROOT / 'js').glob('*.js')))
    return sorted({c for c in text if ord(c) > 0x7e} | {chr(c) for c in range(0x20, 0x7f)})

def main(src):
    chars = characters()
    covered = {}
    for out, name in FONTS.items():
        path = next(pathlib.Path(src).rglob(name))
        font = TTFont(path)
        opts = subset.Options(flavor='woff2', layout_features=['*'], hinting=False, desubroutinize=True, notdef_outline=True)
        opts.name_IDs = [0, 1, 2, 3, 4, 5, 6, 13, 14]
        s = subset.Subsetter(opts)
        s.populate(text=''.join(chars))
        s.subset(font)
        font.flavor = 'woff2'
        target = ROOT / 'assets/fonts' / f'{out}.woff2'
        target.parent.mkdir(parents=True, exist_ok=True)
        font.save(target)
        have = set(font.getBestCmap())
        covered[out] = {'missing': ''.join(c for c in chars if ord(c) not in have)}
        print(f'{out}: {target.stat().st_size // 1024} KB, {len(have)} characters, missing {covered[out]["missing"]!r}')
    (ROOT / 'assets/fonts/characters.json').write_text(json.dumps({'have': ''.join(c for c in chars if ord(c) > 0x7e), **covered}, ensure_ascii=False) + '\n', 'utf8')

main(sys.argv[1])
