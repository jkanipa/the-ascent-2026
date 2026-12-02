#!/usr/bin/env python3
"""Assemble the self-contained presentation: fonts, scripts and score inlined into one HTML file.

  python3 build.py            -> dist/index.html  and  The-Ascent-2026.html
  python3 build.py proto      -> dist-proto/index.html  and  Prototype-Crevasse.html
  python3 build.py lab        -> dist-lab/index.html    and  Prototype-Lab-Move.html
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


# prototypes: python3 build.py <name>
PROTOS = {
    "proto": dict(js="proto_crevasse.js", out="Prototype-Crevasse", dist="dist-proto", score="proto_score.mp3",
                  page="The Ascent · Prototype — The Crevasse", kicker="The Ascent · Prototype · Challenge 01", title="THE CREVASSE"),
    "lab": dict(js="proto_lab.js", out="Prototype-Lab-Move", dist="dist-lab", score="lab_score.mp3",
                page="The Ascent · Prototype — The Lab That Moved", kicker="The Ascent · Prototype · Base Camp", title="THE LAB THAT MOVED"),
}


def main(target=None):
    P = PROTOS.get(target)
    html = (SRC / ("proto_template.html" if P else "template.html")).read_text()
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
    order = ["gl.js", "film.js", "draw.js", "people.js", "characters.js"] + (
        ["proto_common.js", "scenery.js", P["js"], "proto_player.js"] if P else
        ["proto_common.js", "scenery.js", "proto_crevasse.js", "proto_lab.js", "scenes1.js", "scenes2.js", "scenes3.js", "player.js"])
    if not P:   # the master edit: main film + challenge scenes
        js += "const EDIT = " + (SRC / "edit.json").read_text() + ";\n"
    js += "\n".join((SRC / n).read_text() for n in order)
    audio = HERE / "out" / (P["score"] if P else "master_score.mp3")
    tag = (f'<audio id="score" preload="auto" src="data:audio/mpeg;base64,{b64(audio)}"></audio>'
           if audio.exists() else '<audio id="score"></audio>')
    if P:
        html = html.replace("{{PAGETITLE}}", P["page"]).replace("{{KICKER}}", P["kicker"]).replace("{{TITLE}}", P["title"])
    html = html.replace("/*FONTS*/", faces).replace("/*SCRIPT*/", js).replace("<!--AUDIO-->", tag)
    out = HERE / (P["dist"] if P else "dist") / "index.html"
    out.parent.mkdir(exist_ok=True)
    out.write_text(html)
    copy = (P["out"] if P else "The-Ascent-2026") + ".html"
    shutil.copyfile(out, HERE / copy)
    print(f"photos: {len(photos)}  ·  wrote {out} ({out.stat().st_size/1e6:.1f} MB) and {copy}")


if __name__ == "__main__":
    import sys
    main(sys.argv[1] if len(sys.argv) > 1 else None)
