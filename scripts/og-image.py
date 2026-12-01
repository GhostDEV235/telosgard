#!/usr/bin/env python3
"""Renders the social preview images (og:image, 1200 x 630) for the landing page with headless Chrome.

Uses the landing page's own text (landing/en.toml, fr.toml), fonts and light-theme colours, and
writes landing/site/og-en.png and og-fr.png, which are committed (the CI build doesn't run Chrome).
Run it again whenever the hero text changes:  python3 -I scripts/og-image.py
"""
import html
import pathlib
import subprocess
import sys
import tempfile
import tomllib

ROOT = pathlib.Path(__file__).resolve().parent.parent
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
FONTS = ROOT / "node_modules/@fontsource-variable"


def card(t):
    h, fr = t["hero"], t["lang"] == "fr"
    e = lambda s: html.escape(s)
    font = lambda fam, rel, style: (f'@font-face{{font-family:"{fam}";font-style:{style};font-weight:200 800;'
                                    f'src:url("{(FONTS / rel).as_uri()}") format("woff2")}}')
    notice = "Formation, pas de conseil financier." if fr else "Education, not financial advice."
    return f"""<!doctype html><html><head><meta charset="utf-8"><style>
{font("Newsreader", "newsreader/files/newsreader-latin-opsz-normal.woff2", "normal")}
{font("Newsreader", "newsreader/files/newsreader-latin-opsz-italic.woff2", "italic")}
{font("Jakarta", "plus-jakarta-sans/files/plus-jakarta-sans-latin-wght-normal.woff2", "normal")}
{font("Newsreader", "newsreader/files/newsreader-latin-ext-opsz-normal.woff2", "normal")}
{font("Newsreader", "newsreader/files/newsreader-latin-ext-opsz-italic.woff2", "italic")}
{font("Jakarta", "plus-jakarta-sans/files/plus-jakarta-sans-latin-ext-wght-normal.woff2", "normal")}
*{{box-sizing:border-box;margin:0}}
html,body{{width:1200px;height:630px;overflow:hidden}}
body{{position:relative;background:#F3F5F2;color:#1C3531;font-family:Jakarta,sans-serif;padding:72px 80px}}
body::before{{content:"";position:absolute;right:-180px;top:-200px;width:820px;height:820px;
  background:radial-gradient(closest-side,rgba(217,165,73,.30),transparent 70%)}}
body::after{{content:"";position:absolute;left:-200px;bottom:-320px;width:760px;height:760px;
  background:radial-gradient(closest-side,rgba(31,74,69,.14),transparent 70%)}}
.brand{{position:relative;display:flex;align-items:center;gap:16px;font-family:Newsreader,serif;font-size:40px}}
.brand svg{{width:52px;height:52px}}
.eyebrow{{position:relative;margin-top:56px;font-size:20px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:#875812}}
h1{{position:relative;margin-top:18px;font-family:Newsreader,serif;font-weight:400;font-size:84px;line-height:1.02;letter-spacing:-.02em;max-width:980px}}
h1 em{{display:block;font-style:italic;color:#2C5A55;text-wrap:balance}}
.foot{{position:absolute;left:80px;right:80px;bottom:56px;display:flex;justify-content:space-between;font-size:22px;color:#55675F}}
.foot b{{color:#1C3531;font-weight:600}}
</style></head><body>
<div class="brand"><svg viewBox="0 0 1024 1024"><circle cx="512" cy="512" r="389" fill="#1C3531"/><path d="M323 683 512 216l189 467h-97l-92-228-92 228z" fill="#F3F5F2"/><rect x="323" y="714" width="377" height="19" fill="#F3F5F2"/><rect x="323" y="753" width="377" height="19" fill="#F3F5F2"/></svg>Telosgard</div>
<p class="eyebrow">{e(h["eyebrow"])}</p>
<h1>{e(h["title"])} <em>{e(h["accent"])}</em></h1>
<div class="foot"><b>telosgard.com</b><span>{e(notice)}</span></div>
</body></html>"""


def main():
    if not pathlib.Path(CHROME).exists():
        sys.exit("Google Chrome not found; this script renders with headless Chrome.")
    with tempfile.TemporaryDirectory() as tmp:
        for name in ("en", "fr"):
            t = tomllib.loads((ROOT / f"landing/{name}.toml").read_text(encoding="utf-8"))
            page = pathlib.Path(tmp) / f"og-{name}.html"
            page.write_text(card(t), encoding="utf-8")
            out = ROOT / f"landing/site/og-{name}.png"
            subprocess.run([CHROME, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--force-device-scale-factor=1",
                            "--allow-file-access-from-files", "--virtual-time-budget=3000", "--window-size=1200,630",
                            f"--screenshot={out}", page.as_uri()], check=True, capture_output=True)
            print(f"Wrote {out.relative_to(ROOT)} ({out.stat().st_size // 1024} KB)")


if __name__ == "__main__":
    main()
