# Splits Geist Mono (variable) and Geist Pixel Square into a Latin file (preloaded by app/layout.tsx) and an "ext" file
# with every other glyph (src/fonts/fonts-ext.css, unicode-range, loaded on demand). Prints the ext unicode-range for that CSS.
# Run from the repo root: python3 scripts/subset-fonts.py (needs: pip install fonttools brotli).
from fontTools.ttLib import TTFont
from fontTools import subset
import os
LAT=[(0x0,0xFF),(0x131,0x131),(0x152,0x153),(0x2BB,0x2BC),(0x2C6,0x2C6),(0x2DA,0x2DA),(0x2DC,0x2DC),(0x304,0x304),(0x308,0x308),(0x329,0x329),(0x370,0x3FF),(0x2000,0x206F),(0x2070,0x209F),(0x20AC,0x20AC),(0x2122,0x2122),(0x2190,0x21FF),(0x2200,0x22FF),(0xFEFF,0xFEFF),(0xFFFD,0xFFFD)]
inlat=lambda c:any(a<=c<=b for a,b in LAT)
def ranges(cs):
    cs=sorted(cs); out=[]
    for c in cs:
        if out and out[-1][1]==c-1: out[-1][1]=c
        else: out.append([c,c])
    return ', '.join(f'U+{a:04X}' if a==b else f'U+{a:04X}-{b:04X}' for a,b in out)
src='node_modules/geist/dist/fonts/'
for f,name in [('geist-mono/GeistMono-Variable.woff2','GeistMono-Variable'),('geist-pixel/GeistPixel-Square.woff2','GeistPixel-Square')]:
    cm=TTFont(src+f).getBestCmap()
    lat=[c for c in cm if inlat(c)]; ext=[c for c in cm if not inlat(c)]
    for part,cs in [('latin',lat),('ext',ext)]:
        opts=subset.Options(); opts.flavor='woff2'; opts.layout_features=['*']; opts.name_IDs=['*']; opts.notdef_outline=True
        font=subset.load_font(src+f,opts); s=subset.Subsetter(opts); s.populate(unicodes=cs); s.subset(font)
        out=f'src/fonts/{name}.{part}.woff2'; subset.save_font(font,out,opts)
        print(out, os.path.getsize(out), len(cs))
    print(name,'EXT', ranges(ext))
