# Decisions

Choices someone would otherwise have to reconstruct. Newest first. Word Path's own decisions are in `word-path/DECISIONS.md`.

## 2026-11-29: One look for Learning Labs: Word Path's

- **Word Path's original look is the look for every game:** cream pages, Fredoka, round bubbles in five bright
  colours that fly in, bob and pop with sparkles, white cards with a sand edge, the winding map with a "Next up"
  card, a yellow Play button and a red Hear again. A restyle to the calmer "blocks and pictures" sheet was tried and
  dropped: it took the warmth out, and a child who tried both preferred the original (round bubbles over squares,
  and Fredoka's a, which is single-storey like the one children learn to write).
- **Each game keeps its own identity inside that look:** a signature colour (Word Path purple, Number Path sea
  blue), its own mark (a sparkle, "123"), and its own field colour (sky blue, soft green). Bubbles show letters or
  numerals.
- **Number Path uses Word Path's map** (one stage at a time, the winding path, numbered stops) and its play
  screen (bubbles in the play field, Hear again bottom left). `stagePos` and `stagePath` moved into
  `shared/learning.js` and the bubble colours into `shared/look.js`, so both games draw them the same way.
- **Colour sits on the bubble, not the letter:** colouring the letters themselves (design sheet A) was considered;
  with colours rotating, a colour would never belong to a letter, and fixed colours risk children reading the colour
  instead of the letter.
- **Scenes on the maps** (approved from mockups): Word Path clouds, hills and the stage's letters; Number Path a
  meadow with counting flowers and dice. `tidyScene` hides any piece that would touch a stop or its label, so the
  stops stay clear on every stage and screen size (a check covers all four sizes).
- **Word Path got a Learning Labs home button**, approved; on phones it takes the place of the sparkle logo.
- **Known gap:** capital I and small l look alike in Fredoka among letter names; Andika is kept in `vendor/fonts/`
  for a targeted fix.

## 2026-11-29: Word Path moves into Learning Labs

- **History kept.** Word Path's 132 commits were rewritten so every file sits under `word-path/` and merged in, so
  `git log word-path/engine.js` still shows where each line came from. Its old tags (v2.0 to v4.1) stay in the
  word-path-lab repo; new Word Path milestones are tagged `word-path-v4.2` and so on.
- **A pure move first.** Word Path keeps its own vendor files, fonts, look and settings for now. Switching it to
  `shared/` (sound, rules, design, the band picker) comes as separate changes, each one tested on its own.
- **Saved progress carries over by itself.** The old and new addresses are both on divyasusarla.github.io, and a
  browser keeps saved data per site (origin), not per folder. Word Path keeps its `wordpath-lab.*` keys, so a child
  who opens the new address finds their levels, stickers and mastery where they left them.
- **Old links forward.** The word-path-lab site is replaced by a small page that forwards every old address (the
  game, test links, the recorder, the checklist, past versions) to the same place under learning-labs/word-path/,
  keeping anything after `?` or `#`. It goes live only after the new address is published.
- **Local checks are silent.** Some checks play real audio on purpose. WebKit has no mute switch, so the runner
  sets the volume to zero in every page it opens; on 2026-11-29 a WebKit run on the Mac played Word Path's
  "Find the letter that says…" while Number Path was being tried.

## 2026-11-29: Learning Labs starts as its own repo, with Number Path first

- **One site for the family.** Home at the root, each game in its own folder (`number-path/`, later `word-path/`),
  shared parts in `shared/`. Word Path keeps running at divyasusarla.github.io/word-path-lab until it moves in;
  the home page links there for now.
- **Shared rules are copied from Word Path, not imported from it.** `shared/learning.js` and `shared/audio.js`
  started as copies of Word Path's engine and sound code (with its November testing fixes). When Word Path moves
  in, it switches to these and the copies go away.
- **Saved data uses `learning-labs.*` keys,** never Word Path's `wordpath-lab.*` or the class version's
  `wordpath.*`: all three sites share the divyasusarla.github.io origin.
- ~~Design sheet D ("Blocks and pictures") is the visual base~~: replaced the same day by Word Path's look (above).

## 2026-11-29: Number Path, Kindergarten band

- **Four game types** (decided with the bands): Count it, Find the number, More or fewer, Number bonds (with
  Make 10 as a ten-frame form of number bonds). Quick look (subitizing) and Where does it live? (number path) wait
  for the timing question in NUMBER_GAME_RESEARCH.md.
- **Concrete, pictorial, abstract across the stages.** Each skill starts with pictures of things, moves to dots and
  ten frames, then to numerals (`show` on each level). A screen can't be truly concrete; a later grown-up prompt
  can add the hands-on step.
- **The numerals version of a skill has its own mastery keys** (`bond:7:4:n`, `compare:2-5:n`). Knowing a fact
  with dots shouldn't mark it known with numerals, or pickTargets would skip the abstract step.
- **Answer blocks are in number order.** Like a number path: the eye doesn't hunt, and a wrong tap is near the
  right one, which the hint can build on.
- **Wrong answers far from the right one early, close later** (`near` per level), the same "easy first, support
  fades" rule as Word Path's options.
- **6 and 9 share a round only once both are known** in Find the number (the confusable-pairs rule, decision 7).
- **Tap to count.** In Count it, tapping a thing lights it and says the next number: one number for each thing,
  the core of counting (cardinality). It's always available, not just as a hint.
- **Hints are game-specific and visual** (see `hintFor`): count with lights, count up a number path, line the
  groups up, count the rest of the whole. More or fewer has two choices, so after one miss only the answer is left
  and there's no "here it is" step.
- **No stickers yet.** PRINCIPLES.md keeps rewards light; Number Path has none until testing says children miss
  them (Word Path's research item R9).
- **Numbers and words are their own recordings** (`num-7`, `word-apples`), lines are recorded by their exact text,
  never with a number inside: 81 clips for the whole band (89 after the 2026-12-03 wording).

## 2026-12-03: Number Path's grown-up screens are Word Path's

- **Same top bar, same places.** Home and the game's name on the left; Map, a count, Settings on the right.
  Word Path's count is its sticker book; Number Path has no stickers (2026-11-29), so its pill shows levels finished
  and isn't a button.
- **Settings live inside each game**, behind the same sum, in the same card (`shared/settings.css`, used by both
  games and the Grown-ups page). Number Path's settings are the shared Learning Labs ones (`learning-labs.settings.v1`),
  so changing them in Number Path or on the Grown-ups page is the same change. Word Path still keeps its own sound
  settings (`wordpath-lab.*`) until they move over (BACKLOG).
- **The progress report is Word Path's** (`progressReport` in `number-path/engine.js`, the same "needs practice"
  rule: at least 2 recent first tries, under half right).

## 2026-12-03: Number Path wording, before recording

- **"Less" throughout,** for pictures as well as numerals ("Which has less?", "two is less than five"), to keep it
  simple; the levels are "More or less", "More or less to 10" and "Compare numbers" (the numerals one, so two levels
  don't share a name).
- **Number bonds ask "Four and how many make seven?"** and answer "Four and three make seven." The question starts
  with the part shown and counts on to the whole, the way the hint helps ("Count the rest"), and the answer says
  what was made. A sentence can't end on a number said flat and still sound like a question, so the wholes 3 to 10
  have question recordings ("seven?", `num-7-ask`). Other wordings ("Seven is four and how many more?") can come
  with Grade 1, once these are known.
- **Make 10 ends "You made ten."** The other bond levels keep "You found the missing parts." (each covers several
  wholes, so there's no one number to name).
- **Things to count: the same five, mixed as the levels go on.** Stage 1 shows one kind at a time. Count to 10
  (stage 2) shows two kinds together in every other round ("How many altogether?" … "four apples and three fish
  make seven"): the count doesn't depend on what's counted, and the answer shows the two parts making the whole,
  ready for number bonds. Its mastery key is the same as counting one kind (`count:7`). Comparing stays one kind
  per group.

## 2026-12-03: The home page

- **The games come first.** Each game's card is a window onto its world: the same scene as its map (sky, clouds
  and letters for Word Path; the meadow, sun, flowers and dice for Number Path) with a row of its bubbles across the
  middle. The scenes have a `card` layout of their own (`shared/scenes.js`), and `tidyScene` hides any piece that
  would touch the bubbles, so small screens show fewer pieces.
- **Nothing moves on the home page.** The bubbles bob only inside the games, where they're the things to tap; here
  they're still. (The checks fail if anything on the home page animates.)
- **The flask is the Learning Labs mark** (from mockup B), in the top bar and as the tab icon of the home and
  Grown-ups pages. Each game keeps its own mark ("a", "123").
- **"How these games work"** under the games: spoken, small steps with help, no ads, characters, timers or streaks,
  a break after about 15 minutes, and nothing leaving the device. It's what a grown-up needs to know before handing
  over the device, so it's on the page rather than in an About. Mockup B's "How we make them" and promise pills
  weren't chosen.
- **No claims about testing with children.** The line under the card is "For children aged 5 to 8. Built from
  research." Our test groups are far too small to claim anything from, and a claim like that is the opposite of
  the calm, intentional space Learning Labs is meant to be. The same goes for any page or doc that speaks for the
  games.

## 2026-12-03: Waiting on the recordings

- **Bond levels keep "You found the missing parts."** at the end, until the line can be heard recorded.
- **No stickers in Number Path yet.** Word Path gives one per level; whether Number Path should is decided once the
  games have been played with the recordings.

## 2026-12-03: Number bonds ask three ways

- **The missing number moves.** Bonds ask for the second part ("Four and how many make seven?"), the first part
  ("How many and four make seven?") and the whole ("Four and three make how many?"). Always asking for the second
  part lets a child learn where the answer usually is rather than how the parts and the whole fit together. The
  rules and the wording are in `number-path/engine.js` (`BOND_FORMS`), so they're in this recording session; the
  bond picture for the other two forms comes next, with a sourced note in `NUMBER_GAME_RESEARCH.md`.
- **"Eleven?" to "twenty?" are recorded ahead,** for number bonds to 20 in Grade 1, so one session covers them
  (`AHEAD` in `number-path/script.js`).
