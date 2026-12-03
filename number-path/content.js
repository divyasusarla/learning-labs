// Number Path content: number words, the things to count, and the levels. Rules live in engine.js.
// Kindergarten band only so far (decided 2026-11-29; NUMBER_GAME_RESEARCH.md, "Grade bands").

export const NUMBER_WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten',
  'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];

// Things to count: everyday, culturally neutral, easy to tell apart, one painted picture each (pictures.js).
// ask is a whole line, so each has its own recording ("How many apples?"), never a word dropped into a line.
export const THINGS = {
  apple:   { one: 'apple',   many: 'apples',   ask: 'How many apples?' },
  fish:    { one: 'fish',    many: 'fish',     ask: 'How many fish?' },
  leaf:    { one: 'leaf',    many: 'leaves',   ask: 'How many leaves?' },
  flower:  { one: 'flower',  many: 'flowers',  ask: 'How many flowers?' },
  ladybug: { one: 'ladybug', many: 'ladybugs', ask: 'How many ladybugs?' }
};
export const DOTS_ASK = 'How many dots?';
// Two kinds of thing in one group (Count to 10): the count is the same whatever is counted
export const MIX_ASK = 'How many altogether?';

export const STAGES = [
  { n: 1, title: 'Numbers to 5' },
  { n: 2, title: 'Numbers to 10' },
  { n: 3, title: 'Numbers to 20' }
];

// Each skill moves from pictures of things, to dots and ten frames, to numerals (concrete, pictorial, abstract),
// one step per stage. Fields:
//   type     count | find | compare | bond | make10
//   show     things (pictures to count) | frame (things in a ten frame) | frames (dots in two ten frames) | dots | numerals
//   from, to the numbers practised; lo, hi the numbers the answer blocks can show (default from, to)
//   choices  answer blocks per round; near: wrong answers close to the right one (later levels) or far from it
//   gap, maxGap (compare) the smallest and largest difference between the two groups: far apart first, closer later
//   wholes   (bond) the whole numbers whose parts are practised
//   mix      (count) every other round shows two kinds of thing together ("How many altogether?")
// Ids are s<stage>-<type> and unique: saved progress is the list of finished ids.
export const LEVELS = [
  { id: 's1-count',   band: 'k', stage: 1, type: 'count',   title: 'Count to 5',          show: 'things', from: 1, to: 5, choices: 3, near: false },
  { id: 's1-find',    band: 'k', stage: 1, type: 'find',    title: 'Find 1 to 5',         show: 'numerals', from: 1, to: 5, choices: 3, near: false },
  { id: 's1-compare', band: 'k', stage: 1, type: 'compare', title: 'More or less',        show: 'things', from: 1, to: 5, gap: 2, maxGap: 4 },
  { id: 's1-bond',    band: 'k', stage: 1, type: 'bond',    title: 'Parts of 5',          show: 'things', wholes: [3, 4, 5], choices: 3, near: false },

  { id: 's2-count',   band: 'k', stage: 2, type: 'count',   title: 'Count to 10',         show: 'frame', from: 3, to: 10, lo: 1, hi: 10, choices: 3, near: true, mix: true },
  { id: 's2-find',    band: 'k', stage: 2, type: 'find',    title: 'Find 0 to 10',        show: 'numerals', from: 0, to: 10, choices: 4, near: false },
  { id: 's2-compare', band: 'k', stage: 2, type: 'compare', title: 'More or less to 10',  show: 'dots', from: 1, to: 10, gap: 1, maxGap: 3 },
  { id: 's2-bond',    band: 'k', stage: 2, type: 'bond',    title: 'Parts of 10',         show: 'dots', wholes: [6, 7, 8, 9, 10], choices: 4, near: true },
  { id: 's2-make10',  band: 'k', stage: 2, type: 'make10',  title: 'Make 10',             show: 'dots', choices: 4, near: true },

  { id: 's3-count',   band: 'k', stage: 3, type: 'count',   title: 'Ten and more',        show: 'frames', from: 11, to: 20, lo: 10, hi: 20, choices: 4, near: true },
  { id: 's3-find',    band: 'k', stage: 3, type: 'find',    title: 'Find 11 to 20',       show: 'numerals', from: 11, to: 20, choices: 4, near: true },
  { id: 's3-compare', band: 'k', stage: 3, type: 'compare', title: 'Compare numbers',     show: 'numerals', from: 0, to: 10, gap: 1, maxGap: 3 },
  { id: 's3-bond',    band: 'k', stage: 3, type: 'bond',    title: 'Number bonds',        show: 'numerals', wholes: [3, 4, 5, 6, 7, 8, 9, 10], choices: 4, near: true }
].map((L, i) => ({ ...L, n: i + 1 }));
