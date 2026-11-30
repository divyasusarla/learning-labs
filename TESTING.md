# Testing

## Checks

Two layers, both run on every pull request (Chrome and WebKit, the Safari engine) and must pass before publishing:

- **Unit tests** (`tests/unit/`): the shared rules and Number Path's rules, content and recording script. Pure
  functions, run in Node (`node tests/unit/run.mjs`) and again in the browser.
- **Browser checks** (`tests/index.html`): open http://127.0.0.1:8770/tests/?run with `python3 tools/serve.py`
  running. They play every level with right answers, then walk the help ladder, practice rounds, easing, tap to
  count, the sound check, the grown-ups page, saving (and not saving in test mode), and every screen at four sizes.
  `window.testResult` holds the totals. Headless: `node tests/run-checks.mjs` (Chrome) and
  `BROWSER=webkit node tests/run-checks.mjs` (needs `npm install --no-save --no-package-lock playwright@1.65.1` once).

The checks can't hear. Listen yourself after any change to what's said.

## Number Path test mode

Add `?test` to number-path's address. Nothing is read from or saved to the device, every level is open, and
`window.np` has hooks (`np.right()`, `np.wrong()`, `np.tap(value)`, `np.state()`, `np.spoken`). Combine with `&`:

| Option | Does |
|---|---|
| `level=N` | Start level N (1–13) |
| `screen=done&level=N` | The level complete screen |
| `done=N` | The first N levels finished |
| `rounds=N` | N rounds per level |
| `think=S` | S seconds between a right answer and the next round |
| `mute` | No voice; what would be said is kept in `np.spoken` |
| `soundcheck` | Show the sound check before the first level, as a real visit does |
| `session=M` | Suggest a break after M minutes |

The grown-ups page has `?test` too (`&open` skips the sum).
