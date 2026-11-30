# Learning Labs

- Plain static site published by GitHub Pages from `main` (divyasusarla/learning-labs). No build step.
- A family of calm learning games for ages 5–8. Number Path lives in `number-path/`, Word Path in `word-path/`
  (its own CLAUDE.md has its rules; it moved from divyasusarla/word-path-lab on 2026-11-29, history kept, and that
  repo now only forwards old links here). The class version (divyasusarla/word-path, ~/word-path) is never pushed to
  unless the user explicitly asks.
- Read PRINCIPLES.md before changing how a game teaches or talks. Learning decisions trace back to it and to
  NUMBER_GAME_RESEARCH.md; update them when decisions change. Add a DECISIONS.md entry for any choice someone
  would otherwise have to reconstruct.
- Tone: gentle, calm, soft. No characters, avatars, background music, timers, streaks, ads, tracking or outside
  links a child can reach. New copy (spoken or on screen) goes in COPY.md and is reviewed with the user before
  it's built or recorded.
- Shared rules are pure functions in `shared/learning.js` (mastery, pickTargets, practice rounds, easing, the gate,
  bands, layoutFor). Number Path's rules are pure functions in `number-path/engine.js`; `app.js` only draws and
  talks. New rules go in an engine with a unit test in `tests/unit/` (runs in Node via `node tests/unit/run.mjs`
  and on the checks page). Pass an `rng` to anything random so tests are repeatable.
- Speech: `Speaker` in `shared/audio.js`. One line at a time; a recording plays when the game's
  `audio/manifest.json` lists it, otherwise the device voice says it. Numbers and words are their own clips
  (`num-7`, `word-apples`); a line's clip is named after its exact text. Never put a number or word inside a
  line: use separate pieces. `number-path/script.js` lists every clip; the checks enforce it.
- Saved data: localStorage, keys in `shared/store.js` (`learning-labs.*`), distinct from Word Path's
  `wordpath-lab.*` (kept so progress carried over from the old address) and the class version's `wordpath.*`
  (same origin). Test mode (`?test`) never reads or writes
  it. Keep `window.np` / `window.gu` and test panels behind the TEST flag.
- Mastery: first tries only, `MASTERY_RULE` (3 of the last 4 right, on 2 days). Number Path keys: `count:6`,
  `find:7`, `compare:2-5`, `bond:7:4`, `make10:6`; the numerals version adds `:n`.
- Look: Word Path's, for every game (DECISIONS.md, 2026-11-29): cream pages, Fredoka, round bubbles in five colours that bob, the winding map. Each game has its own signature colour (Word Path purple, Number Path sea blue) and field colour. Shared styles in `shared/tokens.css`, colours in `shared/look.js`, map layout in `shared/learning.js`. Never tone down colour or motion without before/after screenshots and the user's yes.
- Layout: `layoutFor(width, height)` puts `layout-<name>` on the game root (wide, tablet-portrait, phone,
  phone-landscape). The layout checks cover all four; add any new screen to them.
- No outside servers at runtime: third-party files live in `vendor/` (vendor/README.md). Don't add CDN links.
- Cache-busting: first-party imports and stylesheets use `?v=dev`; the publish job replaces it with the commit id
  in every .html and .js file. Keep `?v=dev` on new first-party imports. Vendor imports have no suffix, so every
  file imports the same Preact.
- Preview locally with `python3 tools/serve.py` (port 8770). Before every push, run both check pages
  (http://127.0.0.1:8770/tests/?run and /word-path/tests/?run) or `node tests/run-checks.mjs` and
  `BROWSER=webkit node tests/run-checks.mjs` (Node: ~/.local/node/bin), which run both with the sound muted.
  Never run checks that make sound on the user's Mac: they may be testing at the same time. Look at the change in
  test mode, and give the user links without `mute` when they're the ones listening.
- `.github/workflows/site.yml` runs both games' unit tests, Word Path's audio tool tests, and both check pages in
  Chrome and WebKit on every pull request and push; on main it then publishes to Pages. Both checks must pass.
- Workflow: every change goes on its own branch with a pull request for the user to review (`gh pr create`).
  Don't push to main directly. Merging to main publishes the site.
- Each pushed change gets a CHANGELOG.md entry; planned work lives in BACKLOG.md.
- Content rules: our own pictures, words and passages only; nothing from commercial programmes (Singapore maths
  textbooks, UFLI and so on). Methods are fine, materials aren't. Credit research sources and asset licences.
