// Unit tests for Number Path's rules (number-path/engine.js), its content and its recording script.
import { LEVELS, STAGES, THINGS, range, levelItems, itemText, CONFUSABLE, heldBack, blockRange, numberChoices, easeRound, makeRound,
  buildRounds, practiceRounds, kindsOf, isRight, levelIntro, promptParts, rightParts, hintFor, modelParts, finishParts, pathParts, levelSpeech,
  unlocked, nextLevel, progressFor, progressReport, PRACTICE_RULE, num, SOUND_TEST, BOND_FORMS } from '../../number-path/engine.js?v=dev';
import { NUMBER_WORDS } from '../../number-path/content.js?v=dev';
import { SCRIPT, SCRIPT_IDS, AHEAD } from '../../number-path/script.js?v=dev';
import { seeded, recordAttempt } from '../../shared/learning.js?v=dev';
import { piece } from '../../shared/audio.js?v=dev';
import { ok, eq } from './learning.test.js';

const level = id => LEVELS.find(L => L.id === id);
const said = parts => parts.filter(p => typeof p !== 'number').map(p => piece(p).t).join(' ');
const known = (st, key) => ['2026-11-01', '2026-11-01', '2026-11-02'].reduce((s, d) => recordAttempt(s, key, true, d), st);
const cues = parts => parts.filter(p => p && p.cue !== undefined).map(p => p.cue);

export const tests = [
  // ---- content
  ['levels: ids are s<stage>-<type> and unique, numbered in order, every one in a stage and the K band', () => {
    eq(new Set(LEVELS.map(L => L.id)).size, LEVELS.length, 'unique ids');
    LEVELS.forEach((L, i) => {
      eq(L.id, `s${L.stage}-${L.type}`, 'id'); eq(L.n, i + 1, 'number');
      ok(STAGES.some(s => s.n === L.stage), `${L.id} stage`); eq(L.band, 'k', `${L.id} band`);
    });
  }],
  ['each skill moves from things, to dots and frames, to numerals (concrete, pictorial, abstract)', () => {
    const order = { things: 0, frame: 1, dots: 1, frames: 1, numerals: 2 };
    for (const type of ['count', 'compare', 'bond']) {
      const steps = LEVELS.filter(L => L.type === type).map(L => order[L.show]);
      eq(steps, steps.slice().sort(), `${type} never steps back`);
      ok(steps[steps.length - 1] > steps[0], `${type} moves on`);
    }
  }],
  ['number words go from zero to twenty; every thing has a word for one, for many and a question', () => {
    eq(NUMBER_WORDS.length, 21, 'words'); eq(NUMBER_WORDS[13], 'thirteen', 'thirteen');
    for (const [k, t] of Object.entries(THINGS)) ok(t.one && t.many && t.ask.endsWith('?'), k);
  }],

  // ---- items
  ['items: counting and finding cover the level\'s numbers', () => {
    eq(levelItems(level('s1-count')).map(i => i.n), [1, 2, 3, 4, 5], 'count to 5');
    eq(levelItems(level('s2-find')).map(i => i.n), range(0, 10), 'find 0 to 10');
    eq(levelItems(level('s3-count')).map(i => i.key)[0], 'count:11', 'key');
  }],
  ['items: More or fewer pairs are between gap and maxGap apart', () => {
    for (const L of LEVELS.filter(x => x.type === 'compare')) for (const it of levelItems(L)) {
      const d = it.b - it.a;
      ok(d >= L.gap && d <= L.maxGap && it.a >= L.from && it.b <= L.to, `${L.id} ${it.a}-${it.b}`);
    }
    eq(levelItems(level('s1-compare')).map(i => `${i.a}-${i.b}`), ['1-3', '1-4', '1-5', '2-4', '2-5', '3-5'], 'far apart at first');
  }],
  ['items: number bonds use every part of each whole; Make 10 every shown amount', () => {
    eq(levelItems(level('s1-bond')).length, 2 + 3 + 4, 'parts of 3, 4 and 5');
    ok(levelItems(level('s1-bond')).every(i => i.part >= 1 && i.part < i.whole), 'no empty parts');
    eq(levelItems(level('s2-make10')).map(i => i.shown), range(1, 9), 'make 10');
  }],
  ['the numerals version of a skill has its own keys, so pictures don\'t make it look known', () => {
    ok(levelItems(level('s3-bond')).every(i => i.key.endsWith(':n')), 'numeral bonds');
    ok(levelItems(level('s3-compare')).every(i => i.key.endsWith(':n')), 'numeral compare');
    ok(!levelItems(level('s2-bond')).some(i => i.key.endsWith(':n')), 'dot bonds');
    for (const L of LEVELS) { const keys = levelItems(L).map(i => i.key); eq(new Set(keys).size, keys.length, `${L.id} keys unique`); }
  }],
  ['item keys read clearly for grown-ups', () => {
    eq(itemText('bond:7:4'), '7 is 4 and 3', 'bond'); eq(itemText('make10:6'), '6 and 4 make 10', 'make 10');
    eq(itemText('compare:2-5'), '2 or 5', 'compare'); eq(itemText('find:7'), 'Find 7', 'find');
  }],

  // ---- rounds and blocks
  ['every round: the answer is a block, blocks are smallest first, in range, the right number of them', () => {
    const rng = seeded(11);
    for (const L of LEVELS) for (let k = 0; k < 15; k++) for (const r of buildRounds(L, 8, rng)) {
      ok(r.choices.includes(r.answer), `${L.id}: answer in the blocks`);
      if (r.type === 'compare') continue;
      eq(r.choices, r.choices.slice().sort((a, b) => a - b), `${L.id} smallest first`);
      const [lo, hi] = blockRange(L, r);
      ok(r.choices.every(c => c >= lo && c <= hi), `${L.id} blocks in ${lo}–${hi}: ${r.choices}`);
      eq(r.choices.length, Math.min(L.choices, hi - lo + 1), `${L.id} block count`);
    }
  }],
  ['a play never repeats an item, and has at most 8 rounds', () => {
    for (const L of LEVELS) {
      const rs = buildRounds(L, 8, seeded(5));
      ok(rs.length <= 8 && rs.length === Math.min(8, levelItems(L).length), `${L.id} rounds`);
      eq(new Set(rs.map(r => r.key)).size, rs.length, `${L.id} no repeats`);
    }
  }],
  ['the picture changes from one round to the next (with two kinds, neither comes straight back)', () => {
    for (const L of LEVELS.filter(x => x.show === 'things' || x.show === 'frame')) for (let k = 1; k <= 20; k++) {
      const rs = buildRounds(L, 8, seeded(k));
      for (let i = 1; i < rs.length; i++) ok(!kindsOf(rs[i]).some(t => kindsOf(rs[i - 1]).includes(t)), `${L.id} round ${i + 1}: ${kindsOf(rs[i - 1])} then ${kindsOf(rs[i])}`);
    }
  }],
  ['early levels choose wrong numbers far from the answer; later ones close to it', () => {
    const early = level('s1-count'), late = level('s2-count');
    eq(makeRound(early, { key: 'count:3', n: 3 }, { rng: seeded(1) }).choices, [1, 3, 5], 'count 3 to 5');
    const rng = seeded(8);
    for (let k = 0; k < 40; k++) {
      const r = makeRound(late, { key: 'count:7', n: 7 }, { rng });
      ok(r.choices.every(c => Math.abs(c - 7) <= 3), `close to 7: ${r.choices}`);
    }
  }],
  ['6 and 9 share a round only once both are known in Find the number (the exact case)', () => {
    const L = level('s2-find'), rng = seeded(21);
    for (let k = 0; k < 300; k++) {
      const r = makeRound(L, { key: 'find:6', n: 6 }, { rng });
      ok(!r.choices.includes(9), `6 with 9 before both are known: ${r.choices}`);
      const s = makeRound(L, { key: 'find:3', n: 3 }, { rng });
      ok(!(s.choices.includes(6) && s.choices.includes(9)), `6 and 9 as wrong answers together: ${s.choices}`);
    }
    const both = known(known({}, 'find:6'), 'find:9');
    ok(!heldBack(6, 9, both) && heldBack(6, 9, known({}, 'find:6')), 'held back until both are known');
    let together = false;
    for (let k = 0; k < 300 && !together; k++) together = makeRound(L, { key: 'find:6', n: 6 }, { rng, mastery: both }).choices.includes(9);
    ok(together, 'once both are known they can meet');
    eq(CONFUSABLE, [[6, 9]], 'look-alike pairs');
  }],
  ['More or less: the answer is the side with more (or less)', () => {
    const L = level('s1-compare'), it = { key: 'compare:2-5', a: 2, b: 5 };
    eq(makeRound(L, it, { ask: 'more', flip: false }).answer, 'right', 'more, 5 on the right');
    eq(makeRound(L, it, { ask: 'more', flip: true }).answer, 'left', 'more, 5 on the left');
    eq(makeRound(L, it, { ask: 'less', flip: false }).answer, 'left', 'less, 2 on the left');
    ok(isRight(makeRound(L, it, { ask: 'less', flip: true }), 'right'), 'less, 2 on the right');
    const asks = new Set(range(0, 40).map(k => makeRound(L, it, { rng: seeded(k) }).ask));
    eq([...asks].sort(), ['less', 'more'], '"less" throughout, never "fewer" (decided 2026-12-03)');
  }],
  ['bond and Make 10 answers are the missing part', () => {
    eq(makeRound(level('s2-bond'), { key: 'bond:7:4', whole: 7, part: 4 }, { rng: seeded(2) }).answer, 3, 'bond');
    eq(makeRound(level('s2-make10'), { key: 'make10:6', shown: 6 }, { rng: seeded(2) }).answer, 4, 'make 10');
  }],
  ['number bonds ask with the missing number in three places: second part, first part, the whole (decided 2026-12-03)', () => {
    const L = level('s2-bond'), it = { key: 'bond:7:4', whole: 7, part: 4 };
    const [part, first, whole] = BOND_FORMS.map(form => makeRound(L, it, { rng: seeded(3), form }));
    eq(makeRound(L, it, { rng: seeded(3) }).form, 'part', 'the second part is missing unless asked otherwise');
    eq(said(promptParts(L, part)), 'four and how many make seven?', 'second part missing');
    eq(said(promptParts(L, first)), 'How many and four make seven?', 'first part missing');
    eq(said(promptParts(L, whole)), 'four and three make how many?', 'the whole missing');
    eq([part.answer, first.answer, whole.answer], [3, 3, 7], 'answers');
    eq(promptParts(L, first).at(-1).clip, 'num-7-ask', 'first part missing: still ends on "seven?"');
    eq(said(rightParts(L, first)), 'three and four make seven', 'first part missing: the answer comes first');
    eq(said(rightParts(L, whole)), 'four and three make seven', 'the whole missing: what was made');
    for (const r of [part, first, whole]) ok(r.choices.includes(r.answer) && new Set(r.choices).size === L.choices, `${r.form}: ${L.choices} different blocks with the answer`);
    for (let k = 1; k < 30; k++) { const r = makeRound(L, it, { rng: seeded(k), form: 'whole' }); ok(r.choices.every(x => x >= 2 && x <= 10), `the whole's blocks are 2 to 10 (${r.choices})`); }
    const h = hintFor(L, whole); eq(h.show, 'all', 'the whole missing: both parts are counted together'); eq(cues(h.parts), [1, 2, 3, 4, 5, 6, 7], 'counted to seven');
    eq(hintFor(L, first).show, 'rest', 'first part missing: the rest is counted');
  }],
  ['Count to 10 mixes two kinds of thing in every other round; the count is the same whatever is counted', () => {
    const L = level('s2-count');
    ok(L.mix && !LEVELS.filter(x => x.id !== 's2-count').some(x => x.mix), 'only Count to 10 mixes, after one kind at a time in stage 1');
    for (let k = 1; k <= 30; k++) {
      const rs = buildRounds(L, 8, seeded(k));
      rs.forEach((r, i) => {
        ok(!!r.mix === (i % 2 === 1), `round ${i + 1}: ${r.mix ? 'mixed' : 'one kind'}`);
        if (r.mix) { const [a, b, n] = r.mix; ok(a !== b && THINGS[a] && THINGS[b], 'two different kinds'); ok(n >= 1 && n < r.n, `split ${n} of ${r.n}`); ok(r.answer === r.n, 'counts them all'); }
      });
    }
    const r = makeRound(L, { key: 'count:7', n: 7 }, { mix: ['apple', 'fish', 4], rng: seeded(1) });
    eq(said(promptParts(L, r)), 'How many altogether?', 'question');
    eq(said(rightParts(L, r)), 'four apples and three fish make seven', 'the parts and the whole');
    eq(said(rightParts(L, makeRound(L, { key: 'count:3', n: 3 }, { mix: ['leaf', 'ladybug', 1], rng: seeded(1) }))), 'one leaf and two ladybugs make three', 'one leaf');
    eq(r.key, 'count:7', 'the same item as counting one kind (mastery is about the number)');
  }],
  ['easing leaves two blocks: the answer and one far from it', () => {
    const r = makeRound(level('s2-count'), { key: 'count:7', n: 7 }, { rng: seeded(4) });
    const e = easeRound(r, seeded(4));
    eq(e.choices.length, 2, 'two blocks'); ok(e.choices.includes(7), 'answer kept'); ok(e.eased, 'marked');
    const c = makeRound(level('s1-compare'), { key: 'compare:1-3', a: 1, b: 3 }, { rng: seeded(4) });
    eq(easeRound(c), c, 'More or less already has two');
  }],
  ['practice rounds: each missed item once, as a fresh round marked practice', () => {
    const L = level('s2-find');
    const rs = practiceRounds(L, ['find:7', 'find:3', 'find:7'], 'find:7', seeded(6));
    eq(rs.map(r => r.key), ['find:3', 'find:7'], 'once each, not straight after itself');
    ok(rs.every(r => r.practice && r.choices.includes(r.answer)), 'practice rounds');
    eq(practiceRounds(L, [], 'find:7'), [], 'nothing missed');
  }],

  // ---- what's said
  ['questions and answers say what was right', () => {
    const r = (id, it, o = {}) => makeRound(level(id), it, { rng: seeded(1), ...o });
    eq(said(promptParts(level('s1-count'), r('s1-count', { key: 'count:3', n: 3 }, { thing: 'apple' }))), 'How many apples?', 'count question');
    eq(said(rightParts(level('s1-count'), r('s1-count', { key: 'count:1', n: 1 }, { thing: 'leaf' }))), 'one leaf', 'one leaf');
    eq(said(rightParts(level('s1-count'), r('s1-count', { key: 'count:3', n: 3 }, { thing: 'leaf' }))), 'three leaves', 'three leaves');
    eq(said(rightParts(level('s3-count'), r('s3-count', { key: 'count:14', n: 14 }))), 'ten and four make fourteen', 'teens');
    const bq = promptParts(level('s2-bond'), r('s2-bond', { key: 'bond:7:4', whole: 7, part: 4 }));
    eq(said(bq), 'four and how many make seven?', 'bond question (decided 2026-12-03)');
    eq(bq[bq.length - 1].clip, 'num-7-ask', 'the question ends on "seven?", recorded as a question');
    eq(said(rightParts(level('s2-bond'), r('s2-bond', { key: 'bond:7:4', whole: 7, part: 4 }))), 'four and three make seven', 'bond answer: what was made');
    eq(said(rightParts(level('s2-make10'), r('s2-make10', { key: 'make10:6', shown: 6 }))), 'six and four make ten.', 'make 10');
    eq(said(promptParts(level('s1-compare'), r('s1-compare', { key: 'compare:2-5', a: 2, b: 5 }, { ask: 'less' }))), 'Which has less?', 'pictures: less');
    eq(said(rightParts(level('s1-compare'), r('s1-compare', { key: 'compare:2-5', a: 2, b: 5 }, { ask: 'less' }))), 'two is less than five', 'pictures: less');
    eq(said(rightParts(level('s3-compare'), r('s3-compare', { key: 'compare:2-5:n', a: 2, b: 5 }, { ask: 'less' }))), 'two is less than five', 'numerals: less');
    eq(said(promptParts(level('s2-find'), r('s2-find', { key: 'find:7', n: 7 }))), 'Find seven', 'find');
  }],
  ['hints: counting lights things up in order and ends with the question again', () => {
    const L = level('s1-count'), r = makeRound(L, { key: 'count:4', n: 4 }, { thing: 'fish', rng: seeded(1) }), h = hintFor(L, r);
    eq(h.show, 'count', 'show'); eq(cues(h.parts), [1, 2, 3, 4], 'counted in order');
    eq(piece(h.parts[h.parts.length - 1]).t, 'How many fish?', 'asks again');
    const f = hintFor(level('s3-find'), makeRound(level('s3-find'), { key: 'find:14', n: 14 }, { rng: seeded(1) }));
    eq(f.show, 'path', 'number path'); eq(f.from, 10, 'teens count up from ten'); eq(cues(f.parts), [10, 11, 12, 13, 14], 'counted up');
    const b = hintFor(level('s2-bond'), makeRound(level('s2-bond'), { key: 'bond:7:4', whole: 7, part: 4 }, { rng: seeded(1) }));
    eq(b.show, 'rest', 'bond'); eq(cues(b.parts), [1, 2, 3], 'the rest counted');
    eq(hintFor(level('s1-compare'), makeRound(level('s1-compare'), { key: 'compare:1-3', a: 1, b: 3 }, { rng: seeded(1) })).show, 'line', 'line them up');
    eq(hintFor(level('s3-compare'), makeRound(level('s3-compare'), { key: 'compare:1-3:n', a: 1, b: 3 }, { rng: seeded(1) })).show, 'dots', 'numerals get dots');
  }],
  ['after two misses the answer is shown and said', () => {
    const L = level('s2-find'), r = makeRound(L, { key: 'find:8', n: 8 }, { rng: seeded(1) });
    eq(said(modelParts(L, r)), 'Here it is. eight Tap it.', 'model');
  }],
  ['finishing: praise the doing; a break or another go when it applies', () => {
    eq(said(finishParts(level('s1-count'))), 'You did it! You counted carefully.', 'count');
    eq(said(finishParts(level('s2-make10'))), 'You did it! You made ten.', 'make 10');
    ok(said(finishParts(level('s1-bond'), { rest: true })).endsWith('Time for a break.'), 'break');
    ok(said(finishParts(level('s1-bond'), { again: true })).endsWith('practise this one again.'), 'again');
    eq(said(pathParts(0)), 'Count to 5. Press play.', 'path'); eq(said(pathParts(-1)), 'You finished every level!', 'all done');
    eq(said(SOUND_TEST), 'one two three', 'sound test');
  }],
  ['nothing is ever said inside a line: numbers and words are their own pieces, so lines don\'t multiply', () => {
    for (const L of LEVELS) {
      const lines = new Set(levelSpeech(L).flat().filter(p => typeof p === 'string'));
      ok(lines.size <= 20, `${L.id}: ${lines.size} different lines (a number or word dropped into a line would make one per item)`);
      for (const t of lines) ok(t === levelIntro(L)[0] || !/\d/.test(t), `${L.id}: a numeral inside a line: "${t}"`);
    }
  }],

  // ---- recording script
  ['the script lists every clip the game can say, once, numbers 0 to 20 included', () => {
    for (const L of LEVELS) for (const parts of levelSpeech(L)) for (const p of parts) {
      if (typeof p === 'number') continue;
      const o = piece(p); ok(SCRIPT_IDS.has(o.clip), `${L.id}: "${o.t}" (${o.clip}) is in the script`);
    }
    eq(new Set(SCRIPT.map(c => c.id)).size, SCRIPT.length, 'no clip twice');
    for (let n = 0; n <= 20; n++) ok(SCRIPT_IDS.has(num(n).clip), `number ${n}`);
    ok(SCRIPT.every(c => c.text && ['number', 'word', 'line'].includes(c.kind) && c.stage >= 1), 'each clip has text, kind and a stage');
    ok(SCRIPT.length < 120, `a small script to record (${SCRIPT.length} clips)`);
    eq(SCRIPT.filter(c => c.kind === 'number' && !c.id.endsWith('-ask')).length, 21, 'numbers');
    eq(SCRIPT.filter(c => c.id.endsWith('-ask')).map(c => c.text), range(3, 20).map(n => `${NUMBER_WORDS[n]}?`), 'bond wholes said as questions, 3 to 20');
    eq(AHEAD.map(p => p.clip), range(11, 20).map(n => `num-${n}-ask`), 'eleven? to twenty?, recorded ahead for Grade 1 bonds');
    for (const t of ['How many and', 'make how many?']) ok(SCRIPT.some(c => c.text === t), `the bond question line "${t}"`);
    ok(!SCRIPT.some(c => /fewer/i.test(c.text)), 'no "fewer" left to record');
  }],

  // ---- path and progress
  ['a level opens when the one before it is finished', () => {
    ok(unlocked(0, []), 'first'); ok(!unlocked(1, []), 'second locked'); ok(unlocked(1, ['s1-count']), 'second open');
    ok(unlocked(5, [], true), 'unlock all');
    eq(nextLevel([]), 0, 'start'); eq(nextLevel(['s1-count', 's1-find']), 2, 'next');
    eq(nextLevel(LEVELS.map(L => L.id)), -1, 'all done');
  }],
  ['progress: levels finished, items known, tricky items, and when to suggest the next band', () => {
    let st = known({}, 'count:1'); st = known(st, 'count:2');
    st = ['2026-11-01', '2026-11-02'].reduce((s, d) => recordAttempt(s, 'find:4', false, d), st);
    const p = progressFor(['s1-count'], st);
    eq([p.levelCount, p.finished, p.known, p.practised], [13, 1, 2, 3], 'counts');
    eq(p.tricky, ['find:4'], 'tricky'); ok(!p.ready, 'not ready');
    const all = LEVELS.map(L => L.id), keys = [...new Set(LEVELS.flatMap(L => levelItems(L).map(i => i.key)))];
    const most = keys.slice(0, Math.ceil(keys.length * 0.75)).reduce((s, k) => known(s, k), {});
    ok(progressFor(all, most).ready, 'every level and 75% known');
    }],
  ['progress report: finished or practised levels, what needs practice, first tries right, last played', () => {
    let st = known({}, 'count:1');
    st = ['2026-11-01', '2026-11-03'].reduce((s, d) => recordAttempt(s, 'find:4', false, d), st);
    st = recordAttempt(st, 'find:5', true, '2026-11-02'); st = recordAttempt(st, 'find:5', false, '2026-11-02');
    const r = progressReport(['s1-count'], st);
    eq([r.finished, r.levelCount, r.known, r.practised], [1, 13, 1, 3], 'counts');
    // An item can belong to more than one level (find:4 is in "to 5" and "to 10"), so both list it
    const touched = LEVELS.filter(L => L.id === 's1-count' || levelItems(L).some(i => st[i.key])).map(L => L.n);
    eq(r.levels.map(l => l.n), touched, 'only levels finished or practised');
    ok(touched.length < LEVELS.length && touched.includes(2), 'level 2 practised');
    eq(r.levels[1].title, LEVELS[1].title, 'title'); eq([r.levels[1].tries, r.levels[1].right], [4, 1], 'first tries in level 2');
    eq(r.last, '2026-11-03', 'last played');
    eq(r.practice.map(p => p.text), ['Find 4'], 'needs practice: 0 of 2; half right is not under half');
    eq(PRACTICE_RULE, { minTries: 2, below: 0.5, show: 12 }, 'the same rule as Word Path');
    eq(progressReport([], {}).levels, [], 'nothing played');
  }]
];
