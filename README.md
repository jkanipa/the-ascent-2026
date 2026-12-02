# The Ascent — 2026 Year Recap

An HTML motion-graphics film about the Plant Modeling team's year (SiL and HiL infrastructure for eDrive), told as an Everest expedition. It runs about 4 min 9 s.

It opens on a deliberately ordinary corporate slide, which a gold line cuts in half and pulls apart ("Not this year."). It closes on a roster of all eighteen climbers and the leader, then a final title.

## Files
- **`The-Ascent-2026.html`**: the presentation, fully self-contained (fonts, code and score inlined). Open it in Chrome, Edge or Safari and click **Begin the climb**.
  - The file is 6.9 MB, so some previewers won't open it directly. Use a browser, or serve the folder (`python3 -m http.server`).
  - Controls: `Space` play/pause, `←` / `→` previous/next chapter, click the progress bar to seek, `F` full screen, `M` mute. It auto-advances through all chapters.
- **`The-Ascent-2026.mp4`**: the same film rendered frame by frame at 1080p30 with the mastered soundtrack.
- `poster.jpg`: a still from the summit.
- `TREATMENT.md`: structure, look, and the mapping from mountain hazards to engineering problems.

## The team: eighteen illustrated climbers and the leader
Each person is an illustrated character drawn in code, with their own skin tone, hair, outfit colours, hat (beanie, helmet, hood or hijab), goggles, glasses and beard. They appear in these scenes:
- standing in an arc for the leader's speech
- seated around the campfire
- grouped in the task forces
- as busts on their pipeline card
- in the closing team line-up (waving, cheering, the leader holding the flag)

To make each character look like its person, edit `LOOKS` in **`src/people.js`** (the options are listed in the comment above it). Names, roles and pipeline team are in `TEAM` in the same file.
Optional: put a face photo in `team/01.jpg` … `team/18.jpg` or `team/leader.jpg`. It then becomes that character's face. Run `python3 build.py` after any change.

## Filling in the placeholders
Everything team-specific is in the `CONTENT` block at the top of **`src/film.js`**: milestones, problems, the leader's quote, pipeline stats, incidents, task forces, hazards, regulations, counts, and the next peak.
On screen, anything still in `[square brackets]` shows in ice blue with a thin underline, so the team can see what remains to fill.

After editing, rebuild:

```bash
python3 build.py
```

To also re-render the MP4 (about 10–15 min on Apple silicon), run:

```bash
sh build.sh
```

Timing lives in the `T` table in `src/film.js`; the score in `mix.py` mirrors it.

## How it's built
- `src/gl.js`: the world. A heightmap is generated on the GPU, read back so the overlay can sit labels and ropes exactly on the surface, then ray-marched with a sea of clouds, stars, alpenglow, storm and lightning.
- `src/draw.js`, `src/scenes1.js`, `src/scenes2.js`: the 2D overlay (type, routes, campfire, the six hazard vignettes, the seal, the manifest).
- `src/player.js`: live playback with adaptive resolution, plus the `window.render(t)` frame contract used for the MP4 export.
- Pipeline from `repos/lemo-opuscar`: frame capture (`core/render/video.mjs`), mastering (`core/render/mux.sh`) and foley helpers (`core/audio/sfx.py`).

## Prototype: the new challenge style
**`Prototype-Crevasse.html`** (46 s) shows one challenge told the new way: no chapter card, an illustrated character scene (a roped team crossing a crevasse on a ladder), a match cut from the crack into simulated vs measured torque curves, a story panel, and a deep-dive page (press `↓`). Its text is the `CREV` block at the top of `src/proto_crevasse.js`. Rebuild with `python3 build.py proto`; its score is `proto_mix.py`.

## Setup for rendering
Building the HTML needs only Python 3. Rendering MP4s and the score uses the [lemo-opuscar](https://github.com/lemomo-ai/lemo-opuscar) toolkit (MIT-licensed code), cloned next to this folder as `../repos/lemo-opuscar` (or set `LIB`), plus Node.js 20+, Chrome and ffmpeg:

```bash
git clone https://github.com/lemomo-ai/lemo-opuscar ../repos/lemo-opuscar
```
Then in that folder: `npm install`, and a Python venv with `pip install -r requirements.txt`.
