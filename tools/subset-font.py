"""Run with fonttools and brotli when adding notation glyphs to the small staff."""
from pathlib import Path
from fontTools import subset
from fontTools.ttLib import TTFont

base = Path(__file__).resolve().parents[1] / 'web' / 'vendor' / 'bravura'
font = TTFont(base / 'bravura.woff2')
codes = {0xe050, 0xe062, 0xe0a4, 0xe260, 0xe261, 0xe262}
options = subset.Options()
options.name_IDs = ['*']
subsetter = subset.Subsetter(options)
subsetter.populate(unicodes=codes)
subsetter.subset(font)
assert codes.issubset(font.getBestCmap())
# The original family name is reserved under the OFL.
for record in font['name'].names:
    if record.nameID in (1, 3, 4, 6, 16, 18, 21, 25):
        record.string = 'PuyaNotation'.encode(record.getEncoding())
font.save(base / 'puya-notation.woff2')
