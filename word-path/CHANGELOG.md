# Changelog

Each version is tagged in git, and the tags are listed under the repo's Tags on GitHub. Play any version at https://divyasusarla.github.io/word-path-lab/versions/

## Unreleased
- **New look: Learning Labs' "Blocks and pictures"** (design sheet D). Every letter, word and answer a child taps is a
  wooden block in one colour, in Andika, a typeface made for early readers; headings and grown-up text are in Lexend.
  Pictures sit on soft blue cards; pages are white; the one big button on each screen is dark. A right answer lifts a
  little with a green edge. Calmer by design: blocks no longer bob or burst into sparkles while a child is deciding.
  Lit letters (the s in sun) are berry pink. A home button goes back to Learning Labs. On sideways phones the hint
  picture moved to the free corner above Hear again (it could overlap an answer once the bubbles stopped moving).
- **Grade bands decided** for both games (docs): K, grade 1 and grade 2, following the K–2 standards; a grown-up picks the band, and the game suggests moving up when one is mastered. Reading: K is today's stages 1–4 with Word pop cut to K heart words; grade 1 is stages 5–7 plus consonant blends; grade 2 is new. Number game: the prototype builds the K band (Count it, Find the number, More or fewer, Number bonds). See LEARNING_DESIGN.md and `learning-labs/NUMBER_GAME_RESEARCH.md`.
- **Learning Labs research (docs only):** `learning-labs/PRINCIPLES.md`, the shared principles for Word Path and the number game (developmental sequence, cognitive load, practice, hints, feedback language, and what Learning Labs never does), and `learning-labs/NUMBER_GAME_RESEARCH.md`, a first-pass literature review for the number game (why early number matters, the number core, learning trajectories, number paths, digital practice, a focus on Singapore maths, maths anxiety, grade bands, K-band game ideas).
- Bug fixes from testing (2026-11):
  - **"Yes" and the next question no longer play over each other** (levels 3 and 4 when answering quickly, or pressing Hear again twice): a new line now stops a recording that's still playing. A check confirms at most one recording plays at a time (three overlapped before the fix).
  - **Sound after leaving the app and coming back:** the game stops talking when it's put away, and the first tap after returning starts a fresh sound engine, so nobody has to reload (and lose their place in the level). iPhones and iPads often leave the old one silent.
  - **Less audio held in memory:** only the current level's words stay loaded with the shared lines and sounds (about 150 clips instead of up to 345 by level 15). Phones can silence a page that holds too much decoded audio; a likely cause of sound stopping partway.
  - **The word card's underline is unbroken** under letters with tails (p, g, y): it used to break around them, so "pin" looked partly underlined.
  - **Level 8 "Yes! mmmm":** the sorting question is always asked in full; only the praise shortens in later rounds.

## v4.1 — 2026-10-04 (fixes during the first group test)
Fixes from the v4.0 run-through, sent to testers mid-test. Feedback dated before this was on v4.0.
- From your run-through of v4.0:
  - **No two bubbles make the same sound** in a letter-sounds round: c, k and ck never appear together, whatever the answer. The earlier fix only covered the case where one of them was the answer; about a quarter of level 6 rounds still showed two of them (656 of 2,400 in a simulation), now none.
  - **Nap and map never together:** when the answer's picture is one children may not recognise (nap's sleeping face), a picture that rhymes with it isn't offered as a wrong answer. No level loses any words.
  - **Sound check:** before the first level of each session, a grown-up card ("Sound on? Word Path is a sound game. Check you can hear it before you start.") with a test sound (the level's name), "I can hear it", and tips for "I can't hear it" (iPad silent mode, iPhone side switch, volume, headphones). It never forces sound on when the device is set to silent. Settings → Sound check runs it again.
  - The recorder's short-"a" card now says how to make the sound ("the start of apple or at… not 'ah'"), for the re-record.

## v4.0 — 2026-10-03 (first group test)
The version sent to the first group of testers. Highlights: the whole game speaks in a recorded voice (69 sounds and 721 words and lines); heart words (tricky letters marked, Word pop follows the sounds taught); a hint ladder; the word shown after each answer; letter mix-ups and no same-sound wrong answers; more words (decodable words in Word pop, rotating First sounds pairs, 28 new pictures); bonus rounds; a progress report behind a grown-up gate; smaller audio files. Playable copy: versions/v4.0. Details below.

- **Last recordings for v4.0:** the 4 new "First sounds" level lines (levels 3, 8, 14 and 20). The 4 old ones ("Level 3. First sounds: s or p." and so on) are removed, since nothing uses them.
- **Word pool breadth (#36):**
  - **Word pop mixes in the stage's decodable words** (sat, tip, mop, rug, chip, rope, seed…): the child hears the word and pops it from near misses (sip: sit / sat / tip), so it has to be read, not guessed. 14 to 58 extra words per stage.
  - **First sounds changes its letter pair.** The first play uses the level's own pair (s or p); after that, each play picks two letters taught so far that make different sounds and have at least 4 clear pictures (e.g. p or t), with 4–5 pictures each. These levels are now called "First sounds" (4 new level lines to record). Each bin shows a picture for its letter, never one of the pictures to sort (a fix: "j" had no keyword picture).
  - Instead of a separate "find the word" level (which would have renumbered every level after it, and all the recorded level and sticker lines), the same game lives in Word pop.
- Docs: ARCHITECTURE.md now covers building rounds, hints, the word card, heart words and the gate; README and TESTING list the review pages and audio files.
- **Second recording batch imported:** the 186 new clips (158 find-the-word words, 28 new picture words) and the 6 letter-sound re-records (s, f, sh, ng, th (thin), th (this): rumble gone; th and ng longer than before). 7 words re-recorded by accident (about, car, far, make, other, up, will) keep their earlier, approved takes. All 790 clips (69 sounds, 721 words and lines) are now recorded.
- **Heart words (#25):** Word pop now follows the sounds taught. Every sight word has its tricky letters marked: the ones that don't make the sounds the game teaches, because the word is irregular (s**ai**d, **o****f**) or the pattern isn't taught yet (h**igh**). Each word goes in the Word pop level of the stage that teaches its regular sounds, most common first, and never more than one level before its place in the frequency list. The 14 most common words (the, you, was, said, he, we, my; she, they, are, for, have, what, be) come early, in Word pop 1 and 2, with any not-yet-taught letters shown as tricky too. In the game, tricky letters are underlined and the bubble has a ♥ badge; after the answer, the word card lights the tricky letters with a ♥. Same 300 words and recordings, and progress on each word is kept. Review page: `tools/hearts.html`.
- **Hint ladder (#35):** a little help first, more if needed. After a first miss, one more wrong answer fades out (where at least two would be left) and a hint suited to the game follows "Try again": Letter sounds shows the keyword picture in the corner (the nest for n) without its word, Blend it replays the sounds closer together, Read it sounds the word out, others repeat the question. A second miss shows and says the answer, as before. After 3 rounds in a row missed on the first try, the next rounds have fewer choices (3 bubbles, 2 pictures) until one is right first time. No new recordings.
- **New words and pictures to record (for #36):** 158 of our own words without pictures, for the coming "find the word" game, built only from each stage's sounds (sat, mop, chip, rope, seed…), and 28 new pictures so First sounds can rotate through more letters (tiger, gift, key, lemon, horse, watermelon, axe, otter, elephant…). They're in the recorder now: 186 new clips across the 7 stage batches. Risky new pictures are flagged (ox → "cow"; otter, olive, honey, watch, nine worth a look). Nothing in the game uses them yet.
- **Show the word after the answer (#34):** after a right answer, a card shows the written word with the letters for the sound lit up: First sounds "**s**ock", Letter sounds the keyword and picture ("**s**un"), Rhyme time "f**un** · s**un**". In Blend it and Read it, each letter lights up as its sound plays and then the whole word ("c… a… t… cat"), in the first 3 rounds; after that, just the word. No new recordings. The letters line up with the sounds through `spell()` in engine.js (e.g. "rose" is r · o · s · e with the s saying z).
- From the second round of testing:
  - **No same-sound wrong answers:** when the answer is "c", the bubbles never include "k" or "ck" (they make the same sound), and likewise for a_e / ai and other spellings of one sound.
  - **No unclear pictures as wrong answers:** the 10 pictures children are likely to call something else (tap, nap, cash, jet, net, log, dish, cube, game, king) are never offered as wrong answers, so pairs like map / nap don't appear. They can still be the right answer until the picture decisions (#3, R2). The flags moved from the picture page into `content.js` (`PICTURE_FLAGS`).
- **Smaller audio files (#27b):** every recording now has a compressed copy (AAC, `.m4a`): 5.4 MB in all instead of 27 MB, so level 1 loads about 1 MB instead of 5. The game plays the small copy and falls back to the original WAV (kept as the master) if a browser can't decode it. The importer makes the copies automatically on a Mac.
- Backlog reorganised: **Next up** (ranked), **Later** (teacher and classroom items: export/import, usage data, group mode, grown-up prompts, child profiles, adaptive difficulty), and **Shipped**. New items: show the word after the answer (#34), hint ladder (#35), word pool breadth (#36). iPhone sound (#7c) confirmed.
- **Screen matches the voice:** level complete now reads "You did it!" and "You earned the Fox sticker!" (it said "Level 9 complete!" and "You got the Fox sticker"), and the sorting question on screen is "Does it start with…" / "Does it have…" (it said "Which sound?"). A check now compares the two.
- **Your recordings for every word and line:** all 535 (300 sight words, about 110 picture words, 121 instructions, level names and sticker lines) are in the game, so the device voice is now used only for "Test voice" in Settings. Checked before importing: every clip matched a current slot, none missing.
  - The importer now keeps words and lines whole: the first run cut 88 clips (the pause after "Level 9." ended the clip, and quiet starts like the "sh" in "ship" were trimmed). Words and lines are now only trimmed of silence, since the recorder already removed key clicks.
  - Recordings load per level: letter sounds and instructions when sound first starts, then each level's words and lines as it starts (115 of 604 for level 1), instead of all 27 MB on the first tap.
  - Re-importing a full "Download all" no longer redoes takes already imported (`audio/sources.json` remembers each take); re-records still import.
- **Progress report (#19):** Settings → Progress report (behind the grown-up gate) shows one screen to screenshot: levels finished, words and sounds known, how often first tries are right, the last day played, the words and sounds that need practice (under half right recently, worst first), and each played level with how many of its items are known. One child per device for now (profiles are #28).
- **Grown-up gate (#18):** the Settings button now asks "Grown-ups only: What is 6 × 13?" with a big number pad. A wrong answer gives a new sum, so guessing doesn't pay; once answered, Settings opens straight away until the page is reloaded. The teacher report (#19) will sit behind it too.
- **Audio tool tests (#31):** 11 tests for the recording importer, run on every pull request, using made-up recordings (tones, key clicks, hum), and a check of the recorder's own clean-up on the checks page. They cover what matters before importing hundreds of clips: clicks trimmed, pauses inside words and lines kept, volume evened, rumble filtered, unknown files skipped, batches adding up.
- The Safari-engine (WebKit) checks have passed on every run since 2026-10-03, so they're now required to merge, alongside the Chrome checks.
- **Letter mix-ups as wrong options (#17):** once both letters are taught, a letter's usual mix-up is always one of the wrong tiles: m/n (from level 6), b/d and short e/i (from level 12), p/q (letter names, level 19). Earlier levels count, so "b" in stage 3 is paired with the "d" taught in stage 2. In Blend it and Read it, words one mix-up apart (pin / pen) now count as closest, so they're offered together.
- **Recording words and lines:** the recorder (`tools/record.html`) now has every word and line the game says, 534 clips in 7 batches (one per stage, about 60–100 each), as well as the 69 letter sounds. A batch holds everything first needed in that stage. The game plays each recording as soon as it's imported and uses the device voice for the rest, so batches can be recorded in any order alongside other work.
  - Sentences no longer have words baked in: "That is a cat" is now "That one is … cat", "Here it is: said" is "Here it is. … said", so 37 instruction lines cover every round.
  - Each line's recording is named after its exact words, so if a line is reworded later the game uses the device voice for it (never an out-of-date recording) until it's re-recorded.
  - The importer keeps pauses inside words and lines, and the recorder also trims the stop-key click.
- From the first test with a child:
  - **Bonus rounds:** levels with fewer items than rounds (level 1 has 6 letters in 8 rounds) now play every item once first, then label the rest "⭐ Bonus round". Bonus rounds bring back what the child missed in this play, otherwise something still being learned, and never the item just played.
  - **Less repetition in sorting:** after the first two rounds, the question shortens to the word and the two sounds ("sock … s or m"). After round three, praise in sort and letter-sound levels is just "Yes!".
  - **More varied pictures in Blend it and Read it:** wrong pictures now come from every picture word, not only the few the child can already read, so early levels no longer show the same 4 pictures every round. They still share the first or last sound with the answer.
  - **Sight word levels renamed** "Word pop 1" to "Word pop 6" (the last stays "Word boss").
  - **Sight words said slowly and twice**, on their own ("Pop the word. are … are"), so they're easier to make out in the device voice. Recorded or generated audio for whole words (#27) is the real fix.
  - **Catherine (Australian English) is the default voice** where the device has it (Macs, iPads, iPhones), then other built-in voices. A voice chosen in Settings still wins.
- Second layout pass, following the approved designs: level complete (sticker as the hero, one clear next step, Stickers and Map secondary; stacked with full-width buttons on phones), sticker book (a grid per stage with a count, 6 across on tablets, 4 in tablet portrait, 3 on phones), grown-up settings (grouped into Sound and Play, Reset set apart at the bottom; a two-column card on tablets, full screen on phones), and About (a readable single column). Layout checks now cover these screens at all four sizes.
- `main` is protected: pull requests required, Checks must pass, no force-push or deletion (admins included).
- Checks also run in WebKit (Safari's engine) on every pull request, as an informational job for now; the unit-test run reports coverage of `engine.js` and `content.js`.
- New docs: `DECISIONS.md` (14 decisions, why, and when to revisit) and `ARCHITECTURE.md` (how a round works, state and storage). FUTURE.md gains "Build step and TypeScript".
- iPhone/iPad sound fix: the first letter sound in a level could be silent on Safari, because the recording started before sound had finished starting up. Before every recording the game now makes sure sound is running (waiting briefly if needed), and if it still isn't, the browser voice says that sound instead, so there's never silence. Sound also restarts after the voice speaks (iOS "interrupted") and when returning to the app, and more kinds of taps unlock it.
- Session stopping point: after about 15 minutes of play, the level complete screen says "Great work today! Time for a break." (on screen and spoken). Nothing is blocked. Grown-ups can choose 10, 15 or 20 minutes, or off, in Settings (backlog 13c, from the literature review).
- Coverage: each play picks never-seen words and sounds first, then ones still being learned (least recently practised first), then mastered ones, so playing a level a few times works through its whole list (for example, all 50 sight words in a 50-word level in 9 plays) instead of random picks.
- Cumulative review: from the second level of each kind onwards, 2 of every 8 rounds review items from earlier levels of the same kind (letter sounds, letter names, sight words, decodable words), choosing words the child is still learning first, then mastered ones not seen for longest. Sort and rhyme levels don't review.
- Guessing no longer wins a round: after two misses (one in a sort, which has only two bins), the game shows the answer with a glowing outline, says it ("Here it is: said. Tap it."), and the child taps it. That round counts as not right first time.
- "Practise again": if fewer than half the first taps in a level were right, the level complete screen offers Practise again first (Next level is still there, and the sticker is still given).
- Praise says what was right ("Yes! That says sh.", "Yes! said.", "cat!") instead of generic "Great job!", and announces newly mastered items ("You know that one now!").
- Mastery tracking: every word and sound records its first-try answers (right or not, and the day). Mastered = right first time in 3 of the last 4 attempts, across at least 2 days (`MASTERY_RULE` in engine.js, from the literature review). Only the first tap of a round counts; guesses after a miss don't. The level complete screen says how many of the level's words or sounds the child now knows. Saved on the device; Reset progress clears it; test mode never saves it.
- Literature review, first pass (LEARNING_DESIGN.md): evidence on educational apps and digital phonics (modest gains on taught skills; one large trial found no benefit over good small-group support), spacing, mastery criteria, session length, feedback, rewards, and app design for young children, with what each means for Word Path. Keeps the mastery placeholder; adds research items R8 (evaluation plan) and R9 (reward design) and backlog items 13b, 13c and 22b.
- Play-through checklist page (`tools/checklist.html`): 13 sections and about 80 items covering sound, every kind of level, progress, layout, pictures and playing with a child. Mark ✓/✗, add notes, saved per device; **Copy my notes** makes a summary to share. Level numbers come from the content, so the list stays accurate.
- Rumble filter on recordings: removes sound below 80 Hz from every clip, and below 300 Hz (steeper) from voiceless sounds (s, f, sh, th, h, p, t, k, ch, x). Low rumble in s dropped from 12% of the clip's energy to under 1%, in f from 18% to 2%. All 69 clips re-imported with it.
- Game rules moved into `engine.js` (rounds, wrong options, unlocking, speech, saved progress) as plain functions; `app.js` now only draws the screens and plays audio.
- 27 unit tests for the rules and the content check (`tests/unit/`), run in Node on every pull request and shown on the checks page. Several deliberately break a copy of the content to prove the content check catches each kind of mistake.
- Saved progress is now the list of finished level ids, not positions, so adding or reordering levels keeps a child's progress. Existing saves migrate automatically. The content check rejects duplicate ids.
- Layout for every device, following the approved designs ("Word Path layouts" canvas): four layouts chosen from the screen size: wide (tablet landscape, desktop, Chromebook), tablet portrait, phone portrait and phone landscape.
  - Map: the path runs across in landscape and down in portrait; on phones "Next up" moves to a bar at the bottom and the header shrinks.
  - Play screens: top bar (back, level, progress), answers sized to the screen, and Hear again always in the same place (bottom-left; a full-width bar on phones).
  - Pictures stack on phones; sort levels put the picture on top with the two bins below; bubbles size themselves to the screen.
- Browsers always get the newest files after a publish (file versions are stamped at publish time).
- `tools/serve.py`: local server that disables caching, so reloads always show the latest edits.
- New checks: at four screen sizes, the map and every kind of level fit without scrolling, stops stay inside the map, Hear again stays on screen and never covers an answer, buttons are at least 40px and answers at least 64px.
- Sort levels: the picture on each sound's bin (sun for s, pig for p…) also appeared as a picture to sort, so it showed up twice. Removed from the sorting pile in every sort level, with a content check to stop it recurring (found in testing).
- About screen: "Castles, Rastle & Nation" showed as "&amp;amp;"; fixed, with a check that no HTML codes show as text.
- Backlog: research questions R1–R7 (including a literature review); picture decisions moved to testing.
- Checks run automatically on every pull request and push (GitHub Actions, headless Chrome); the site only publishes from `main` when every check passes. Replaces the publish-only workflow.
- Voice: prefers voices built into the device over online ones (which can clip short words), and says sight words in the same sentence as the prompt ("Pop the word: said.") instead of on their own. A voice chosen in settings still wins.
- About and credits screen (from Grown-up settings): what the game covers, the research behind it, a no-affiliation note, asset licences, and a privacy note.
- `LEARNING_DESIGN.md`: the research basis (12 principles with sources), proposed K / grade 1 / grade 2 bands, content rules and open research questions.
- Picture review page at `tools/pictures.html`: every picture with its word and levels, flagging ones a child might name differently.
- Read it: "Sound it out" now says each sound slowly without saying the whole word, so the child does the blending.
- Blend it and Read it: wrong pictures now sound like the answer (cat → cap, can, hat), chosen from every word the child can decode by that stage, so the first sound alone isn't enough. New checks enforce it.

## v3.0 — 2026-10-02
- Full teaching order: 38 levels in 7 stages (s a t p i n → m d g o c k ck → e u r h b f l → j v w x y z qu → sh ch th ng → magic e → vowel teams). Every stage has letter sounds, sorting, blending, and sight words; stages 1–4 add letter names; reading and rhyming levels are mixed in.
- All content in `content.js`, with a coverage check: every letter taught and named, every word has a picture, and blending/reading words only use sounds already taught.
- Pictures are now Noto Emoji (136 pictures, Apache 2.0), covering words the old icons couldn't.
- One map per stage, with arrows between stages. The sticker book has 38 stickers, grouped by stage.
- New sound sorts ask "Does it have…?" (short vs long a; ee vs oa) as well as "Does it start with…?".
- Sight words now cover Fry 1–300, and the missing word "its" is back in the first hundred (it was missing in v1 and v2 too).
- Progress starts fresh (new levels); the previous 10-level lab version is in the archive as v2.4.
- Checks: 55 automatic checks, including the content check, every picture, every stage map and all 38 levels.

## v2.4 — 2026-10-02
- Publishing now runs through a GitHub Actions workflow, so every push reaches the site (the built-in publishing skipped some pushes).
- All 69 recordings added: every speech sound in levels 1–10 now plays from a real recording instead of the browser voice.
- Import cleans each clip: removes key clicks, quiet lead-ins and long silent tails, and evens out the volume.
- Recorder fix: ignores the first quarter-second of each take, so the click of the key or button that starts recording isn't kept.

## v2.3 — 2026-10-02
- Recorder at `tools/record.html` for all 69 clips (43 speech sounds + 26 letter names): record, listen back, redo, with automatic trimming, even volume and notes when a take looks too short, long or loud. Keeps takes in the browser between sessions; downloads them as one zip.
- The game plays recorded sounds when they exist and falls back to the browser voice otherwise. Works on iPad/iPhone Safari (audio unlocks on the first tap).
- Test-mode captions mark each sound 🎙 recording or 🤖 browser voice. New checks cover the recording list and the recorder page.
- `RECORDING.md` step-by-step guide; `tools/import_audio.py` to bring recordings in.

## v2.2 — 2026-10-02
- Test mode: add `?test` to the address to open every level without saving anything, with a test panel (jump to any level or screen, answer right/wrong, set stickers earned, see captions of what's spoken). Address options: `level`, `screen`, `done`, `rounds`, `think`, `mute`.
- Automatic checks at `tests/`: play every level and open every screen in about 30 seconds, including a check that every icon exists.
- `TESTING.md`: how to use both, plus a hands-on checklist for voice, screens, layout and trying it with a child.
- Rhyme time (level 6): each picture now shows its word underneath.
- Sort levels (3 and 7): the question no longer ends with a separately spoken "?", which some voices read as "question mark".

## v2.1 — 2026-10-02
- Playable archive of every version at `versions/` (v1 and v2 are the exact class-repo uploads, with their own save slots so they can't touch the class link's progress).
- The game no longer needs outside servers: Preact/htm, the Lucide icon font and the Fredoka font are now in `vendor/`. It works on networks that block CDNs.
- Added this changelog.

## v2.0 — 2026-10-02
- Word Path v2 from Claude Design, rebuilt as plain files (`index.html`, `app.js`, `styles.css`) with no build step.
- 10 levels across 3 mini-games (pop, picture match, sort), map, sticker book, grown-up settings.
- Saves progress under its own `wordpath-lab.*` keys, separate from the class version.

## v2 — Oct 1, 2026 (class version)
- Playful redesign for young children: winding path map, bouncing bubbles, Fredoka font.
- Adds grown-up settings: voice, volume, talking speed, test voice, reset progress.
- This is what the class link https://divyasusarla.github.io/word-path/ runs (repo `divyasusarla/word-path`, kept unchanged).

## v1 — Oct 1, 2026
- First version, in the Modernist design system: square grid map in red and black.
- 10 levels across pop, picture-match and sort games, sticker book.
