# Learning Labs

Small, calm learning games for children aged 5–8: spoken instructions, big wooden blocks to tap, and nothing else
competing for attention. No ads, no characters, no background music, no accounts, and nothing leaves the device.

- **Number Path:** counting, numbers and how many. Kindergarten band: count to 5, 10 and 20, find a number, more or
  fewer, number bonds and making 10, each moving from pictures to dots to numerals.
- **Word Path:** sounds into words: 38 levels from letter sounds to Fry's first 300 sight words. It lives in
  `word-path/` (moved from the word-path-lab repo with its history; see `word-path/README.md`).

Both names are working names.

## How it's built

A plain static site published by GitHub Pages from `main`. No build step: Preact and htm are vendored, and so are
the font and icons (`vendor/README.md`).

| Folder | What's in it |
|---|---|
| `index.html` | The Learning Labs home |
| `word-path/` | Word Path, with its own docs, recordings, tools, checks and past versions |
| `number-path/` | `content.js` (levels, things to count), `engine.js` (rules, pure functions), `app.js` (screens), `script.js` (everything it says, for recording) |
| `tools/` | `serve.py` (local server), `record.html?game=number-path` (the recorder; Word Path keeps its own for now) |
| `grown-ups/` | Behind a sum: band, voice speed, session length, Number Path's progress |
| `shared/` | `learning.js` (mastery, practice, the gate, bands), `audio.js` (recordings and the device voice), `store.js` (saving), `look.js` (bubble colours), `pictures.js`, `tokens.css` (the look: Word Path's) |
| `tests/` | Unit tests (`tests/unit/`, run in Node and the browser) and browser checks (`tests/index.html`) |

## Working on it

```bash
python3 tools/serve.py
```

Then open http://127.0.0.1:8770/. Number Path's test mode: http://127.0.0.1:8770/number-path/?test (see TESTING.md).
Before every push, run the checks: http://127.0.0.1:8770/tests/?run and http://127.0.0.1:8770/word-path/tests/?run,
or headless in both engines (both pages, sound muted):

```bash
node tests/unit/run.mjs
```

```bash
BROWSER=webkit node tests/run-checks.mjs
```

## Why it works the way it does

- `PRINCIPLES.md`: what every Learning Labs game shares, with the research behind it
- `NUMBER_GAME_RESEARCH.md`: Number Path's literature review, Singapore maths, and the grade bands
- `DECISIONS.md`: choices someone would otherwise have to reconstruct
- `COPY.md`: every word the games say or show, for review
- `number-path/RECORDING.md`: how to record Number Path

Pictures are drawn for this project. Font: Fredoka (SIL Open Font License); icons: Lucide (ISC). No material from
commercial programmes.
