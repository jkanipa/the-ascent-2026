# The Ascent — 2026 Year Recap

An HTML motion-graphics film about the Plant Modeling team's year (SiL and HiL infrastructure for eDrive), told as an Everest expedition. It runs about 5 min 44 s. Both challenge scenes (the lab that moved, and the crevasse) are cut into the main story, and chapters open straight into the scene, with only a small place label in the top-left corner (no full-screen chapter cards).

It opens on a deliberately ordinary corporate slide, which a gold line cuts in half and pulls apart ("Not this year."). It closes on a roster of all eighteen climbers and the leader, then a final title.

## Files
- **`The-Ascent-2026.html`**: the presentation, fully self-contained (fonts, code and score inlined). Open it in Chrome, Edge or Safari and click **Begin the climb**.
  - The file is 9.6 MB, so some previewers won't open it directly. Use a browser, or serve the folder (`python3 -m http.server`).
  - Controls: `Space` play/pause, `←` / `→` previous/next chapter, click the progress bar to seek, `F` full screen, `M` mute. It auto-advances through all chapters. During the lab and crevasse scenes, `↓` opens their deep-dive page.
- The main film is presented from the HTML; `sh build.sh` can still render an MP4 if one is ever needed.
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

### The master edit
`src/edit.json` lists the segments that make up the presented film: stretches of the main film (`main`) with the lab scene (`lab`) and the crevasse scene (`crev`) cut in between. Each join gets a cloud wipe, and `master_mix.py` joins the three scores with crossfades into `out/master_mix.wav`. To move a scene, edit its times in `edit.json`, then run `sh build.sh` (or `python3 build.py` if the audio hasn't changed).

## How it's built
- `src/gl.js`: the world. A heightmap is generated on the GPU, read back so the overlay can sit labels and ropes exactly on the surface, then ray-marched with a sea of clouds, stars, alpenglow, storm and lightning.
- `src/draw.js`, `src/scenes1.js`, `src/scenes2.js`: the 2D overlay (type, routes, campfire, the six hazard vignettes, the seal, the manifest).
- `src/player.js`: live playback with adaptive resolution, plus the `window.render(t)` frame contract used for the MP4 export.
- Pipeline from `repos/lemo-opuscar`: frame capture (`core/render/video.mjs`), mastering (`core/render/mux.sh`) and foley helpers (`core/audio/sfx.py`).

## Realistic scenery
The illustrated scenes (the lab that moved, the crevasse) stand on the real 3D massif from the main film, seen from a fixed viewpoint (`VIEWS` in `src/scenery.js`), with a painted foreground in true perspective: the rocky moraine of Base Camp or the wind-packed snow of the Western Cwm. Base Camp has expedition dome tents, a mess tent, prayer flags and the puja altar; the main film's Base Camp, speech and campfire show tents too. Characters are drawn at adult proportions (about seven heads tall; `KU`/`KH` in `src/characters.js`).

## Prototypes: the new challenge style
Each challenge becomes one continuous illustrated scene (no chapter cards), a match cut into the real numbers, a story panel, and a deep-dive page (press `↓`, `↑`/`Esc` to return).

| File | Story | Content block | Build | Score |
|---|---|---|---|---|
| **`Prototype-Crevasse.html`** (46 s) | A roped team crosses a crevasse on a ladder; the crack becomes simulated vs measured torque | `CREV` in `src/proto_crevasse.js` | `python3 build.py proto` | `proto_mix.py` |
| **`Prototype-Lab-Move.html`** (63 s) | A colleague builds the lab, moves it to a new building, the building is demolished, the lab comes home and is rebuilt; the sled tracks become the year's lab availability | `LAB` in `src/proto_lab.js` | `python3 build.py lab` | `lab_mix.py` |

Shared pieces live in `src/proto_common.js` (cloud wipes, illustrated mountains, story panel, deep-dive page) and `src/proto_player.js` (playback, keys, render contract). A new challenge = a new `src/proto_<name>.js` that defines `PROTO`, plus an entry in `PROTOS` in `build.py`.

### Characters face any direction
`climber(id, look, x, y, size, { pose, face, dir })` draws a person from the front, side (`dir` 1 = right, -1 = left), back, or three-quarter (`face: 'front' | 'side' | 'back' | 'tq'`). `faceAt([[t, face, dir], …], t)` turns them over time with a short three-quarter turn. Poses: stand, walk, haul (pulling a sled), build (hammer), carry (overhead), brace, wave, cheer, speak, shrug, flag, axe, sit.

## Setup for rendering
Building the HTML needs only Python 3. Rendering MP4s and the score uses the [lemo-opuscar](https://github.com/lemomo-ai/lemo-opuscar) toolkit (MIT-licensed code), cloned next to this folder as `../repos/lemo-opuscar` (or set `LIB`), plus Node.js 20+, Chrome and ffmpeg:

```bash
git clone https://github.com/lemomo-ai/lemo-opuscar ../repos/lemo-opuscar
```
Then in that folder: `npm install`, and a Python venv with `pip install -r requirements.txt`.
