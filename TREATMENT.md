# The Ascent — 2026 Year Recap (Plant Modeling · SiL & HiL · eDrive)

## Logline
A team of eighteen climbs one mountain in one year: from a base camp where every problem is visible,
up four fixed ropes, through fire and storm, across the hazards of the high camps, past the regulators'
ice wall, to a summit sunrise.

## Structures considered
1. **A single journey (chosen).** One continuous mountain, one camera that climbs with the team, chapter by chapter. The year *is* the route, so every milestone has a place on the map.
2. A before/after (base camp at night vs. summit at dawn) with the year cut in between. Strong bookend, but it loses the camp-by-camp story the brief asks for.
3. A field guide (hazard by hazard). Good for the engineering mapping, but it has no arc; it survives as Chapter IV.

Why 1: the brief is already an expedition, and a single painted-with-light mountain gives every chapter a physical place, so the film can end on a true scale reveal: the summit with the whole route below it.

## Arc
- **Setup:** night at Base Camp. The route and the milestones are drawn onto the mountain; a scan reveals every problem.
- **Turn:** Camp 1 is hit by fire and storm. The team re-forms into task forces.
- **Ending:** the summit at sunrise. The gold line that drew the mountain in the first second becomes the light on the summit.

## Benchmark (grammar only, nothing copied)
- Luxury-watch and haute-horlogerie launch films: one precious material (here, gold light) against deep darkness, hairline type, slow camera.
- Natural-history mountain documentaries: the sea of clouds, alpenglow, scale shown by tiny lights on a huge face.
- *Not taken:* any logo, shot, title design, typeface or music.

## Look
- One procedural mountain massif (GPU-generated heightmap, ray-marched) with a sea of clouds, stars, alpenglow, storm and lightning.
- Palette: obsidian navy (#05070d), ice white, champagne gold (#d9b46a → #f4e2b0) as the only warm accent; placeholder text in ice blue.
- Type: Cormorant Garamond Light (titles, quotes), Jost (tracked caps), JetBrains Mono (readings). All OFL.
- Native move: a single gold hairline that draws the ridge, becomes the chapter rule, becomes the ropes, and finally becomes sunrise on the summit.

## Chapters (≈ 3 min 56 s, 30 fps)
| # | Time | Chapter | Camera | Story beat |
|---|---|---|---|---|
| 0 | 0–12 | Prologue | slow push from a high southwest view, pre-dawn | gold hairline draws the ridge; title |
| I | 12–51 | Base Camp | low on the glacier looking up; then overlay scenes | milestones planted on the route; scan reveals problems; 18 lights gather; the leader's speech; campfire; everyone disperses to work |
| II | 51–80 | Pipelines | elevated three-quarter view of the icefall | four gold ropes (Component SiL, System SiL, Cluster HiL, Component HiL) fixed from Base Camp to Camp 1 |
| III | 80–113 | Camp 1 | handheld in the storm, then calm | fire and storm; task forces form; the storm clears; route to Camp 2 |
| IV | 113–158 | Camp 2 | defocused high camp behind framed vignettes | six hazards, each mapped to a plant-modeling problem and how it was overcome |
| V | 158–185 | Camp 3 · Regulations | locked frame on the ice wall while light rakes | requirements checked by a scan; capability gauge; gold seal |
| VI | 185–206 | What We Carried | dusk, defocused | the manifest: kaizens, patents, team connects, activities, team spirit |
| VII | 206–236 | The Summit | crane up above the sea of clouds into sunrise | 18 lights at the top; thank-you; the next peak |

## Hazard map (Chapter IV and the Base Camp scan)
| Mountain | Plant-modeling meaning (placeholder wording) |
|---|---|
| Crevasse | hidden gap between plant model and real eDrive behaviour (fidelity gap) |
| Avalanche | one interface change cascading into many broken benches and test suites |
| Thin air | scarce HiL rig time, compute and licences; real-time CPU budget |
| Whiteout | no visibility: missing traceability, logging and result dashboards |
| Icefall | shifting ground: toolchain versions, ECU software drops, interface churn |
| Jet stream | real-time deadlines: step overruns and timing jitter on HiL |

## Sound
Synthesised score from the same timeline: a low D drone and breathing pad for night, frame-drum pulse for the
storm, glass bells on every gold event, a held near-silence before the summit, then a D-major swell at sunrise.
Foley: wind beds, crackling fire, thunder, rope "zips", seal stamp.

## Placeholders
Everything specific (milestones, problems, names, numbers, dates, standards) is in the `CONTENT` block at the top of
the script in `src/film.js` and shown on screen in ice-blue square brackets.
