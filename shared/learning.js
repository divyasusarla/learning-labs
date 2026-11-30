// Learning Labs shared rules: how practice is chosen, what counts as mastered, and the grown-up gate.
// Pure functions with no screen code, so both games use the same rules and they're unit-tested
// (tests/unit/learning.test.js). The principles behind them: PRINCIPLES.md.
// Taken from Word Path's engine.js (2026-11-29), where they were first built and tested.

// ---- Randomness -----------------------------------------------------------------------------------
// rng: a function returning [0, 1), so tests can make shuffles repeatable
export function shuffle(a, rng = Math.random) {
  const b = a.slice();
  for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [b[i], b[j]] = [b[j], b[i]]; }
  return b;
}
// Repeatable "random" numbers for tests
export const seeded = (seed = 1) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

// ---- Mastery (PRINCIPLES.md 7 and 8) ---------------------------------------------------------------
// An item is mastered when the child gets it right on the first try in `correct` of their last `of` attempts, on
// at least `days` different days. Only first tries count: a hint or a shown answer never makes an item look known.
export const MASTERY_RULE = { correct: 3, of: 4, days: 2 };
const KEEP_ATTEMPTS = 8;
// The local calendar day, e.g. "2026-11-29"
export const today = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
// Record one first-try answer. Returns a new store (store: { key: [{ day, ok }, …] }), keeping the last few
export function recordAttempt(store, key, ok, day = today()) {
  const list = [...(store[key] || []), { day, ok: !!ok }].slice(-KEEP_ATTEMPTS);
  return { ...store, [key]: list };
}
export function isMastered(attempts = [], rule = MASTERY_RULE) {
  const recent = attempts.slice(-rule.of), right = recent.filter(a => a.ok);
  return right.length >= rule.correct && new Set(right.map(a => a.day)).size >= rule.days;
}
// Has the child learned this item (as opposed to just met it)? Used to hold back confusable pairs until both are known
export const isLearned = (store, key, rule = MASTERY_RULE) => isMastered(store[key], rule);

// ---- What a play practises ---------------------------------------------------------------------------
const lastDay = (atts = []) => atts.length ? atts[atts.length - 1].day : '';
// Order items so a level works through its whole list over a few plays: never-seen items first (shuffled), then
// ones still being learned (least recently practised first), then mastered ones. Keeps one mastered item when
// there are enough rounds, so known items still come back now and then.
export function pickTargets(items, keyOf, count, mastery = {}, rng = Math.random, rule = MASTERY_RULE) {
  if (!items.length || count <= 0) return [];
  const unseen = [], learning = [], known = [];
  for (const it of shuffle(items, rng)) {
    const atts = mastery[keyOf(it)];
    (!atts || !atts.length ? unseen : isMastered(atts, rule) ? known : learning).push(it);
  }
  learning.sort((a, b) => lastDay(mastery[keyOf(a)]).localeCompare(lastDay(mastery[keyOf(b)])));
  known.sort((a, b) => lastDay(mastery[keyOf(a)]).localeCompare(lastDay(mastery[keyOf(b)])));
  const keepKnown = known.length && count >= 6 && unseen.length + learning.length >= count ? 1 : 0;
  const order = [...unseen, ...learning].slice(0, count - keepKnown).concat(known.slice(0, keepKnown));
  const rest = [...unseen, ...learning, ...known].filter(x => !order.includes(x));
  return order.concat(rest).slice(0, count);   // a short list gives fewer rounds; it never repeats to fill
}
// Practice rounds (decided 2026-11-29): once every item has had its round, the ones missed on the first try come
// back once each, never the same item twice in a row. A child who gets everything right first time is done.
export function practiceTargets(missed, last) {
  const once = [...new Set(missed)];
  if (once.length > 1 && once[0] === last) once.push(once.shift());
  return once;
}

// ---- Help when it's hard (PRINCIPLES.md 9) -------------------------------------------------------------
// After a run of rounds missed on the first try, the next rounds have fewer choices until one is right first time
export const EASE_AFTER = 3;
export const shouldEase = firstTries => firstTries.length >= EASE_AFTER && firstTries.slice(-EASE_AFTER).every(x => !x);
// Show the answer after this many misses in a round
export const MODEL_AFTER = 2;
// Suggest practising a level again when fewer than half the first tries were right
export const shouldPractiseAgain = firstTries => firstTries.length > 0 && firstTries.filter(Boolean).length / firstTries.length < 0.5;

// ---- Grown-up gate ---------------------------------------------------------------------------------
// Settings, the report and anything that leaves the game sit behind a sum most 5–8-year-olds can't do yet but
// adults can in seconds: a single digit times a teen (3 × 12 to 9 × 19).
export function gateQuestion(rng = Math.random) {
  const a = 3 + Math.floor(rng() * 7), b = 12 + Math.floor(rng() * 8);
  return { a, b, answer: a * b };
}
export const gateOk = (q, typed) => typed !== '' && Number(typed) === q.answer;

// ---- Session length -------------------------------------------------------------------------------
// About 15 minutes a session suits ages 5–8. After that, the level complete screen suggests a break. 0 = off.
export const SESSION_CHOICES = [10, 15, 20, 0];
export const sessionOver = (startedAt, now, minutes) => minutes > 0 && startedAt != null && now - startedAt >= minutes * 60000;

// ---- Grade bands (decided 2026-11-29) ----------------------------------------------------------------
// A grown-up picks the band; the game suggests the next one once a band is mastered, and the grown-up decides.
export const BANDS = [{ id: 'k', name: 'Kindergarten' }, { id: 'g1', name: 'Grade 1' }, { id: 'g2', name: 'Grade 2' }];
// Suggest moving up when every level in the band is finished and at least this share of its items are known
export const MOVE_UP_SHARE = 0.75;
export function readyToMoveUp(levelsDone, levelCount, knownItems, itemCount) {
  return levelCount > 0 && levelsDone >= levelCount && itemCount > 0 && knownItems / itemCount >= MOVE_UP_SHARE;
}

// ---- Layout -------------------------------------------------------------------------------------
// Which layout fits the screen: wide (laptop, tablet landscape), tablet portrait, phone, phone landscape
export const layoutFor = (w, h) => w < 600 && h >= w ? 'phone' : h < 500 && w > h ? 'phone-landscape' : h > w && w < 1000 ? 'tablet-portrait' : 'wide';

// ---- The map (the same winding path as Word Path's, taken from its engine.js) ------------------------------
// Where each level sits on a stage's map, in % of the map box: a zigzag across (wide) or down (phone, tablet portrait)
export const stagePos = (n, down, phone) => Array.from({ length: n }, (_, i) => {
  const t = n === 1 ? 0.5 : i / (n - 1);
  return down ? [i % 2 ? (phone ? 42 : 40) : (phone ? 22 : 20), 9 + t * 82] : [12 + t * 76, i % 2 ? 66 : 34];
});
// Smooth path through the stops, in a 1000 x 1000 drawing space stretched to fit the map
export const stagePath = (pts, down) => {
  const P = pts.map(([x, y]) => [x * 10, y * 10]);
  if (P.length < 2) return '';
  let d = `M${P[0][0]} ${P[0][1]}`;
  for (let i = 0; i < P.length - 1; i++) {
    const [x0, y0] = P[i], [x1, y1] = P[i + 1], mx = (x0 + x1) / 2, my = (y0 + y1) / 2;
    d += down ? ` C${x0} ${my} ${x1} ${my} ${x1} ${y1}` : ` C${mx} ${y0} ${mx} ${y1} ${x1} ${y1}`;
  }
  return d;
};
