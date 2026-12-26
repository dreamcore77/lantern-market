"""Use a plain word separator for the Times New Roman space glyph in XeTeX's PDF.
No added text, no adjustment to any visible glyph, position or page."""
from pathlib import Path
from pypdf import PdfReader, PdfWriter
from pypdf.generic import DecodedStreamObject, NameObject
import re,sys
def normalize(pdf):
    d=PdfReader(pdf)
    w=PdfWriter(clone_from=d)
    seen=set()
    for page in w.pages:
        for link in page['/Resources']['/Font'].values():
            font=link.get_object()
            if link.idnum in seen or 'TimesNewRoman' not in font['/BaseFont']:
                continue
            seen.add(link.idnum)
            cmap=font['/ToUnicode'].get_data()
            if b'<0003> <00A0>' in cmap:
                stream=DecodedStreamObject()
                stream.set_data(cmap.replace(b'<0003> <00A0>',b'<0003> <0020>'))
                font[NameObject('/ToUnicode')]=w._add_object(stream)
    w.add_metadata({'/Title':'Lantern Market — The Book of Memories','/Author':'Arazova Aynur','/Subject':'AI Programming and Practice, Wenzhou University','/Keywords':'Game AI, breadth-first search, A*, pursuit, JavaFX','/Producer':'Tectonic (XeTeX) and pypdf'})
    out=pdf.with_suffix('.clean.pdf')
    w.write(out)
    d.close()
    with PdfReader(out) as new:
        assert len(new.pages)==40
        text=new.pages[2].extract_text()
        assert 'When several enemies chase the same player' in text
    out.replace(pdf)
if __name__=='__main__':
    normalize(Path(__file__).with_name('main.pdf'))
