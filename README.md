# Golpo Studio (source)

2D cartoon video maker that runs in the browser. No server needed.

## Open it
- Double-click `index.html` (loads the files in `src/`), or
- double-click `Golpo Studio.html` (the same app packed into ONE file, works offline).

Recording your own voice with the microphone works in these files in Chrome or Edge on a computer.

## Folders
```
index.html               multi-file page for working on the code
Golpo Studio.html        everything in one file (made by build.js)
build.js                 node build.js   -> makes the two files above
src/
  html/head.html         <title>, fonts
  html/body.html         page layout (top bar, library, stage, timeline, inspector)
  css/style.css          all styles
  data/characters.js     READY-MADE CHARACTERS      <- add new characters here
  data/props.js          PROPS, ANIMALS, GHOSTS      <- add new props here
  data/backgrounds.js    BACKGROUNDS                 <- add new backgrounds here
  js/                    the program itself, one file per part
```

## Add a new character, prop or background
1. Open the file in `src/data/`. The top of each file explains the format and has a copy-paste example.
2. Paste one more entry at the bottom. Save.
3. Refresh `index.html` in the browser. It shows up in the library, and in the Story writer by name (characters) or id (props, backgrounds).
4. To update the single file, run `node build.js`.

You do not edit any other file. No list to update.

## What is in `src/js/`
| file | what it does |
|---|---|
| 00-tts-blob.js | offline Bangla computer voice engine (eSpeak-NG), do not edit |
| 01-core.js | project data, keyframes, undo |
| 02-draw-char.js, 02b-draw-side.js | how a character is drawn (front view, side view), faces, poses |
| 03-draw-helpers.js | small drawing helpers for props and backgrounds |
| 04-render.js | stage drawing, camera, transitions, playback |
| 05-audio.js, 05b-horror-sfx.js | sound effects, music, lip-sync, voice styles |
| 06-library.js | left panel, character builder, scene buttons |
| 07-inspector.js | right panel |
| 07b-voices.js | computer voices for each character |
| 08-timeline.js | timeline |
| 09-io.js | save, open, My projects, video export |
| 09b, 09c | the two example stories |
| 09d-story.js | Story writer (script, AI prompt, templates) |
| 09e-extras.js | built-in music, watermark, subtitles file, storyboard |

Files in `src/js/` run in file-name order. A new .js file needs `node build.js` once so `index.html` lists it. Start a file name with `_` to leave it out.

## Adding animals, houses and chador/saree characters
- Animal or house (a prop): copy one block in `src/data/props.js` (see "Animals" and "Houses" sections), change id/name/size and the drawing code. Origin = bottom-centre; draw upward (negative y). Helpers: `P, ell, rr, rect, eyeDot, leg, curve, win, door`.
- Person: add one line in `src/data/characters.js`. For a chador/shawl use `shawl: true` (drapes on shoulders), `shawlHead: true` (covers head), `shawlC: '#ffffff'` (colour). The same options are in the Character builder -> Extras.
- Props that live in the sky or on water: add a default position in `src/js/06-library.js` (`const pos = {...}`).
- After any change run `node build.js`.

## API key for "Write with Claude" (local use)
1. Copy `env.example.js` to `env.js` (same folder as `Golpo Studio.html`).
2. Put your key from console.anthropic.com inside it.
3. Reload the page. Story -> AI prompt -> Write with Claude now uses that key.
`env.js` is in `.gitignore`, so it is never pushed. Never commit a real key to a public repo.

## Paste story (from any AI tool)
Story -> "Paste story" tab. Paste text with `Name: dialogue` lines, `Scene 2: place` or `---` for new scenes; other lines become captions. A cast list appears: pick any character, prop, animal or ghost for each speaker and the whole story uses it. Backgrounds are guessed from words (শ্মশান, রাত, বাজার, ...) and can be changed per scene. Code: `src/js/09f-paste.js` (keyword lists at the top).
The Paste story tab also reads stories written as prose (`রহিম বলল, "..."`, `সে বলল, "..."`, a quote on its own line after `জলপরী মিষ্টি হেসে বলল,`). Speech verbs and skip-words are listed at the top of `src/js/09f-paste.js` (`PL_SPEECH`, `PL_STOP`). `দৃশ্য ১: ...` lines and short heading lines start new scenes.

## Riders
`cyclist` (boy on a bicycle) and `bikerider` (motorbike) are props in `src/data/props.js`. Wheels spin and legs pedal with the scene time. Move them with `@bike move 1450` (see `stories/bike-chalok.txt`).

## Actions (moving poses) and the Action maker
- An action is a pose that moves (ride a bicycle, kick a football, walk with an umbrella ...). Actions have their **own list** in the inspector (**Moving actions**, grouped: Move, Sports, Everyday, Fun, Front view), separate from the normal pose chips.
- Built-in side-view actions: cycle, moto, kick, umbrella, bagwalk, phone, tea, dance, run, jump, crouch, sitchair, punch, push, throw, eat, readbook. **Front view** (character faces us): dance_f, jump_f, clap_f, cheer_f, march_f. **Back view** (seen from behind, no face): walkaway_b, stand_b, torch_b, jinn_b, scared_b. More front horror: jinn_f, scream_f, bhoot_f, tantrik_f, knees_f.
- **Horror group**: torchwalk, lanternwalk, lathiwalk (new props `torch`, `lathi`), scared, creep, floatghost, jinnpower, tantrik (skull in hand), pointscary.
- **Chase, carry and back-view pairs**: Chase (both run), Carry in arms (one carries the other and puts them down), Walk holding hands (both walk, then stop). Back view: wave_b, dance_b, cheer_b, hips_b and three back-view pair buttons.
- **Two characters together**: select one character, pick the partner under *Do it together with another character*, press *Shake hands*, *High five*, *Walk holding hands*, *Hug*, *Push*, *Scare*, *Lathi fight* or *Dance together*. The partner is moved next to the first one and turned to face it.
- Data lives in `src/data/actions.js` (`BACTS_ADD`, `BPAIRS`).
- **Action maker** (top bar): choose *Seen from* Side or Front, key poses (arms, legs, lean, body position), add things like a ball, bike or umbrella, preview, then **Save action**. Saved actions are kept in your browser and inside every project that uses them.
- Press **Copy code** and paste the result inside `BACTS_ADD( ... )` in `src/data/actions.js` to keep an action in the project files.
- In a script: `@name pose act_cycle`, then `@name pose stand` to stop. See `stories/actions-demo.txt`.
- Engine: `src/js/02c-actions.js` (rules at the top), UI: `src/js/07c-actionmaker.js`.

## Design maker (own props and backgrounds)
Top bar **Design maker** (also buttons in the Props and Backgrounds tabs). Pick *Prop* or *Background*, add shapes (rectangle, rounded box, circle/oval, triangle, star, polygon, line, text), then drag to move, drag the square corner to resize, drag the round handle to turn. Colour, fade (2nd colour), outline, see-through, layers (to front/back), copy, mirror, delete, undo. Backgrounds also have sky top/bottom colours; the dashed line is where characters stand. **Save design** puts it under *My designs* in the Props or Backgrounds tab. Designs are kept in the browser and inside every project that uses them (so a saved project file opens correctly on another computer).
