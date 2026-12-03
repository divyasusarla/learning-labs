# Changelog

## Unreleased

- **Word Path's practice rounds work like Number Path's.** Levels with fewer items than rounds used to fill the gap
  with "⭐ Bonus round" extras, even when nothing was missed. Now each item comes up once (levels 1, 2, 4, 24, 29 and
  35 are a little shorter), and after the last round, each item missed on its first try comes back once, labelled
  "Practice" and introduced by "Now let's practise the tricky ones." (Number Path's recording, reused). Nothing
  missed, no practice. Practice rounds don't count towards "Let's practise this one again."
- **The "Sound on?" check asks once a visit,** not every time a game page loads. Going home and back into a game, or
  the page reloading (iOS reloads pages after switching apps), brought it back each time. Now "I can hear it" is
  remembered until the browser tab is closed, and it counts for both games. Settings → Sound check still runs it.
- **Number Path notes from a play-through** are in the backlog: bonds keep one way of asking until after the
  prototype; Find 1 to 5 and Parts of 5 to look at; the > and < signs belong to Grade 1.

- **Word Path follows the band** a grown-up picks in Settings (the same choice as the Grown-ups page and Number
  Path). Kindergarten shows stages 1–4: the map, the sticker book and Next level stop there. Grade 1 opens on stage
  5, with stages 1–4 still there to replay. Grade 2 plays Grade 1 until it has levels. Once Kindergarten is finished
  and most of it is known, Settings suggests the next band. A child who had already finished Grade 1 levels is put in
  Grade 1 the first time, so nobody loses their place.
- **Word pop follows the bands too.** Kindergarten's Word pops use only the Kindergarten heart words (Fry's 50 most
  common and the standards' examples): 18, 12, 7 and 4 new words, and Word pop 3 and 4 also review all the ones
  before. The 99 harder words that were in Word pop 3 and 4 ("sentence", "follow", "around"…) move to Grade 1, whose
  Word pops now hold the rest of Fry's first 200. Fry's last 100 wait for Grade 2; they're recorded already.
  `tools/hearts.html` shows each level's new words and the ones waiting.
- **Band wording for Grade 2 and the Grown-ups page** (approved 2026-12-03): Word Path's Settings say "Word Path has
  Kindergarten and Grade 1 so far. Grade 2 levels are planned." when Grade 2 is picked, and the Grown-ups page's band
  note now speaks for both games.

- **Word Path: capital I has crossbars,** so it no longer looks like small l. It's drawn that way
  wherever a child sees it: the "Ii" tile in Letter names, the word "I" in Word pop, and the answer card. Fredoka
  is unchanged; a check fails if a capital I ever shows without its bars.

- **Word Path: example words say where the sound is, and the heart is explained** (wording approved 2026-12-03):
  - "ck, like at the end of duck" and "ai, like in the middle of rain"; sounds whose example starts with them keep
    "like in" ("s, like in sun"). The content check makes sure every example is one or the other.
  - Letter sounds and Letter names say the sound or name and its example after every right answer: "Yes! That says
    /s/, like in sun." (it used to become just "Yes!" after round 3).
  - The first heart-word level explains the heart: "The heart shows the tricky part. We learn that part by heart."
    The About page says what heart words are, for grown-ups.
  - Three new lines to record. Word Path's recorder now opens on a "Not recorded yet" batch with just those.
  - `LEARNING_DESIGN.md`: the reason the K band stops at stage 4 now rests on the standards and Ehri's phases alone.

- **Number Path's first 89 recordings are in** (2026-12-03): the numbers 0 to 20, the questions "three?" to
  "ten?", the words and the lines, each trimmed and evened out, with a small .m4a copy. The game plays them in place
  of the device voice. Twelve are still to record (the two new bond lines and "eleven?" to "twenty?", added after
  this batch was made): the recorder now opens on a **"Not recorded yet"** batch listing the clips the game
  doesn't have yet, so nothing gets missed.

- **Number Path's recording script is complete for now: 101 clips** (was 89). Number bonds can ask with the
  missing number in three places: "Four and how many make seven?", "How many and four make seven?" and "Four and
  three make how many?" (two new lines). "Eleven?" to "twenty?" are in the last batch, ready for bonds to 20 in
  Grade 1. The game still asks the first way until the bond picture can show the other two (next).

- **A new home page** (chosen from mockups, 2026-12-03). The games come first, each card a window onto its game's
  world: Word Path's sky with clouds and letters, Number Path's meadow with a sun, flowers and dice, each with a row
  of its bubbles. Nothing moves on the home page now; the bubbles bob only inside the games. The flask is the
  Learning Labs mark, in the top bar and as the tab icon. Under the games, "How these games work": everything is
  spoken, one small step at a time, no ads, characters, timers or streaks, and nothing leaves the device. Grown-ups
  is at the top right. The scenes have a layout for these cards (`shared/scenes.js`), and the checks make sure no
  scene piece touches the bubbles at any of the four screen sizes.
- **Word Path's bubbles no longer bump into each other on phones:** rows of bubbles are 40px apart (they were 24px,
  and each bubble bobs 10px each way). Same size bubbles, same bobbing. The layout checks measure it at all four sizes.

- **Number Path wording, ready to record** (decided 2026-12-03, `COPY.md`):
  - "Less" throughout ("Which has less?"); the numerals level is "Compare numbers".
  - Number bonds ask "Four and how many make seven?" and answer "Four and three make seven."; the wholes 3 to 10
    have question recordings ("seven?").
  - Make 10 ends "You made ten."
  - Count to 10 mixes two kinds of thing in every other round: "How many altogether?" … "four apples and three fish
    make seven".
  - The recorder now lists 89 clips. The nine library questions are marked "human review required".

- **Number Path's top bar, settings and About now match Word Path's.** The top bar has the same buttons in the same
  places: home and the name on the left; Map, levels finished (a star and "3/13", where Word Path shows its
  stickers) and Settings on the right. Settings opens Word Path's grown-ups sum and settings card inside the game
  (voice, volume, talking speed, test voice, band, break reminder, sound check, progress report, About and credits,
  reset), and there's a progress report and an About page like Word Path's. The Grown-ups page uses the same cards
  and controls. The cards' styles are now one shared file (`shared/settings.css`) that both games use, so they
  can't drift apart. New wording is listed in `COPY.md` for review.
- **Number Path's answer bubbles no longer bump into each other** when one row sits above another: rows are 40px
  apart (they were 18px, 10px on phones, and each bubble bobs 10px each way). The layout checks measure it.

- **Citation audit, part 2: Word Path's research** (`word-path/LEARNING_DESIGN.md`). 24 sources checked, 10 corrected or made more precise, 3 added. Corrected:
  - two mixed-up or misdescribed mastery studies (Wong & Fienup, 2022; Kim et al., 2023)
  - Meyer et al.'s findings
  - a moderator Xie et al. never tested
  - the GraphoGame trial's year and authors
  - an unsourced "15 minutes, 3 times a week" (removed)

  Also added the developers' later GraphoGame analysis for balance, and replaced an attribution to Ehri with Word Path's own heart-word figures. Three questions are left for a library copy (`CITATION_AUDIT.md`, part 2).

- **One look for Learning Labs: Word Path's.** Number Path now has Word Path's map (one stage at a time, the winding
  path), its round bubbles that bob and pop, the red Hear again and the "Next up" card, in its own colours (sea blue
  and soft green, a "123" mark). The home page and the grown-ups page are in the same look, each game's card in its
  colour. Fredoka throughout.
- **Scenes on the maps:** Word Path's sky has clouds, hills and a few of the stage's own letters; Number Path's
  meadow has a sun, flowers in groups of 2, 3 and 4 to count, and dice faces. They sit behind the path, and any
  piece that would touch a stop is hidden, so small screens show fewer.
- **Word Path has a home button** back to Learning Labs (on phones it takes the logo's place).

- **Word Path: look-alike letters and words (b / d, map / nap) share a round only once the child knows both.**
- **Citation audit** of `PRINCIPLES.md` and `NUMBER_GAME_RESEARCH.md` (`CITATION_AUDIT.md`): 34 sources checked
  against publisher records, abstracts and open full texts. 17 corrected or made more precise, including one
  review we'd described backwards (Bouck et al.) and a finding that wasn't in its paper (Outhwaite et al.); DOIs
  throughout; six questions left for someone with library access.

- **Word Path moved in** (`word-path/`), with its whole history. Same game, same recordings, same saved progress:
  both addresses are on divyasusarla.github.io, so children's levels, stickers and mastery carry over. The home
  page opens it from here. Word Path's checks, unit tests and audio tool tests now run in Learning Labs' checks
  (Chrome and the Safari engine).
- **A recorder for Number Path:** `tools/record.html?game=number-path` lists its 81 clips (numbers 0 to 20, 9 words,
  about 50 lines) in a batch per stage, with how to say each one, and downloads them as one zip.
  `number-path/tools/import_audio.py` brings the zip in, using Word Path's importer and clean-up. See
  `number-path/RECORDING.md`.
- **Checks are silent on a computer:** the runner turns the volume to zero, so a local run never plays sound
  while someone is testing.

## Unreleased: Learning Labs 0.1 (2026-11-29)

First version of the Learning Labs site, with Number Path's Kindergarten band.

- **Learning Labs home** in the chosen "Blocks and pictures" design: Word Path (still at its own address) and
  Number Path, and a Grown-ups link.
- **Number Path, Kindergarten band:** 13 levels in three stages (numbers to 5, to 10, to 20). Four game types:
  Count it (with tap to count), Find the number, More or fewer, and Number bonds (with Make 10). Each skill moves
  from pictures of things, to dots and ten frames, to numerals.
- **Help that grows:** after a miss, one wrong block goes and the scene helps (things light up as they're counted,
  a number path counts up, groups line up, the missing part is counted inside the whole); after a second miss the
  answer is shown and said. Three misses in a row bring two blocks until one is right first time.
- **Practice rounds:** items missed on the first try come back once each at the end of a level.
- **Mastery** on first tries over more than one day, saved on the device only.
- **Grown-ups page** behind a sum: band (Kindergarten, Grade 1, Grade 2), voice speed, session length, and Number
  Path's progress (levels finished, items known, tricky items), with a way to start again.
- **Sound:** recordings when there are some, the device voice otherwise, one line at a time, with Word Path's iOS
  fixes. A sound check before the first level of a visit.
- **Shared foundation** for every game: `shared/learning.js`, `shared/audio.js`, `shared/store.js`, the painted
  pictures, icons and design tokens.
- **Checks:** unit tests and browser checks (every level, the help ladder, practice rounds, saving, four screen
  sizes) in Chrome and the Safari engine on every pull request.
- Docs: PRINCIPLES.md, NUMBER_GAME_RESEARCH.md (moved from word-path-lab), DECISIONS.md, COPY.md (for review),
  TESTING.md, BACKLOG.md.
