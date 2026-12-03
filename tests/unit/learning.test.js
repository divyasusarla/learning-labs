// Unit tests for the shared rules (shared/learning.js) and the pure parts of shared/audio.js and shared/store.js.
// Each test is [name, fn]; fn throws on failure. Run in Node by tests/unit/run.mjs and in the browser by tests/.
import { shuffle, seeded, MASTERY_RULE, today, recordAttempt, isMastered, isLearned, pickTargets, practiceTargets,
  EASE_AFTER, shouldEase, MODEL_AFTER, shouldPractiseAgain, gateQuestion, gateOk, SESSION_CHOICES, sessionOver,
  BANDS, MOVE_UP_SHARE, readyToMoveUp, layoutFor, stagePos, stagePath } from '../../shared/learning.js?v=dev';
import { slug, sayId, codecOffset, KEEP_LEAD, bestVoice, piece } from '../../shared/audio.js?v=dev';
import { KEYS, DEFAULT_SETTINGS, load, save, soundCheckedThisVisit, markSoundChecked } from '../../shared/store.js?v=dev';

export const ok = (cond, msg) => { if (!cond) throw new Error(msg); };
export const eq = (a, b, msg) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${msg}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); };
const days = (key, list) => list.reduce((st, [day, right]) => recordAttempt(st, key, right, day), {});

export const tests = [
  ['shuffle keeps every item exactly once, and a seed repeats it', () => {
    const a = [1, 2, 3, 4, 5, 6, 7, 8];
    eq(shuffle(a, seeded(3)).slice().sort(), a, 'shuffled items');
    eq(shuffle(a, seeded(3)), shuffle(a, seeded(3)), 'same seed, same order');
  }],
  ['today is the local calendar day', () => eq(today(new Date(2026, 10, 9)), '2026-11-09', 'day')],

  // ---- mastery
  ['mastered: 3 of the last 4 first tries right, on at least 2 days', () => {
    eq(MASTERY_RULE, { correct: 3, of: 4, days: 2 }, 'the rule');
    ok(!isMastered(days('k', [['2026-11-01', true], ['2026-11-01', true], ['2026-11-01', true]]).k), 'three right on one day is not enough');
    ok(isMastered(days('k', [['2026-11-01', true], ['2026-11-01', true], ['2026-11-02', true]]).k), 'three right over two days');
    ok(!isMastered(days('k', [['2026-11-01', true], ['2026-11-02', false], ['2026-11-03', true], ['2026-11-04', false]]).k), 'two of four');
    ok(isMastered(days('k', [['2026-11-01', false], ['2026-11-02', true], ['2026-11-03', true], ['2026-11-03', true]]).k), 'an early miss drops out');
  }],
  ['recordAttempt keeps the last 8 attempts and never changes the store it was given', () => {
    const st = {}; let s = st;
    for (let i = 0; i < 12; i++) s = recordAttempt(s, 'k', i % 2 === 0, '2026-11-01');
    eq(s.k.length, 8, 'kept'); eq(st, {}, 'original store untouched');
  }],
  ['isLearned reads one key from the store', () => {
    const st = days('find:6', [['2026-11-01', true], ['2026-11-02', true], ['2026-11-02', true]]);
    ok(isLearned(st, 'find:6'), 'learned'); ok(!isLearned(st, 'find:9'), 'never seen');
  }],

  // ---- what a play practises
  ['pickTargets: never-seen items first, then still learning, then known; never repeats to fill', () => {
    const items = ['a', 'b', 'c', 'd'];
    let st = days('a', [['2026-11-01', true], ['2026-11-01', true], ['2026-11-02', true]]);   // known
    st = { ...st, ...days('b', [['2026-11-01', false]]) };                                     // learning
    const got = pickTargets(items, x => x, 6, st, seeded(2));
    eq(got.length, 4, 'a short list gives fewer rounds');
    eq(got.slice(0, 2).sort(), ['c', 'd'], 'unseen first');
    eq(got[2], 'b', 'then learning'); eq(got[3], 'a', 'then known');
    eq(new Set(got).size, got.length, 'no repeats');
  }],
  ['pickTargets keeps one known item when there are enough rounds, so known items still come back', () => {
    const items = 'abcdefghij'.split('');
    const st = days('a', [['2026-11-01', true], ['2026-11-01', true], ['2026-11-02', true]]);
    ok(pickTargets(items, x => x, 8, st, seeded(4)).includes('a'), 'the known item is in');
  }],
  ['practice rounds: missed items once each, never the same item twice in a row', () => {
    eq(practiceTargets(['x', 'y', 'x'], 'z'), ['x', 'y'], 'once each');
    eq(practiceTargets(['x', 'y'], 'x'), ['y', 'x'], 'not straight after itself');
    eq(practiceTargets(['x'], 'x'), ['x'], 'a single item still comes back');
    eq(practiceTargets([], 'x'), [], 'nothing missed, nothing to practise');
  }],

  // ---- help when it's hard
  ['ease after three first tries missed in a row; the answer is shown after two misses', () => {
    eq(EASE_AFTER, 3, 'ease after'); eq(MODEL_AFTER, 2, 'model after');
    ok(!shouldEase([false, false]), 'two misses');
    ok(shouldEase([true, false, false, false]), 'three misses in a row');
    ok(!shouldEase([false, false, false, true]), 'a right answer ends it');
  }],
  ['suggest practising again when fewer than half the first tries were right', () => {
    ok(shouldPractiseAgain([true, false, false]), 'one of three');
    ok(!shouldPractiseAgain([true, false]), 'half');
    ok(!shouldPractiseAgain([]), 'no tries');
  }],

  // ---- grown-up gate, session
  ['gate: a single digit times a teen, and only the exact answer opens it', () => {
    const rng = seeded(9);
    for (let i = 0; i < 50; i++) {
      const q = gateQuestion(rng);
      ok(q.a >= 3 && q.a <= 9 && q.b >= 12 && q.b <= 19 && q.answer === q.a * q.b, `question ${q.a} × ${q.b}`);
    }
    const q = { a: 3, b: 12, answer: 36 };
    ok(gateOk(q, '36'), 'right'); ok(!gateOk(q, '35'), 'wrong'); ok(!gateOk(q, ''), 'empty');
  }],
  ['session: a break is suggested after the chosen minutes; 0 is off', () => {
    eq(SESSION_CHOICES, [10, 15, 20, 0], 'choices');
    ok(sessionOver(0, 15 * 60000, 15), 'fifteen minutes'); ok(!sessionOver(0, 14 * 60000, 15), 'not yet');
    ok(!sessionOver(0, 99 * 60000, 0), 'off'); ok(!sessionOver(null, 99 * 60000, 15), 'not started');
  }],

  // ---- bands
  ['bands are K, 1 and 2; moving up is suggested only when every level is done and most items are known', () => {
    eq(BANDS.map(b => b.id), ['k', 'g1', 'g2'], 'bands');
    eq(MOVE_UP_SHARE, 0.75, 'share');
    ok(readyToMoveUp(13, 13, 75, 100), 'all done, 75% known');
    ok(!readyToMoveUp(12, 13, 100, 100), 'a level left');
    ok(!readyToMoveUp(13, 13, 74, 100), 'not enough known');
    ok(!readyToMoveUp(0, 0, 0, 0), 'an empty band');
  }],

  // ---- layout
  ['layoutFor picks wide, tablet-portrait, phone and phone-landscape', () => {
    eq(layoutFor(1280, 800), 'wide', 'laptop'); eq(layoutFor(1180, 820), 'wide', 'iPad landscape');
    eq(layoutFor(820, 1180), 'tablet-portrait', 'iPad portrait'); eq(layoutFor(390, 844), 'phone', 'iPhone');
    eq(layoutFor(844, 390), 'phone-landscape', 'iPhone landscape');
  }],

  ['the map: stops zigzag across a wide screen and down a phone, joined by one smooth path', () => {
    const across = stagePos(5, false, false), down = stagePos(5, true, true);
    eq(across.length, 5, 'one stop per level'); ok(across.every(([x, y], i) => i === 0 || x > across[i - 1][0]), 'left to right');
    ok(down.every(([x, y], i) => i === 0 || y > down[i - 1][1]), 'top to bottom');
    ok(across.every(([x, y]) => x > 0 && x < 100 && y > 0 && y < 100) && down.every(([x, y]) => x > 0 && x < 100 && y > 0 && y < 100), 'inside the map');
    ok(stagePath(across, false).startsWith('M120 340') && (stagePath(across, false).match(/C/g) || []).length === 4, 'a curve between each pair of stops');
    eq(stagePath([[50, 50]], false), '', 'one stop, no path');
  }],

  // ---- sound
  ['clip ids: a line is named after its exact text; a rewording gets a new id', () => {
    eq(sayId('Let\'s count them.'), 'say-lets-count-them', 'line');
    eq(slug('How many leaves?'), 'how-many-leaves', 'slug');
    ok(sayId('Which has more?') !== sayId('Which has fewer?'), 'different lines, different clips');
    eq(piece('Find'), { t: 'Find', clip: 'say-find' }, 'a string is a line');
    eq(piece({ t: 'seven', clip: 'num-7' }), { t: 'seven', clip: 'num-7' }, 'an object passes through');
  }],
  ['codecOffset skips leading silence but keeps a hair of lead', () => {
    const s = new Float32Array(1000); s[500] = 0.5;
    ok(Math.abs(codecOffset(s, 1000) - (0.5 - KEEP_LEAD)) < 1e-9, 'offset');
    eq(codecOffset(new Float32Array([0.4, 0, 0]), 1000), 0, 'sound at the start');
  }],
  ['bestVoice: the grown-up\'s choice, then Catherine, then a local US voice', () => {
    const v = (name, lang, localService = true) => ({ name, lang, localService });
    const voices = [v('Fred', 'en-US'), v('Samantha', 'en-US'), v('Catherine', 'en-AU'), v('Google US English', 'en-US', false)];
    eq(bestVoice(voices, 'Fred').name, 'Fred', 'chosen');
    eq(bestVoice(voices, '').name, 'Catherine', 'Catherine first');
    eq(bestVoice(voices.filter(x => x.name !== 'Catherine'), '').name, 'Samantha', 'then Samantha');
    eq(bestVoice([], ''), null, 'no voices');
  }],

  // ---- saving
  ['saved data uses learning-labs keys, separate from Word Path\'s', () => {
    for (const k of Object.values(KEYS)) ok(k.startsWith('learning-labs.'), k);
    eq(DEFAULT_SETTINGS.band, 'k', 'default band');
  }],
  ['test mode never reads or writes saved data', () => {
    // A stand-in storage that notes any use: Storage's own methods in a browser, a plain object in Node
    let touched = false, restore;
    const get = () => { touched = true; return '{"x":1}'; }, set = () => { touched = true; };
    if (typeof Storage !== 'undefined') {
      const P = Storage.prototype, was = [P.getItem, P.setItem, P.removeItem];
      P.getItem = get; P.setItem = set; P.removeItem = set;
      restore = () => { [P.getItem, P.setItem, P.removeItem] = was; };
    } else {
      const was = globalThis.localStorage;
      globalThis.localStorage = { getItem: get, setItem: set, removeItem: set };
      restore = () => { globalThis.localStorage = was; };
    }
    try {
      eq(load('learning-labs.settings.v1', 'fallback', true), 'fallback', 'load in test mode');
      save('learning-labs.settings.v1', { a: 1 }, true);
      ok(!touched, 'storage untouched');
      eq(load('learning-labs.settings.v1', null, false), { x: 1 }, 'outside test mode it reads');
    } finally { restore(); }
  }],
  ['sound check: "I can hear it" is remembered for the visit (this tab), never in test mode', () => {
    const box = {}; let touched = false, restore;
    const get = k => { touched = true; return box[k] ?? null; }, set = (k, v) => { touched = true; box[k] = String(v); };
    if (typeof Storage !== 'undefined') {
      const P = Storage.prototype, was = [P.getItem, P.setItem];
      P.getItem = get; P.setItem = set;
      restore = () => { [P.getItem, P.setItem] = was; };
    } else {
      const was = globalThis.sessionStorage;
      globalThis.sessionStorage = { getItem: get, setItem: set };
      restore = () => { globalThis.sessionStorage = was; };
    }
    try {
      ok(!soundCheckedThisVisit(true), 'test mode: never checked'); markSoundChecked(true);
      ok(!touched, 'test mode leaves storage alone');
      ok(!soundCheckedThisVisit(), 'a new visit asks');
      markSoundChecked();
      ok(soundCheckedThisVisit(), 'then it\'s remembered for the visit');
    } finally { restore(); }
  }]
];
