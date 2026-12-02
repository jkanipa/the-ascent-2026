#!/usr/bin/env python3
"""Assemble the self-contained presentation: fonts, scripts and score inlined into one HTML file.

  python3 build.py            -> dist/index.html  and  The-Ascent-2026.html
  python3 build.py proto      -> dist-proto/index.html  and  Prototype-Crevasse.html
"""
import base64, pathlib, shutil

HERE = pathlib.Path(__file__).resolve().parent
SRC = HERE / "src"
FONTS = [("Cormorant Garamond", "normal", "300 700", "cg.woff"),
         ("Cormorant Garamond", "italic", "300 700", "cgi.woff"),
         ("Jost", "normal", "100 900", "jost.woff"),
         ("JetBrains Mono", "normal", "100 800", "jbm.woff")]


def b64(p):
    return base64.b64encode(p.read_bytes()).decode()


def main(proto=False):
    html = (SRC / ("proto_template.html" if proto else "template.html")).read_text()
    faces = "\n".join(
        f"@font-face{{font-family:'{fam}';font-style:{sty};font-weight:{w};font-display:block;"
        f"src:url(data:font/woff;base64,{b64(SRC / 'fonts' / f)}) format('woff')}}"
        for fam, sty, w, f in FONTS)
    photos = {}
    mime = {".jpg": "jpeg", ".jpeg": "jpeg", ".png": "png", ".webp": "webp"}
    for f in sorted((HERE / "team").glob("*")):
        if f.suffix.lower() in mime:
            photos[f.stem] = f"data:image/{mime[f.suffix.lower()]};base64,{b64(f)}"
    import json
    js = "window.TEAM_PHOTOS = " + json.dumps(photos) + ";\n"
    order = ["gl.js", "film.js", "draw.js", "people.js", "characters.js"] + (["proto_crevasse.js"] if proto else ["scenes1.js", "scenes2.js", "scenes3.js", "player.js"])
    js += "\n".join((SRC / n).read_text() for n in order)
    audio = HERE / "out" / ("proto_score.mp3" if proto else "score.mp3")
    tag = (f'<audio id="score" preload="auto" src="data:audio/mpeg;base64,{b64(audio)}"></audio>'
           if audio.exists() else '<audio id="score"></audio>')
    html = html.replace("/*FONTS*/", faces).replace("/*SCRIPT*/", js).replace("<!--AUDIO-->", tag)
    out = HERE / ("dist-proto" if proto else "dist") / "index.html"
    out.parent.mkdir(exist_ok=True)
    out.write_text(html)
    copy = "Prototype-Crevasse.html" if proto else "The-Ascent-2026.html"
    shutil.copyfile(out, HERE / copy)
    print(f"photos: {len(photos)}  ·  wrote {out} ({out.stat().st_size/1e6:.1f} MB) and {copy}")


if __name__ == "__main__":
    import sys
    main(proto=len(sys.argv) > 1 and sys.argv[1] == "proto")
