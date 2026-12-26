"""Reproduce the Windows PDF with Tectonic, Python 3 and installed Windows fonts.
For a conventional XeLaTeX installation use xelatex main.tex instead.
"""
from pathlib import Path
import hashlib
import os
import shutil
import subprocess
import tempfile
from xml.sax.saxutils import escape

# This small XeTeX format implements only the front-end calls used in main.tex.
# Page layout and content are shared with the full XeLaTeX build.
FORMAT = r"""
\catcode123=1 \catcode125=2 \catcode36=3 \catcode38=4 \catcode35=6 \catcode94=7 \catcode95=8 \catcode37=14 \catcode126=13
\catcode64=11
\count0=1
\lineskip=1pt \lineskiplimit=0pt \baselineskip=16pt
\let\bgroup={ \let\egroup=}
\def\space{ }
\let\Wfinish\end
\let\Winput\input
\def\documentclass#1{\Winput #1.cls }
\def\begin#1{\relax}
\def\end#1{\Wfinish}
\def\Wreg{[times.ttf]}
\def\Wbold{[timesbd.ttf]}
\def\Wital{[timesi.ttf]}
\def\Wmono{[consola.ttf]}
\chardef\Wbody=90 \chardef\Wmeasure=91
\countdef\Wserial=86 \countdef\Wmain=87
\def\Wshipout{\shipout}
\def\Woffline{true}
\def\Wboot{\relax}
\def\input#1{\Winput #1 }
\dump
"""
source = Path(__file__).resolve().parent
engine = shutil.which("tectonic")
if not engine:
    raise SystemExit("Install Tectonic or use XeLaTeX on main.tex.")
fonts = Path(os.environ.get("WINDIR", "C:/Windows")) / "Fonts"
with tempfile.TemporaryDirectory(dir=source, prefix="lantern-wzu-") as work:
    root = Path(work)
    bundle = root / "bundle"
    bundle.mkdir()
    (bundle / "tectonic-format-wzu.tex").write_text(FORMAT, encoding="ascii")
    (bundle / "SHA256SUM").write_text(hashlib.sha256(FORMAT.encode()).hexdigest()+"\n",encoding="ascii")
    for filename in ["times.ttf","timesbd.ttf","timesi.ttf","consola.ttf"]:
        shutil.copyfile(fonts / filename, bundle / filename)
    cache = root / "cache"
    cache.mkdir()
    fc = root / "fonts.conf"
    fc.write_text(f"<fontconfig><dir>{escape(bundle.as_posix())}</dir><cachedir>{escape(cache.as_posix())}</cachedir></fontconfig>",encoding="utf-8")
    env = dict(os.environ, TECTONIC_CACHE_DIR=str(cache), LOCALAPPDATA=str(cache),
               APPDATA=str(cache), FONTCONFIG_FILE=str(fc))
    subprocess.run([engine,"-b",str(bundle.relative_to(source)),"-f","wzu","-r","0","--keep-logs",
                    "-o",str(root.relative_to(source)),"main.tex"],cwd=source,env=env,check=True)
    log = (root / "main.log").read_text(encoding="utf-8",errors="replace")
    if "WZUOVERFLOW" in log or "Overfull" in log:
        print("Check the page and line lengths in main.log.")
    shutil.copyfile(root/"main.log",source/"main.log")
    shutil.copyfile(root/"main.pdf",source/"main.pdf")
# pypdf normalizes the XeTeX word separator and sets document metadata.
try:
    from normalize_spaces import normalize
except ImportError:
    print("Optional step skipped. To normalize the word separator, install pypdf and run normalize_spaces.py.")
else:
    normalize(source/"main.pdf")
print("Output",source / "main.pdf")
