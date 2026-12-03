// Number Path rules: the items each level practises, rounds and answer blocks, what's said, hints, unlocking and
// progress. Pure functions with no screen code, unit-tested in tests/unit/number.test.js. Rules shared with Word
// Path (mastery, which items a play practises, practice rounds, the grown-up gate) are in shared/learning.js.
// Pass an rng to anything random so tests are repeatable.
import { shuffle, pickTargets, isMastered, isLearned, practiceTargets, readyToMoveUp } from '../shared/learning.js?v=dev';
import { slug } from '../shared/audio.js?v=dev';
import { NUMBER_WORDS, THINGS, DOTS_ASK, MIX_ASK, STAGES, LEVELS } from './content.js?v=dev';

export { LEVELS, STAGES, THINGS };
export const range = (a, b) => Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => a + i);

// ---- Speech pieces ------------------------------------------------------------------------------------
// A number is its own recording (num-7), and so is a word (word-apples). Plain strings are lines, recorded under
// their exact text. Never put a number or word inside a line: use separate pieces (same rule as Word Path).
export const num = n => ({ t: NUMBER_WORDS[n] ?? String(n), rate: 0.9, clip: `num-${n}` });
// A number said as a question, voice going up ("…make seven?"): its own recording, as a sentence can't end on a
// number said flat
export const numAsk = n => ({ t: `${NUMBER_WORDS[n]}?`, rate: 0.9, clip: `num-${n}-ask` });
export const wordOf = w => ({ t: w, rate: 0.9, clip: `word-${slug(w)}` });
export const thingWord = (thing, n) => wordOf(n === 1 ? THINGS[thing].one : THINGS[thing].many);
const counting = (from, to, gap = 250) => range(from, to).flatMap(i => [{ ...num(i), cue: i }, gap]);

// ---- What a level practises --------------------------------------------------------------------------
// Item keys (for mastery and the report): count:6, find:7, compare:2-5, bond:7:4 (7 is 4 and 3), make10:6.
// The numerals version of a skill gets its own key (compare:2-5:n, bond:7:4:n): knowing it with pictures doesn't
// make it known with numerals, so the abstract step gets its own practice (concrete, pictorial, abstract).
export function levelItems(L) {
  const abs = L.show === 'numerals' ? ':n' : '';
  switch (L.type) {
    case 'count': case 'find': return range(L.from, L.to).map(n => ({ key: `${L.type}:${n}`, n }));
    case 'compare': {
      const out = [];
      for (const a of range(L.from, L.to)) for (const b of range(a + L.gap, Math.min(L.to, a + L.maxGap))) out.push({ key: `compare:${a}-${b}${abs}`, a, b });
      return out;
    }
    case 'bond': return L.wholes.flatMap(w => range(1, w - 1).map(p => ({ key: `bond:${w}:${p}${abs}`, whole: w, part: p })));
    case 'make10': return range(1, 9).map(s => ({ key: `make10:${s}`, shown: s }));
  }
  return [];
}
// How a key reads in the grown-ups' summary
export function itemText(key) {
  const [type, a, b] = key.split(':');
  if (type === 'count') return `Count ${a}`;
  if (type === 'find') return `Find ${a}`;
  if (type === 'compare') return `${a.replace('-', ' or ')}${b === 'n' ? ' (numerals)' : ''}`;
  if (type === 'bond') return `${a} is ${b} and ${a - b}${key.endsWith(':n') ? ' (numerals)' : ''}`;
  if (type === 'make10') return `${a} and ${10 - a} make 10`;
  return key;
}

// ---- Answer blocks -------------------------------------------------------------------------------------
// Look-alike numerals share a round only once the child knows both (decided 2026-11-29, same rule as m and n in
// Word Path). "Knows" means mastered in Find the number.
export const CONFUSABLE = [[6, 9]];
export function heldBack(a, b, mastery = {}) {
  const pair = CONFUSABLE.some(([x, y]) => (a === x && b === y) || (a === y && b === x));
  return pair && !(isLearned(mastery, `find:${a}`) && isLearned(mastery, `find:${b}`));
}
// The numbers the blocks can show for this item
export function blockRange(L, it) {
  if (L.type === 'bond') return it.form === 'whole' ? [2, Math.max(10, it.whole)] : [1, it.whole];
  if (L.type === 'make10') return [1, 9];
  return [L.lo ?? L.from, L.hi ?? L.to];
}
// The answer and some wrong numbers, smallest first (like a number path, so the eye isn't hunting). Early levels
// pick wrong numbers far from the answer (easy to tell apart); later ones pick close ones (PRINCIPLES.md 6).
export function numberChoices(L, it, answer, count, rng = Math.random, mastery = {}) {
  const [lo, hi] = blockRange(L, it), d = x => Math.abs(x - answer);
  const others = shuffle(range(lo, hi).filter(x => x !== answer), rng);
  const ordered = L.near ? [...others.filter(x => d(x) <= 3), ...others.filter(x => d(x) > 3)]
    : [...others.filter(x => d(x) >= 2), ...others.filter(x => d(x) < 2)];
  const picked = [answer];
  for (const x of ordered) {
    if (picked.length >= count) break;
    if (picked.some(y => heldBack(x, y, mastery))) continue;
    picked.push(x);
  }
  return picked.sort((a, b) => a - b);
}
// After a run of misses (shouldEase in shared/learning.js), a round has just two blocks: the answer and one far off
export function easeRound(r, rng = Math.random) {
  if (r.type === 'compare' || r.choices.length <= 2) return r;
  const others = r.choices.filter(x => x !== r.answer), far = others.filter(x => Math.abs(x - r.answer) >= 2);
  const pool = far.length ? far : others, other = pool[Math.floor(rng() * pool.length)];
  return { ...r, choices: [r.answer, other].sort((a, b) => a - b), eased: true };
}

// ---- Rounds -----------------------------------------------------------------------------------------
// Number bonds ask with the missing number in different places (decided 2026-12-03), so a child learns how the parts
// and the whole fit together, not where the answer usually is:
//   part   "Four and how many make seven?"   the second part is missing
//   first  "How many and four make seven?"   the first part is missing
//   whole  "Four and three make how many?"   the whole is missing
// r.part is always the part that's shown first in the sentence's known half; r.answer the missing number.
export const BOND_FORMS = ['part', 'first', 'whole'];
const thingsFor = L => L.show === 'things' || L.show === 'frame';
// The kinds of thing a round shows (none for dots and numerals)
export const kindsOf = r => r.mix ? r.mix.slice(0, 2) : r.thing ? [r.thing] : [];
// One round for one item. opts.thing, opts.ask and opts.flip fix the random parts (for tests and the script).
// opts.mix (Count to 10): two kinds of thing together, either true (picked at random) or [first, second, how many
// of the first]. The first kind fills the frame first, the second after it. opts.avoid: the kind (or kinds) the
// round before showed, so the picture changes.
export function makeRound(L, it, { rng = Math.random, mastery = {}, avoid = null, thing, ask, flip, mix = false, form = 'part' } = {}) {
  let t = null, mixed = null;
  const fresh = Object.keys(THINGS).filter(x => ![].concat(avoid ?? []).includes(x));
  if (thingsFor(L)) t = thing ?? fresh[Math.floor(rng() * fresh.length)];
  if (mix && L.type === 'count' && t && it.n >= 2) {
    if (Array.isArray(mix)) { mixed = mix; t = mix[0]; }
    else { const others = fresh.filter(x => x !== t); mixed = [t, others[Math.floor(rng() * others.length)], 1 + Math.floor(rng() * (it.n - 1))]; }
  }
  const r = { ...it, level: L.id, type: L.type, show: L.show, thing: t, ...(mixed && { mix: mixed }) };
  if (L.type === 'compare') {
    const q = ask ?? (rng() < 0.5 ? 'more' : 'less'), f = flip ?? rng() < 0.5;
    const left = f ? it.b : it.a, right = f ? it.a : it.b;
    const leftWins = q === 'more' ? left > right : left < right;
    return { ...r, ask: q, left, right, answer: leftWins ? 'left' : 'right', choices: ['left', 'right'] };
  }
  if (L.type === 'bond') {
    const answer = form === 'whole' ? it.whole : it.whole - it.part;
    return { ...r, form, answer, choices: numberChoices(L, { ...it, form }, answer, L.choices, rng, mastery) };
  }
  const answer = L.type === 'make10' ? 10 - it.shown : it.n;
  return { ...r, answer, choices: numberChoices(L, it, answer, L.choices, rng, mastery) };
}
// A play's rounds: items chosen by pickTargets (never seen, then still learning, then known), the picture changing
// from round to round. A short list gives fewer rounds; it never repeats an item to fill. In a level with mix,
// every other round shows two kinds of thing together.
export function buildRounds(L, count, rng = Math.random, mastery = {}) {
  const out = []; let avoid = null;
  for (const it of pickTargets(levelItems(L), x => x.key, count, mastery, rng)) {
    const r = makeRound(L, it, { rng, mastery, avoid, mix: !!L.mix && out.length % 2 === 1 }); out.push(r); avoid = kindsOf(r);
  }
  return out;
}
// Practice rounds (decided 2026-11-29): after the last round, each item missed on its first try comes back once,
// as a fresh round, never the same item twice in a row
export function practiceRounds(L, missedKeys, lastKey, rng = Math.random, mastery = {}, avoid = null) {
  const items = levelItems(L), out = [];
  for (const k of practiceTargets(missedKeys, lastKey)) {
    const it = items.find(i => i.key === k); if (!it) continue;
    const r = { ...makeRound(L, it, { rng, mastery, avoid, mix: !!L.mix && rng() < 0.5 }), practice: true }; out.push(r); avoid = kindsOf(r);
  }
  return out;
}
export const isRight = (r, choice) => choice === r.answer;

// ---- What the game says ------------------------------------------------------------------------------
export const levelIntro = L => [`${L.title}.`];
export const PRACTICE_LINE = 'Now let\'s practise the tricky ones.';
export const SOUND_TEST = [num(1), 200, num(2), 200, num(3)];

export function promptParts(L, r) {
  switch (r.type) {
    case 'count': return [r.mix ? MIX_ASK : r.thing ? THINGS[r.thing].ask : DOTS_ASK];
    case 'find': return ['Find', num(r.n)];
    case 'compare': return [L.show === 'numerals' ? (r.ask === 'more' ? 'Which number is more?' : 'Which number is less?')
      : (r.ask === 'more' ? 'Which has more?' : 'Which has less?')];
    case 'bond': return r.form === 'first' ? ['How many and', num(r.part), 'make', numAsk(r.whole)]
      : r.form === 'whole' ? [num(r.part), 'and', num(r.whole - r.part), 'make how many?']
      : [num(r.part), 'and how many make', numAsk(r.whole)];
    case 'make10': return ['How many more make ten?'];
  }
  return [];
}
// Say what was right, not just "yes" (PRINCIPLES.md, "How the games talk to children")
export function rightParts(L, r) {
  switch (r.type) {
    case 'count': {
      if (r.n > 10) return [num(10), 'and', num(r.n - 10), 'make', num(r.n)];
      // Two kinds: the parts and the whole ("four apples and three fish make seven")
      if (r.mix) { const [a, b, k] = r.mix; return [num(k), thingWord(a, k), 'and', num(r.n - k), thingWord(b, r.n - k), 'make', num(r.n)]; }
      return r.thing ? [num(r.n), thingWord(r.thing, r.n)] : [num(r.n)];
    }
    case 'find': return ['You found', num(r.n)];
    case 'compare': {
      const [win, lose] = r.answer === 'left' ? [r.left, r.right] : [r.right, r.left];
      return [num(win), r.ask === 'more' ? 'is more than' : 'is less than', num(lose)];
    }
    case 'bond': return r.form === 'first' ? [num(r.answer), 'and', num(r.part), 'make', num(r.whole)]
      : [num(r.part), 'and', num(r.whole - r.part), 'make', num(r.whole)];
    case 'make10': return [num(r.shown), 'and', num(r.answer), 'make ten.'];
  }
  return [];
}
// A little help first (PRINCIPLES.md 9): after the first miss one wrong block goes and the scene helps, then the
// question again. show tells the screen what to change; cue numbers light things up as they're counted.
//   count    the things are counted one by one, lighting up: the last number said is how many
//   find     a number path appears and is counted up to the number
//   compare  the two groups line up, one under the other, so the extra ones stand out (numerals: dots appear)
//   bond     the part still missing is counted in the whole (numerals: dots appear first); when the whole is
//            missing, both parts are counted together ('all')
//   make10   the empty spaces in the ten frame are counted
export function hintFor(L, r) {
  const again = [400, ...promptParts(L, r)];
  switch (r.type) {
    case 'count': return { show: 'count', parts: ['Let\'s count them.', 300, ...counting(1, r.n), ...again] };
    case 'find': { const from = r.n > 10 ? 10 : r.n === 0 ? 0 : 1; return { show: 'path', from, parts: ['Let\'s count up.', 300, ...counting(from, r.n, 200), ...again] }; }
    case 'compare': return L.show === 'numerals' ? { show: 'dots', parts: ['Let\'s look at how many.', ...again] } : { show: 'line', parts: ['Let\'s line them up.', ...again] };
    case 'bond': return r.form === 'whole' ? { show: 'all', parts: ['Let\'s count them.', 300, ...counting(1, r.whole), ...again] }
      : { show: 'rest', parts: ['Count the rest.', 300, ...counting(1, r.answer), ...again] };
    case 'make10': return { show: 'rest', parts: ['Count the empty spaces.', 300, ...counting(1, r.answer), ...again] };
  }
  return { show: null, parts: again };
}
// More if needed: after the second miss, the answer is shown and said
export const modelParts = (L, r) => ['Here it is.', 300, num(r.answer), 400, 'Tap it.'];

const FINISH_PRAISE = { count: 'You counted carefully.', find: 'You looked carefully.', compare: 'You looked carefully.',
  bond: 'You found the missing parts.', make10: 'You made ten.' };
export function finishParts(L, { rest = false, again = false } = {}) {
  return ['You did it!', 400, FINISH_PRAISE[L.type], ...(rest ? [500, 'Great work today! Time for a break.'] : again ? [500, 'Let\'s practise this one again.'] : [])];
}
// The path's "Hear it" button
export const pathParts = next => next < 0 ? ['You finished every level!'] : [...levelIntro(LEVELS[next]), 400, 'Press play.'];

// Every list of speech this level can say: for the recording script (script.js) and the checks
export function levelSpeech(L) {
  const out = [levelIntro(L), finishParts(L), finishParts(L, { rest: true }), finishParts(L, { again: true }), [PRACTICE_LINE]];
  for (const it of levelItems(L)) {
    for (const thing of thingsFor(L) ? Object.keys(THINGS) : [undefined]) for (const ask of L.type === 'compare' ? ['more', 'less'] : [undefined])
    for (const form of L.type === 'bond' ? BOND_FORMS : [undefined]) {
      const r = makeRound(L, it, { thing, ask, form, flip: false, rng: () => 0 });
      out.push(promptParts(L, r), rightParts(L, r), hintFor(L, r).parts);
      if (L.type !== 'compare') out.push(modelParts(L, r));   // two cards: after one miss only the answer is left
      if (L.type === 'count' && r.thing) out.push(range(1, r.n).map(num));   // tap to count
    }
    // Two kinds together: every pair, with one of the first kind (so "one apple" is in) and the rest of the second
    if (L.mix && it.n >= 2) for (const a of Object.keys(THINGS)) for (const b of Object.keys(THINGS)) if (a !== b)
      for (const k of [1, it.n - 1]) { const r = makeRound(L, it, { mix: [a, b, k], flip: false, rng: () => 0 }); out.push(promptParts(L, r), rightParts(L, r), hintFor(L, r).parts); }
  }
  return out;
}

// ---- The path ----------------------------------------------------------------------------------------
// done: the list of finished level ids. A level opens when the one before it is finished.
export const unlocked = (i, done, all = false) => all || i === 0 || done.includes(LEVELS[i].id) || done.includes(LEVELS[i - 1].id);
export const nextLevel = done => LEVELS.findIndex(L => !done.includes(L.id));

// ---- Progress (for the grown-ups' page) --------------------------------------------------------------
export function progressFor(done, mastery = {}, band = 'k') {
  const levels = LEVELS.filter(L => L.band === band);
  const keys = [...new Set(levels.flatMap(L => levelItems(L).map(i => i.key)))];
  const finished = levels.filter(L => done.includes(L.id)).length;
  const known = keys.filter(k => isMastered(mastery[k])).length, practised = keys.filter(k => (mastery[k] || []).length).length;
  const tricky = keys.filter(k => { const a = (mastery[k] || []).slice(-4); return a.length >= 2 && a.filter(x => !x.ok).length >= 2; });
  return { levelCount: levels.length, finished, itemCount: keys.length, known, practised, tricky,
    ready: readyToMoveUp(finished, levels.length, known, keys.length) };
}

// ---- The progress report (Grown-up settings → Progress report), the same as Word Path's ---------------------
// Only levels finished or practised are listed. "Needs practice": at least 2 recent first tries, under half right.
export const PRACTICE_RULE = { minTries: 2, below: 0.5, show: 12 };
export function progressReport(done, mastery = {}, rule = PRACTICE_RULE) {
  const lastOf = atts => atts.reduce((m, a) => a.day > m ? a.day : m, '');
  const levels = LEVELS.map(L => {
    const keys = levelItems(L).map(i => i.key), atts = keys.flatMap(k => mastery[k] || []);
    return { n: L.n, stage: L.stage, title: L.title, done: done.includes(L.id), known: keys.filter(k => isMastered(mastery[k])).length,
      total: keys.length, tries: atts.length, right: atts.filter(a => a.ok).length, last: lastOf(atts) };
  }).filter(l => l.done || l.tries);
  const keys = Object.keys(mastery).filter(k => (mastery[k] || []).length), all = keys.flatMap(k => mastery[k]);
  const practice = keys.filter(k => !isMastered(mastery[k])).map(k => {
    const recent = mastery[k].slice(-4);
    return { key: k, text: itemText(k), tries: recent.length, right: recent.filter(a => a.ok).length };
  }).filter(p => p.tries >= rule.minTries && p.right / p.tries < rule.below)
    .sort((a, b) => a.right / a.tries - b.right / b.tries || b.tries - a.tries || a.key.localeCompare(b.key));
  return {
    finished: LEVELS.filter(L => done.includes(L.id)).length, levelCount: LEVELS.length,
    known: keys.filter(k => isMastered(mastery[k])).length, practised: keys.length,
    tries: all.length, right: all.filter(a => a.ok).length, last: lastOf(all),
    levels, practice: practice.slice(0, rule.show), morePractice: Math.max(0, practice.length - rule.show)
  };
}
