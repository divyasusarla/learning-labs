# Testing Word Path

There are three layers. Run the first two before every push. Run the third before using the game with children, and whenever the voice or layout changes.

## 1. Automatic checks (about a minute)

Two kinds, both run on every pull request:

- **Unit tests** (`tests/unit/engine.test.js`): check the game rules one at a time (rounds, wrong options, unlocking, saved progress, layouts), and prove the content check catches each kind of content mistake by breaking a copy of the content on purpose. They run in Node on GitHub and also appear as "Unit:" lines on the checks page.
- **Browser checks** (`tests/index.html`): play the real game, every level and screen at four screen sizes. On GitHub they run in **Chrome** (required to pass) and in **WebKit, Safari's engine** (also required to pass; it can't reproduce iPhone audio rules, only Safari's layout and code differences).
- **Audio tool tests** (`tests/audio/`): check the recording importer with made-up recordings (tones, key clicks, hum): clicks are trimmed, pauses inside words and lines are kept, volume is evened out, rumble is filtered, unknown files are skipped, and batches add to what's already there. Run locally with `python3 -m unittest discover -s tests/audio`. The recorder's own clean-up step is checked on the checks page ("Recorder processing").
- **Coverage:** the unit-test run on GitHub prints how much of `engine.js` and `content.js` the tests exercise (see the "Unit tests" step in the Checks log).


**These run by themselves** on every pull request and every merge to `main` (GitHub Actions, headless Chrome). A pull request shows a green tick or red cross next to **Checks**; click **Details** to see each result. The site only publishes if every check passes. You can still run them yourself in a browser:

Open **`tests/`** in a browser and press **Run all checks**:

- Local: http://127.0.0.1:8770/word-path/tests/ (start the local server first with `python3 tools/serve.py` from the learning-labs folder)
- Live: https://divyasusarla.github.io/learning-labs/word-path/tests/

Add `?run` to the address to start the checks straight away. They cover:

- **Content:** every letter is taught (sound and name), every word has a picture, and every word in a blending or reading level only uses sounds already taught.
- **Map:** each stage's map, the arrows between stages, the right level open, moving to the next stage when one is finished, the "Next up" banner, the "Hear it" button, and the finished state.
- **Sticker book:** all locked, all earned, and every sticker's name and picture.
- **Settings:** every control is present, Test voice speaks, the speed label changes, and nothing is saved.
- **Every level, 1 to 38:** starts and announces itself, gives feedback on a wrong answer, accepts the right answer, moves through every round, and ends on the level complete screen with the right sticker.
- **Level complete:** Next level starts the following level.
- **Pictures:** every icon on every screen exists. A typo in an icon name fails the check.
- **Layouts:** at four screen sizes (wide 1180×820, tablet portrait 820×1180, phone 390×844, phone landscape 844×390), the map and every kind of level fit without scrolling, map stops stay inside the map, Hear again stays on screen and never covers an answer, buttons are at least 40px and answers at least 64px.
- **Recordings:** every speech sound a level uses has a slot in the recording list, each one plays from its recording if there is one (otherwise the browser voice), and the recorder page loads with all 69 sounds.

The checks can't hear the voice. They check *what* the game says (the words and their order), not how it sounds.

## 2. Test mode (look and click around)

Add **`?test`** to the address. Every level is open, nothing is saved, and a **TEST MODE** panel appears in the bottom-right corner. Click the panel's label to fold it away. The panel lets you:

- jump to any level, or answer the current round right or wrong
- open any screen: Map, Stickers, Settings, Level complete
- set how many levels are finished, stage by stage, to see the map and sticker book at each point
- see the content check: green when every letter and sound is covered in order
- see what the game is saying, as captions. Speech sounds show 🎙 when they come from a recording, 🤖 when there's no recording, and ⚠️ when a recording was skipped because sound wasn't running (the voice said it instead). The panel also shows the sound engine's state. On an iPhone, ⚠️ after the first tap means sound didn't start: tell Claude.

You can also set things up straight from the address. Combine options with `&`:

| Add to the address | What it does |
|---|---|
| `?test` | Test mode, starting on the map |
| `?test&level=4` | Go straight into level 4 (any number from 1 to 38) |
| `?test&screen=stickers` | Open a screen: `map`, `play`, `done`, `stickers`, `settings`, `gate` (the Grown-ups only sum), `report` or `about` |
| `?test&screen=done&level=3` | The level complete screen for level 3 |
| `?test&done=5` | Pretend the first 5 levels are finished (5 = all of stage 1) |
| `?test&band=g1` | Play as Grade 1: the map opens on stage 5 and shows all seven stages. `band=k` (Kindergarten, stages 1–4) is the default; `band=g2` plays Grade 1 until Grade 2 has levels |
| `?test&rounds=2` | 2 rounds per level, for quicker play-throughs |
| `?test&think=0` | No pause after a right answer |
| `?test&mute` | No voice; captions still show what would be said |
| `?test&session=0.1` | Suggest a break after 0.1 minutes (to see the break message quickly) |
| `?test&screen=report&demo` | The progress report with sample progress (9 levels finished, some words known, some often missed) |
| `?test&soundcheck&level=1` | Show the Sound on? card before the level (test mode skips it otherwise) |
| `?test&day=2026-10-04` | Pretend it's another day (for mastery, which needs two different days) |

For example, `https://divyasusarla.github.io/learning-labs/word-path/?test&level=7&rounds=2`

To leave test mode, click **Exit test mode** or remove `?test` from the address.

## 3. Hands-on checklist (on the device children will use)

**Review pages** (no checks, just for looking): `tools/pictures.html` (every picture and its flags) and `tools/hearts.html` (every sight word's tricky letters, by level). The checks make sure both load.

**Use the play-through checklist page:** https://divyasusarla.github.io/learning-labs/word-path/tools/checklist.html. It has 13 sections (getting started, sound, every kind of level, finishing levels, progress, layout, pictures, playing with a child). Mark each item ✓ or ✗ and add notes; it remembers your marks per device. **Copy my notes** gives you a summary to paste to Claude. The list below is the short version.

Use the normal address, without `?test`, with sound on. Test on every device you plan to use:

| Device | Browser | Notes |
|---|---|---|
| MacBook Air | Chrome | Your main test device |
| Chromebook (classroom) | Chrome | What children will most likely use |
| iPad | Safari | Tap once anywhere before sound will play (a Safari rule); the game handles this on your first tap |
| iPhone | Safari | Turn the silent switch **off**: it mutes the game. The layout is built for bigger screens, so expect crowding on the map |

Each device keeps its own progress, and test mode works on all of them.

**Voice and sounds**
- [ ] In Settings, pick a voice. On a Chromebook, try "Google US English". Press Test voice.
- [ ] In test mode, captions show 🎙 (recording) for letter sounds once recordings are added, not 🤖.
- [ ] Letter sounds (level 1): m, s and n are held ("mmm"); t and p are short and voiceless; vowels are clear.
- [ ] Blend it (level 4): sounds are separate, with a clear gap, then "What word is that?"
- [ ] Sort levels (3 and 7): the question ends naturally, without the voice saying "question mark".
- [ ] Sight words are said slowly and clearly enough to pick out.
- [ ] Volume and Talking speed change the voice right away, and stay changed after reloading the page.
- [ ] Tapping quickly or pressing "Hear again" repeatedly never makes two voices talk at once.

**Screens**
- [ ] Map: locked levels can't be started; the current level is bigger with a play badge; finished levels show a tick.
- [ ] Finishing a level gives its sticker, which then appears in the sticker book, and the next level opens on the map.
- [ ] Reloading the page keeps progress. Reset progress (in Settings) clears it.
- [ ] Progress here doesn't change the class version at /word-path/, and the reverse.

**Pictures and layout**
- [ ] Every picture is easy for a child to recognise. Note any that aren't.
- [ ] It looks right full screen, in a half-width window, and on a tablet. Note anything that overlaps or gets cut off.
- [ ] Every button can be tapped easily with a finger.

**With a child**
- [ ] Can they start a level with no help?
- [ ] Do they understand what each level is asking?
- [ ] Where do they get stuck or lose interest?
