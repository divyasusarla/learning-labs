# Decisions

Choices someone would otherwise have to reconstruct. Newest first. Word Path's own decisions stay in its repo until
it moves in.

## 2026-11-29: Learning Labs starts as its own repo, with Number Path first

- **One site for the family.** Home at the root, each game in its own folder (`number-path/`, later `word-path/`),
  shared parts in `shared/`. Word Path keeps running at divyasusarla.github.io/word-path-lab until it moves in;
  the home page links there for now.
- **Shared rules are copied from Word Path, not imported from it.** `shared/learning.js` and `shared/audio.js`
  started as copies of Word Path's engine and sound code (with its November testing fixes). When Word Path moves
  in, it switches to these and the copies go away.
- **Saved data uses `learning-labs.*` keys,** never Word Path's `wordpath-lab.*` or the class version's
  `wordpath.*`: all three sites share the divyasusarla.github.io origin.
- **Design sheet D ("Blocks and pictures")** is the visual base: wooden blocks for what a child taps, painted
  pictures for what they look at, Andika for what they read, Lexend for headings and grown-up text.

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
  never with a number inside: about 83 clips for the whole band.
