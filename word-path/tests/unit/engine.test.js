// Unit tests for the game rules (engine.js) and the content check (content.js).
// Each test is [name, fn]; fn throws on failure. Run in the browser by tests/index.html and in Node by
// tests/unit/run.mjs (GitHub Actions).
import { LV, layoutFor, stagePos, buildRounds, isRight, nearOptions, cycle, shuffle, unlocked, nextLevel,
  stageComplete, mapStageFor, doneFromIds, idsFromDone, idsFromV2, prompt, soundOutParts,
  MASTERY_RULE, itemKey, recordAttempt, isMastered, levelItems, masteredIn, today,
  modelAfter, modelParts, praiseParts, shouldPractiseAgain, pickTargets, reviewItems, reviewCount,
  practiceRounds, PRACTICE_LINE, PICTURE_WORDS, FULL_PRAISE_ROUNDS, likeParts, LIKE, HEART_LINE, isHeartLevel,
  sayId, wordId, slug, rhymes, ownItems, sortPair, sortLetters, SORT_PICS, binPicture, binsOf, hintFor, shouldEase, easeRound, EASE_AFTER, codecOffset, KEEP_LEAD, mixUpFor, heldApart, wordsHeldApart, OPTION_WORDS, spell, revealFor, gateQuestion, gateOk, progressReport, itemLabel, PRACTICE_RULE, missParts, finishParts, heroParts, TRY_AGAIN, LOCKED,
  SESSION_CHOICES, sessionOver, WORD_BANDS, playBand, bandStages, bandLevels, bandProgress } from '../../engine.js?v=dev';
import { LEVELS, STAGES, GRAPHEMES, PICS, PICTURE_FLAGS, WORDS, FRY, K_SIGHT, K_REVIEW_FROM, G1_SIGHT_END, CONFUSIONS, confusedWith, wordStage, heartParts, heartSounds, heartStage, sightStage, isHeart, heartPartsAt, EARLY_SIGHT, soundStage, heartTokens, SIGHT_CAP, coverage, decodableBy, phonemes, soundSimilarity } from '../../content.js?v=dev';
import { SOUND_IDS } from '../../sounds.js?v=dev';
import { SCRIPT, SCRIPT_IDS, BATCHES } from '../../script.js?v=dev';

const ok = (cond, msg) => { if (!cond) throw new Error(msg); };
const eq = (a, b, msg) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw new Error(`${msg}: expected ${JSON.stringify(b)}, got ${JSON.stringify(a)}`); };
// Repeatable "random" numbers, so shuffles are the same every run
const seeded = (seed = 1) => () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };
const level = type => LV.find(l => l.type === type);
const clone = x => JSON.parse(JSON.stringify(x));
const knownAll = (st, key) => ['2026-11-01', '2026-11-01', '2026-11-02'].reduce((a, d) => recordAttempt(a, key, true, d), st);
const keyOf = (L, x) => `${{ sound: 'sound', name: 'name', word: 'word' }[L.mode]}:${x}`;
const none = Array(LV.length).fill(false);

export const tests = [
  // ---- rounds
  ['shuffle keeps every item exactly once', () => {
    const a = [1, 2, 3, 4, 5, 6, 7, 8];
    eq(shuffle(a, seeded(3)).slice().sort(), a, 'shuffled items');
  }],
  ['cycle uses every item before repeating any', () => {
    const out = cycle(['a', 'b', 'c'], 7, seeded(5));
    eq(out.slice(0, 3).sort(), ['a', 'b', 'c'], 'first pass');
    eq(out.slice(3, 6).sort(), ['a', 'b', 'c'], 'second pass');
  }],
  ['pop rounds: right number of tiles, answer always among them, no duplicates', () => {
    for (const L of LV.filter(l => l.kind === 'pop')) {
      for (const r of buildRounds(L, 8, seeded(L.n))) {
        const labels = r.options.map(o => o.label);
        eq(labels.length, Math.min(L.tiles || 4, L.pool.length), `level ${L.n} tile count`);
        ok(labels.includes(r.target), `level ${L.n}: answer "${r.target}" missing`);
        eq(new Set(labels).size, labels.length, `level ${L.n} duplicate tiles`);
      }
    }
  }],
  ['blend and read rounds: answer plus two different wrong options', () => {
    for (const L of LV.filter(l => l.mode === 'blend' || l.mode === 'read')) {
      for (const r of buildRounds(L, 8, seeded(L.n))) {
        const ws = r.options.map(o => o.w);
        eq(ws.length, 3, `level ${L.n} option count`);
        ok(ws.includes(r.target.w), `level ${L.n}: answer missing`);
        eq(new Set(ws).size, 3, `level ${L.n} duplicate options`);
      }
    }
  }],
  ['sort rounds: every picture exactly once', () => {
    for (const L of LV.filter(l => l.kind === 'sort')) eq(buildRounds(L, 8, seeded(2)).length, L.items.length, `level ${L.n}`);
  }],
  ['isRight: true only for the answer', () => {
    const L = level('blend'), r = buildRounds(L, 1, seeded(9))[0];
    eq(r.options.filter(o => isRight(L, r, o)).length, 1, 'right options');
    const S = level('sort'), item = buildRounds(S, 1, seeded(9))[0];
    ok(isRight(S, item, item.bin) && !isRight(S, item, 1 - item.bin), 'sort bins');
  }],

  // ---- wrong options
  ['similarity: sharing first or last sounds scores higher', () => {
    ok(soundSimilarity('cat', 'cap') > soundSimilarity('cat', 'dog'), 'cat/cap vs cat/dog');
    ok(soundSimilarity('cat', 'hat') > soundSimilarity('cat', 'pig'), 'cat/hat vs cat/pig');
    ok(soundSimilarity('ship', 'shell') > soundSimilarity('ship', 'ring'), 'ship/shell vs ship/ring');
  }],
  ['nearOptions: picture words, never the answer, share a sound when possible', () => {
    for (const L of LV.filter(l => l.mode === 'blend' || l.mode === 'read')) {
      const pool = OPTION_WORDS;
      for (const w of L.words) {
        const near = nearOptions(w, L.stage, seeded(4));
        ok(!near.includes(w), `"${w}" offered as its own wrong option`);
        for (const x of near) ok(PICS[x], `"${x}" has no picture`);
        const shares = x => { const A = phonemes(w), B = phonemes(x); return A[0] === B[0] || A.at(-1) === B.at(-1); };
        if (pool.some(x => x !== w && shares(x))) ok(near.some(shares), `"${w}" got ${near.join(', ')}`);
      }
    }
  }],

  // ---- teacher report (#19)
  ['report: empty when nothing has been played', () => {
    const r = progressReport(none, {});
    eq([r.finished, r.known, r.practised, r.tries, r.levels.length, r.practice.length, r.last], [0, 0, 0, 0, 0, 0, ''], 'empty report');
  }],
  ['report: levels, known items, first-try rate and last day come from the mastery store', () => {
    const L = level('blend'), [w1, w2] = L.words, idx = LV.indexOf(L), done = none.map((_, i) => i === idx);
    let st = {};
    for (const day of ['2026-10-01', '2026-10-01', '2026-10-02']) st = recordAttempt(st, `blend:${w1}`, true, day);   // known
    st = recordAttempt(st, `blend:${w2}`, false, '2026-10-02'); st = recordAttempt(st, `blend:${w2}`, false, '2026-10-03');  // needs practice
    const r = progressReport(done, st), row = r.levels.find(l => l.n === L.n);
    eq([r.finished, r.known, r.practised, r.tries, r.right, r.last], [1, 1, 2, 5, 3, '2026-10-03'], 'totals');
    eq([row.done, row.known, row.total, row.tries, row.right, row.last], [true, 1, L.words.length, 5, 3, '2026-10-03'], 'level row');
    eq(r.levels.length, 1, 'only played levels are listed');
    eq(r.practice.map(p => p.text), [w2], 'needs practice');
  }],
  ['report: needs practice = under half right, at least 2 tries, not known; worst first, capped', () => {
    let st = {};
    const add = (key, oks) => oks.forEach((ok, i) => { st = recordAttempt(st, key, ok, `2026-10-0${i + 1}`); });
    add('sound:s', [false, false]);          // 0/2: in
    add('sound:a', [true, false, false]);    // 1/3: in, after s
    add('sound:t', [true, false]);           // 1/2: half, not under: out
    add('sound:p', [false]);                 // one try: out
    add('word:the', [true, true, true]);     // known: out
    eq(progressReport(none, st).practice.map(p => p.key), ['sound:s', 'sound:a'], 'practice list');
    for (let i = 0; i < PRACTICE_RULE.show + 3; i++) add(`word:w${i}`, [false, false]);
    const r = progressReport(none, st);
    eq([r.practice.length, r.morePractice], [PRACTICE_RULE.show, 5], 'capped with a count of the rest');
  }],
  ['report: item labels say what kind of item it is', () => {
    eq(itemLabel('name:b'), { kind: 'name', kindName: 'letter name', text: 'B' }, 'letter name');
    eq(itemLabel('sound:sh').kindName, 'letter sound', 'sound'); eq(itemLabel('word:said').text, 'said', 'sight word');
  }],

  // ---- heart words (#25)
  ['heart words: tricky letters marked; the rest are taught sounds', () => {
    const tricky = w => heartParts(w).filter(p => p.tricky).map(p => p.t).join(' ');
    eq([tricky('said'), tricky('the'), tricky('was'), tricky('and')], ['ai', 'e', 'a s', ''], 'examples');
    eq(heartSounds('make'), ['m', 'a_e', 'k'], 'split e'); eq(heartSounds('place'), ['p', 'l', 'a_e'], 'split e around a tricky c');
    for (const w of FRY) { ok(heartSounds(w) !== null, `"${w}" doesn't parse`); eq(heartParts(w).map(p => p.t).join(''), w, `"${w}" marking`); }
    ok(!isHeart('and') && isHeart('said'), 'isHeart');
  }],
  ['heart words: each Word pop brings in new words once, most common first, in the stage that teaches their regular sounds', () => {
    const sight = LV.filter(l => l.type === 'sight'), fresh = sight.flatMap(l => l.fresh), byFry = (a, b) => FRY.indexOf(a) - FRY.indexOf(b);
    eq(new Set(fresh).size, fresh.length, 'no word brought in twice');
    eq(fresh.slice().sort(byFry), FRY.filter((w, i) => i < G1_SIGHT_END || K_SIGHT.includes(w)), 'Fry\'s first 200 and the standards\' examples, all brought in');
    sight.forEach((l, k) => {
      if (k < sight.length - 1) { ok(l.fresh.length <= SIGHT_CAP[k], `${l.title}: ${l.fresh.length} new words`); for (const w of l.fresh) ok(sightStage(w) <= l.stage && (w in EARLY_SIGHT || heartStage(w) <= l.stage), `${l.title}: "${w}" needs stage ${sightStage(w) + 1}`); }
      eq(l.fresh.slice().sort(byFry), l.fresh, `${l.title}: most common first`); eq(l.pool.slice().sort(byFry), l.pool, `${l.title}: pool most common first`);
    });
  }],
  ['heart words: Kindergarten\'s Word pops use only Kindergarten heart words, and from Word pop 3 review them all; Fry\'s last 100 wait for Grade 2', () => {
    const kPops = LV.filter(l => l.type === 'sight' && l.band === 'k'), g1Pops = LV.filter(l => l.type === 'sight' && l.band === 'g1');
    for (const w of ['the', 'of', 'to', 'you', 'she', 'my', 'is', 'are', 'do', 'does']) ok(K_SIGHT.includes(w), `standards' example "${w}"`);
    ok(K_SIGHT.length === 52 && FRY.slice(0, 50).every(w => K_SIGHT.includes(w)), 'Fry\'s first 50 plus my and does');
    for (const l of kPops) for (const w of l.pool) ok(K_SIGHT.includes(w), `${l.title}: "${w}" isn't a Kindergarten heart word`);
    kPops.forEach((l, k) => eq(new Set(l.pool), new Set(k < K_REVIEW_FROM ? l.fresh : kPops.slice(0, k + 1).flatMap(x => x.fresh)), `${l.title}: ${k < K_REVIEW_FROM ? 'new words only' : 'new words and every earlier Kindergarten one'}`));
    ok(kPops.at(-1).pool.length >= 40, 'Word pop 4 reviews them all');
    for (const l of g1Pops) eq(l.pool, l.fresh, `${l.title}: Grade 1 brings in new words only`);
    const placed = new Set(LV.filter(l => l.type === 'sight').flatMap(l => l.pool));
    ok(FRY.slice(G1_SIGHT_END).every(w => !placed.has(w) || K_SIGHT.includes(w)), 'a word past Fry\'s first 200 is in play');
  }],
  ['heart words: the most common words come early, with untaught letters shown as tricky', () => {
    const at = (w, st) => heartPartsAt(w, st).map(p => p.tricky ? `[${p.t}]` : p.t).join('');
    eq([at('the', 0), at('the', 4), at('said', 0), at('said', 1), at('and', 1)], ['[the]', 'th[e]', 's[aid]', 's[ai]d', 'and'], 'marks by stage');
    const pop1 = LV.filter(l => l.type === 'sight')[0].pool;
    for (const w of ['the', 'you', 'was', 'said']) ok(pop1.includes(w), `"${w}" not in Word pop 1`);
    for (const L of LV.filter(l => l.type === 'sight')) for (const w of L.pool) for (const t of heartTokens(w))
      if ((soundStage(t.g) ?? 99) > L.stage) ok(t.at.every(i => heartPartsAt(w, L.stage).flatMap(p => [...p.t].map(() => p.tricky))[i]), `${L.title}: "${w}" shows untaught "${t.g}" as regular`);
  }],
  ['content check catches a sight word with no heart marking', () => {
    ok(coverage({ fry: [...FRY, 'xyzzy'] }).some(p => p.includes('"xyzzy" has no heart-word marking')), 'unmarked word not caught');
  }],

  // ---- testing notes, 2026-10-03: the exact cases reported
  ['every bubble in a round makes a different sound (c, k and ck never together, whatever the answer)', () => {
    let rounds = 0;
    for (const L of LV.filter(l => l.mode === 'sound')) for (let k = 0; k < 60; k++) for (const r of buildRounds(L, 8, seeded(k * 7919 + L.n))) {
      const clips = r.options.map(o => GRAPHEMES[o.label].clip);
      eq(new Set(clips).size, clips.length, `level ${L.n}, answer "${r.target}": ${r.options.map(o => o.label).join(' ')}`);
      rounds++;
    }
    const L6 = LV.find(l => l.mode === 'sound' && l.pool.includes('ck'));
    for (let k = 0; k < 200; k++) for (const r of buildRounds(L6, 8, seeded(k * 104729 + 1))) {
      const labels = r.options.map(o => o.label);
      ok(['c', 'k', 'ck'].filter(x => labels.includes(x)).length <= 1, `level ${L6.n}: ${labels.join(' ')}`);
    }
    ok(rounds > 1000, `only ${rounds} rounds checked`);
  }],
  ['an unclear picture (nap) is never shown with a picture that rhymes with it (map)', () => {
    ok(rhymes('nap', 'map') && !rhymes('nap', 'nut'), 'rhymes');
    const unclear = Object.keys(PICTURE_FLAGS).filter(w => PICTURE_FLAGS[w][0] === 'high' && WORDS[w]);
    for (const w of unclear) for (let k = 0; k < 40; k++) for (const x of nearOptions(w, 6, seeded(k * 7919 + 3))) ok(!rhymes(w, x), `"${w}" shown with "${x}"`);
    for (const L of LV.filter(l => l.mode === 'blend' || l.mode === 'read')) for (let k = 0; k < 40; k++)
      for (const r of buildRounds(L, 8, seeded(k * 7919 + L.n))) { const ws = r.options.map(o => o.w); ok(!(ws.includes('nap') && ws.includes('map')), `level ${L.n}: nap and map together`); }
  }],

  // ---- word pool breadth (#36)
  ['Word pop: each stage adds its new decodable words, with near misses so they must be read', () => {
    for (const L of LV.filter(l => l.type === 'sight')) {
      ok(L.extra.length >= 5, `${L.title}: only ${L.extra.length} extra words`);
      for (const w of L.extra) ok(wordStage(w) === L.stage && !FRY.includes(w), `${L.title}: "${w}"`);
      for (const r of buildRounds(L, 8, seeded(L.n)).filter(r => L.extra.includes(r.target))) {
        const labels = r.options.map(o => o.label);
        ok(labels.includes(r.target) && new Set(labels).size === labels.length, `${L.title}: ${labels.join('/')}`);
        for (const x of labels) ok(wordStage(x) >= 0 && wordStage(x) <= L.stage, `${L.title}: "${x}" can't be read yet`);
        ok(labels.some(x => x !== r.target && soundSimilarity(x, r.target) >= 3), `${L.title}: no near miss for "${r.target}" in ${labels.join('/')}`);
      }
    }
  }],
  ['First sounds: the level\'s own pair first; once tried, a new pair of taught letters each play', () => {
    const L = LV.find(l => l.rotate);
    ok(LV.filter(l => l.rotate).every(l => l.title === 'First sounds'), 'rotating levels are called First sounds');
    eq(sortPair(L, {}, seeded(1)), null, 'first play: own pair');
    let st = {}; for (const x of L.items) st = recordAttempt(st, `sort:${x.w}`, true, 'd1');
    const pairs = new Set();
    for (let k = 1; k < 25; k++) {
      const rounds = buildRounds(L, 8, seeded(k * 104729), st), [a, b] = rounds[0].bins;   // spread-out seeds: small ones start almost alike
      pairs.add(`${a}${b}`);
      ok(GRAPHEMES[a].clip !== GRAPHEMES[b].clip && sortLetters(L.stage).includes(a) && sortLetters(L.stage).includes(b), `pair ${a}/${b}`);
      for (const r of rounds) { ok(SORT_PICS[r.bins[r.bin]].includes(r.w), `"${r.w}" doesn't start with ${r.bins[r.bin]}`); ok(r.w !== binPicture(r.bins[r.bin]), `"${r.w}" is also the bin picture`); }
      ok(rounds.filter(r => r.bin === 0).length >= 4 && rounds.filter(r => r.bin === 1).length >= 4, 'at least 4 pictures per bin');
    }
    ok(pairs.size >= 3, `only ${pairs.size} different pairs in 24 plays`);
  }],
  ['bin pictures: never one of the pictures to sort, for every sorting level', () => {
    for (const L of LV.filter(l => l.kind === 'sort')) for (const g of L.bins) ok(!L.items.some(x => x.w === binPicture(g, L.items.map(y => y.w))), `level ${L.n}: ${g}'s picture is also in the pile`);
  }],

  // ---- hint ladder (#35)
  ['hints: one more wrong answer goes when enough are left; each game gets its own hint', () => {
    const S = level('sounds'), t = S.pool.find(g => PICS[GRAPHEMES[g].ex]);
    const h = hintFor(S, { target: t }, 3);
    eq([h.take, h.pic], [1, GRAPHEMES[t].ex], 'letter sounds: take one, show the keyword picture');
    eq(hintFor(S, { target: t }, 2).take, 0, 'never down to one choice');
    const B = hintFor(level('blend'), { target: { w: 'cat' } }, 2);
    eq(B.parts.filter(p => p && p.clip && !p.clip.startsWith('say-')).length, 3, 'Blend it: the three sounds again');
    ok(B.parts.filter(p => typeof p === 'number' && p < 200).length === 2, 'Blend it: closer together than the question (120 ms)');
    eq(hintFor(level('read'), { target: { w: 'cat' } }, 2).parts, soundOutParts('cat'), 'Read it: sound it out');
    eq(hintFor(level('sight'), { target: 'said' }, 4).pic, null, 'no picture for sight words');
  }],
  ['easier rounds: after 3 first-try misses in a row; fewer choices, answer and mix-up kept', () => {
    ok(!shouldEase([false, false]) && shouldEase([true, false, false, false]) && !shouldEase([false, false, true]), 'when to ease');
    eq(EASE_AFTER, 3, 'run length');
    const L = LV.find(l => l.mode === 'sound' && l.pool.includes('b') && l.pool.length > 4);
    for (const r of buildRounds(L, 8, seeded(5))) {
      const e = easeRound(L, r, seeded(2)), labels = e.options.map(o => o.label);
      eq(labels.length, Math.min(3, r.options.length), 'three bubbles'); ok(labels.includes(r.target), 'answer kept');
      const mix = r.options.find(o => o.label !== r.target && ['b', 'd'].includes(o.label) && ['b', 'd'].includes(r.target));
      if (mix) ok(labels.includes(mix.label), 'mix-up kept');
    }
    const M = level('blend'), r = buildRounds(M, 1, seeded(3))[0], e = easeRound(M, r, seeded(1));
    eq(e.options.length, 2, 'two pictures'); ok(e.options.some(o => o.w === r.target.w), 'answer kept');
    const S = level('sort'); eq(easeRound(S, S.items[0]), S.items[0], 'sorting unchanged');
  }],

  // ---- compressed recordings (#27b)
  ['codec padding: silence at the start beyond 40 ms is skipped; a normal start is left alone', () => {
    const rate = 22050, clip = (lead, len = 0.3) => Float32Array.from({ length: Math.round((lead + len) * rate) }, (_, i) => i < lead * rate ? 0 : 0.3);
    ok(Math.abs(codecOffset(clip(0.135), rate) - (0.135 - KEEP_LEAD)) < 0.001, 'padded clip');
    eq(codecOffset(clip(0.005), rate), 0, 'clip that starts on time');
    eq(codecOffset(clip(0), rate), 0, 'clip with no lead-in');
  }],

  // ---- grown-up gate (#18)
  ['gate: a single digit times a teen, checked exactly', () => {
    const rng = seeded(11);
    for (let i = 0; i < 200; i++) {
      const q = gateQuestion(rng);
      ok(q.a >= 3 && q.a <= 9 && q.b >= 12 && q.b <= 19 && q.answer === q.a * q.b, `odd sum ${q.a} × ${q.b} = ${q.answer}`);
    }
    const q = { a: 6, b: 13, answer: 78 };
    ok(gateOk(q, '78'), 'right answer'); ok(!gateOk(q, '87'), 'wrong answer'); ok(!gateOk(q, ''), 'empty');
  }],

  // ---- showing the word after the answer (#34)
  ['spell: every word\'s letters line up with its sounds', () => {
    for (const w of Object.keys(WORDS)) { const sp = spell(w); ok(sp && sp.map(x => x.t).join('') === w, `"${w}" doesn't line up with ${WORDS[w]}`); }
    eq(spell('cake').map(x => [x.t, x.g]), [['c', 'c'], ['a', 'a_e'], ['k', 'k'], ['e', 'a_e']], 'cake (split e)');
    eq(spell('rose').map(x => x.t), ['r', 'o', 's', 'e'], 'rose (z spelled s)');
    eq(spell('sock').map(x => x.t), ['s', 'o', 'ck'], 'sock'); eq(spell('nope'), null, 'unknown word');
  }],
  ['reveal: lights up the sound that was asked about', () => {
    const on = rv => rv.words.map(ws => ws.filter(x => x.on).map(x => x.t).join('')).join(' ');
    const start = LV.find(l => l.kind === 'sort' && l.ask !== 'has'), has = LV.find(l => l.kind === 'sort' && l.ask === 'has');
    for (const it of start.items) eq(on(revealFor(start, it)), start.bins[it.bin], `${it.w} starts with`);
    for (const it of has.items) ok(on(revealFor(has, it)).length > 0, `${it.w}: nothing lit for "${has.bins[it.bin]}"`);
    const S = level('sounds'); eq(on(revealFor(S, { target: 's' })), 's', 'letter sound keyword');
    const R = LV.find(l => l.mode === 'rhyme'); eq(on(revealFor(R, { target: { cue: 'fun', w: 'sun' } })), 'un un', 'rhyme ending');
    eq(on(revealFor(level('blend'), { target: { w: 'cat' } })), '', 'blend: nothing lit until the sounds play');
    eq(on(revealFor(level('sight'), { target: 'said' })), 'aid', 'sight words: the tricky letters (d isn\'t taught yet in Word pop 1)'); eq(revealFor(level('names'), { target: 'b' }), null, 'letter names');
  }],
  ['reveal: Blend it praise cues each sound, then the whole word; later rounds just the word', () => {
    const B = level('blend'), r = { target: { w: 'cat' } };
    eq(praiseParts(B, r, { n: 0 }).filter(p => p && p.cue !== undefined).map(p => p.cue), [0, 1, 2, 'all'], 'early rounds');
    eq(praiseParts(B, r, { n: FULL_PRAISE_ROUNDS }).filter(p => p && p.cue !== undefined).map(p => p.cue), ['all'], 'later rounds');
  }],

  // ---- wrong answers that would confuse (first group of testers' notes)
  ['wrong answers never make the same sound as the right one (c / k / ck)', () => {
    let checked = 0;
    for (const L of LV.filter(l => l.kind === 'pop' && l.mode === 'sound'))
      for (const r of buildRounds(L, 8, seeded(L.n))) for (const o of r.options) if (o.label !== r.target) {
        ok(GRAPHEMES[o.label].clip !== GRAPHEMES[r.target].clip, `level ${L.n}: "${o.label}" offered against "${r.target}" (same sound)`); checked++;
      }
    const L = LV.find(l => l.mode === 'sound' && l.pool.includes('ck'));
    for (let k = 1; k < 30; k++) { const labels = buildRounds(L, 8, seeded(k)).filter(r => r.target === 'c').flatMap(r => r.options.map(o => o.label));
      ok(!labels.includes('k') && !labels.includes('ck'), `c offered with k or ck: ${labels.join(' ')}`); }
    ok(checked > 100, 'too few options checked');
  }],
  ['pictures likely to be misnamed are never wrong answers', () => {
    const unclear = Object.keys(PICTURE_FLAGS).filter(w => PICTURE_FLAGS[w][0] === 'high');
    ok(unclear.includes('nap') && unclear.every(w => !OPTION_WORDS.includes(w)), 'unclear pictures in the option list');
    for (const L of LV.filter(l => l.mode === 'blend' || l.mode === 'read')) for (let k = 1; k < 6; k++)
      for (const r of buildRounds(L, 8, seeded(L.n * 10 + k))) for (const o of r.options) if (o.w !== r.target.w)
        ok(!unclear.includes(o.w), `level ${L.n}: "${o.w}" offered as a wrong answer for "${r.target.w}"`);
  }],

  // ---- letter mix-ups (#17)
  ['look-alikes: before the child knows both, b and d (and the other pairs) never share a round', () => {
    let rounds = 0;
    for (const L of LV.filter(l => l.kind === 'pop' && l.mode !== 'word')) for (let k = 0; k < 6; k++) for (const r of buildRounds(L, 8, seeded(L.n * 31 + k))) {
      const labels = r.options.map(o => o.label);
      for (const a of labels) for (const b of labels) ok(!heldApart(L, a, b), `level ${L.n}: ${a} and ${b} together before both are known (${labels.join(' ')})`);
      eq(new Set(labels).size, labels.length, `level ${L.n} duplicate tiles`); rounds++;
    }
    ok(rounds > 100, 'checked enough rounds');
    const N = LV.find(l => l.mode === 'name' && l.pool.includes('i') && l.pool.includes('l'));
    if (N) ok(heldApart(N, 'i', 'l') && !heldApart(level('sound'), 'i', 'l'), 'capital I and small l are look-alikes among letter names only');
  }],
  ['look-alikes: once the child knows both, the mix-up is always among the tiles', () => {
    let seen = 0;
    for (const L of LV.filter(l => l.kind === 'pop' && l.mode !== 'word')) {
      const taught = new Set(LV.filter(l => l.type === L.type && l.n <= L.n).flatMap(l => l.pool));
      const all = [...taught].reduce((st, x) => knownAll(st, keyOf(L, x)), {});
      for (const r of buildRounds(L, 8, seeded(L.n), all)) {
        const mix = mixUpFor(L, r.target, all), labels = r.options.map(o => o.label);
        if (mix) { ok(taught.has(mix), `level ${L.n}: ${mix} offered before it's taught`); ok(labels.includes(mix), `level ${L.n}: ${r.target} without ${mix}: ${labels.join(' ')}`); seen++; }
      }
      for (const t of L.pool) eq(mixUpFor(L, t), null, `level ${L.n}: ${t}'s mix-up offered before both are known`);
    }
    ok(seen > 0, 'no level ever offered a mix-up once both were known');
  }],
  ['look-alikes: words one look-alike letter apart (pin / pen) wait until both sounds are known', () => {
    ok(wordsHeldApart('pin', 'pen') && wordsHeldApart('bug', 'dug') && wordsHeldApart('map', 'nap') && !wordsHeldApart('pin', 'pan') && !wordsHeldApart('pin', 'pig'), 'which pairs');
    const both = knownAll(knownAll({}, 'sound:e'), 'sound:i');
    ok(!wordsHeldApart('pin', 'pen', both), 'once e and i are both known, pin and pen can meet');
    for (const w of PICTURE_WORDS) for (const x of nearOptions(w, 7, seeded(w.length))) ok(!wordsHeldApart(w, x), `"${w}" shown with "${x}" before both sounds are known`);
  }],
  ['mix-ups: words one confusable sound apart count as closer (pin / pen)', () => {
    ok(soundSimilarity('pin', 'pen') > soundSimilarity('pin', 'pan'), 'pin/pen vs pin/pan');
    for (const [a, b] of CONFUSIONS) { ok(confusedWith(a).includes(b) && confusedWith(b).includes(a), `${a}/${b} both ways`); }
  }],

  // ---- speech
  ['prompts: first round announces the level; sort asks start vs has', () => {
    const L = level('blend'), r = buildRounds(L, 1, seeded(1))[0];
    ok(prompt(L, r, true)[0].startsWith(`Level ${L.n}.`), 'announcement');
    ok(!String(prompt(L, r, false)[0]).startsWith('Level'), 'no announcement after the first round');
    const start = LV.find(l => l.type === 'sort' && l.ask === 'start'), has = LV.find(l => l.type === 'sort' && l.ask === 'has');
    ok(prompt(start, start.items[0], false).includes('Does it start with'), 'start question');
    ok(prompt(has, has.items[0], false).includes('Does it have'), 'has question');
  }],
  ['prompts: every speech sound uses a known recording', () => {
    for (const L of LV) for (const r of buildRounds(L, 4, seeded(L.n)))
      for (const p of prompt(L, r, true)) if (p && p.clip) ok(/^[a-z-]+$/.test(p.clip), `level ${L.n}: odd clip "${p.clip}"`);
  }],
  // ---- recordings for words and lines (script.js)
  ['recordings: every word and line the game can say has a slot in the recording list', () => {
    const known = id => SOUND_IDS.has(id) || SCRIPT_IDS.has(id);
    const check = (parts, where) => { for (const p of parts) if (typeof p !== 'number') {
      const id = typeof p === 'string' ? sayId(p) : p.clip;
      ok(id && known(id), `${where}: "${p.t ?? p}" (${id}) has no recording slot`);
    } };
    for (const L of LV) {
      const rounds = buildRounds(L, 8, seeded(L.n));
      rounds.forEach((r, n) => {
        check(prompt(L, r, n === 0, n), `level ${L.n} prompt`);
        check(praiseParts(L, r, { n }), `level ${L.n} praise`);
        check(modelParts(L, r), `level ${L.n} answer`);
        const wrong = L.kind === 'sort' ? [1 - r.bin] : r.options.filter(o => !isRight(L, r, o));
        for (const o of wrong) check(missParts(L, r, o), `level ${L.n} wrong tap`);
      });
      check(finishParts(L, { stageDone: true, rest: true }), `level ${L.n} finish`);
      check(finishParts(L, { again: true }), `level ${L.n} finish`);
    }
    check([TRY_AGAIN, PRACTICE_LINE, LOCKED], 'fixed lines');
    check(heroParts(0), 'map'); check(heroParts(-1), 'map');
  }],
  ['recordings: every sight word and picture word has a slot, and ids are unique and file-safe', () => {
    for (const w of [...FRY, ...Object.keys(WORDS), ...Object.keys(PICS)]) ok(SCRIPT_IDS.has(wordId(w)), `"${w}" has no slot`);
    eq(SCRIPT_IDS.size, SCRIPT.length, 'unique ids');
    for (const c of SCRIPT) ok(/^(word|say)-[a-z0-9]+(-[a-z0-9]+)*$/.test(c.id), `odd id "${c.id}"`);
    const texts = new Map(); for (const c of SCRIPT) { ok(!texts.has(c.id) || texts.get(c.id) === c.text, `"${c.text}" and "${texts.get(c.id)}" share ${c.id}`); texts.set(c.id, c.text); }
    eq([slug("Let's practise this one again."), wordId('I'), wordId("don't")], ['lets-practise-this-one-again', 'word-i', 'word-dont'], 'slugs');
  }],
  ['find-the-word lists: every word is readable with the sounds taught by some stage', () => {
    for (const w of Object.keys(WORDS)) ok(wordStage(w) >= 0, `"${w}" uses a sound no stage teaches`);
    ok(Object.keys(WORDS).filter(w => !PICS[w]).length >= 150, 'fewer than 150 words without pictures');
  }],
  ['recordings: lines are reusable (words are said separately), so the script stays small', () => {
    const lines = SCRIPT.filter(c => c.kind === 'line');
    ok(lines.length <= 45, `${lines.length} instruction lines: is a word baked into a sentence?`);
    for (const c of lines) for (const w of PICTURE_WORDS) ok(!new RegExp(`\\b${w}\\b`, 'i').test(c.text) || ['can', 'tap', 'it'].includes(w), `"${c.text}" contains the word "${w}"`);
    eq(BATCHES.length, STAGES.length, 'one batch per stage');
    ok(BATCHES.every(b => b.clips.length), 'no empty batch');
  }],
  ['sound it out: one sound per letter group, never the whole word', () => {
    const parts = soundOutParts('ship').filter(p => typeof p === 'object');
    eq(parts.map(p => p.clip), ['sh', 'i-short', 'p'], 'ship sounds');
    ok(!soundOutParts('ship').some(p => p === 'ship' || p.t === 'ship'), 'said the word');
  }],

  // ---- progress
  ['unlocking: level 1 always open; the next opens when the one before is done', () => {
    ok(unlocked(0, none), 'level 1');
    ok(!unlocked(1, none), 'level 2 locked at start');
    const d = none.slice(); d[0] = true;
    ok(unlocked(1, d) && !unlocked(2, d), 'after level 1');
    ok(unlocked(20, none, true), 'unlock all');
  }],
  ['next level and stage completion', () => {
    eq(nextLevel(none), 0, 'fresh start');
    const d = LV.map(l => l.stage === 0);
    eq(nextLevel(d), STAGES[1].first, 'after stage 1');
    ok(stageComplete(0, d) && !stageComplete(1, d), 'stage complete');
    eq(nextLevel(LV.map(() => true)), -1, 'all done');
  }],
  ['map shows the next level\'s stage, or the stage picked', () => {
    eq(mapStageFor(none), 0, 'fresh');
    eq(mapStageFor(LV.map(l => l.stage <= 1)), 2, 'after two stages');
    eq(mapStageFor(none, 4), 4, 'picked');
    eq(mapStageFor(LV.map(() => true)), STAGES.length - 1, 'all done');
  }],
  // ---- bands
  ['bands: Kindergarten is stages 1–4, Grade 1 stages 5–7; Grade 2 plays Grade 1 until it has levels', () => {
    eq(WORD_BANDS, ['k', 'g1'], 'bands with levels');
    eq(STAGES.map(s => s.band), ['k', 'k', 'k', 'k', 'g1', 'g1', 'g1'], 'stage bands');
    ok(LV.every(l => l.band === STAGES[l.stage].band), 'levels carry their stage\'s band');
    eq(playBand('g2'), 'g1', 'grade 2 plays grade 1'); eq(playBand('k'), 'k', 'k'); eq(playBand('nonsense'), 'k', 'unknown plays K');
    eq(bandStages('k'), [0, 1, 2, 3], 'K map'); eq(bandStages('g1'), [0, 1, 2, 3, 4, 5, 6], 'grade 1 map keeps the earlier stages');
    eq(bandLevels('g1')[0], STAGES[4].first, 'grade 1 starts at stage 5');
    eq(bandLevels('k').length + bandLevels('g1').length, LV.length, 'every level in one band');
  }],
  ['bands: Grade 1 starts open at stage 5 with the earlier stages open to replay; Kindergarten hides the rest', () => {
    const g1 = STAGES[4].first;
    ok(unlocked(g1, none, false, 'g1') && !unlocked(g1 + 1, none, false, 'g1'), 'grade 1: stage 5 opens first, then one after another');
    ok(unlocked(0, none, false, 'g1') && unlocked(g1 - 1, none, false, 'g1'), 'grade 1: earlier stages open');
    ok(unlocked(0, none, false, 'k') && !unlocked(1, none, false, 'k'), 'K: as before');
    const allK = LV.map(l => l.band === 'k');
    ok(!unlocked(g1, allK, false, 'k'), 'K: stage 5 stays closed even with K finished');
    ok(unlocked(g1, allK), 'no band: one path, as before');
    eq(nextLevel(none, 'g1'), g1, 'grade 1 next'); eq(nextLevel(allK, 'k'), -1, 'K finished'); eq(nextLevel(allK), g1, 'no band');
    eq(mapStageFor(none, null, 'g1'), 4, 'grade 1 map opens on stage 5');
    eq(mapStageFor(allK, null, 'k'), 3, 'K finished: its last stage'); eq(mapStageFor(none, 5, 'k'), 0, 'K: a hidden stage can\'t be picked');
    eq(mapStageFor(none, 1, 'g1'), 1, 'grade 1: an earlier stage can be picked');
  }],
  ['bands: the next band is suggested when a band is finished and most of it is known', () => {
    const allK = LV.map(l => l.band === 'k'), items = [...new Set(bandLevels('k').flatMap(i => levelItems(LV[i])))];
    const knowAll = Object.fromEntries(items.map(k => [k, [{ day: '2026-12-01', ok: true }, { day: '2026-12-02', ok: true }, { day: '2026-12-02', ok: true }]]));
    ok(items.every(k => isMastered(knowAll[k])), 'set up: all known');
    const p = bandProgress('k', allK, knowAll);
    ok(p.ready && p.levelsDone === p.levelCount && p.known === p.items, 'K finished and known');
    ok(!bandProgress('k', none, knowAll).ready, 'not when levels are left');
    ok(!bandProgress('k', allK, {}).ready, 'not when little is known');
    ok(!bandProgress('g1', LV.map(() => true), knowAll).ready, 'grade 1: no Grade 2 levels to suggest yet');
  }],
  ['saved progress: ids round-trip, and survive levels being reordered', () => {
    const d = LV.map((l, i) => i % 3 === 0);
    eq(doneFromIds(idsFromDone(d)), d, 'round trip');
    const ids = idsFromDone(d);
    eq(doneFromIds(ids.slice().reverse()), d, 'order of saved ids doesn\'t matter');
    eq(doneFromIds(['not-a-level', ...ids]), d, 'unknown ids are ignored');
  }],
  ['saved progress: old position-based saves (v2) migrate to ids', () => {
    const v2 = LV.map((l, i) => i < 7);
    eq(doneFromIds(idsFromV2(v2)), v2, 'migrated');
    eq(idsFromV2(null), [], 'nothing saved');
  }],
  ['every level has a unique id', () => {
    eq(new Set(LV.map(l => l.id)).size, LV.length, 'unique ids');
  }],

  // ---- mastery
  ['mastery: 3 first-try correct of the last 4, across 2 days', () => {
    eq(MASTERY_RULE, { correct: 3, of: 4, days: 2 }, 'rule');
    const a = (day, ok) => ({ day, ok });
    ok(!isMastered([a('d1', true), a('d1', true), a('d1', true)]), 'three right on one day is not enough');
    ok(isMastered([a('d1', true), a('d1', true), a('d2', true)]), 'three right over two days');
    ok(isMastered([a('d1', true), a('d1', false), a('d2', true), a('d2', true)]), 'one slip in the last four is fine');
    ok(!isMastered([a('d1', true), a('d1', false), a('d2', false), a('d2', true)]), 'two slips is not');
    ok(!isMastered([a('d1', true), a('d1', true), a('d2', true), a('d3', false), a('d3', false)]), 'only the last four count');
    ok(!isMastered([]), 'no attempts');
  }],
  ['mastery: recordAttempt keeps a short history and never changes the old store', () => {
    let st = {};
    for (let i = 0; i < 12; i++) st = recordAttempt(st, 'blend:cat', i % 2 === 0, `d${i}`);
    eq(st['blend:cat'].length, 8, 'keeps the last 8');
    const before = JSON.stringify(st), after = recordAttempt(st, 'blend:cat', true, 'd99');
    eq(JSON.stringify(st), before, 'old store untouched');
    ok(after['blend:cat'].at(-1).day === 'd99', 'new attempt added');
  }],
  ['mastery: every round has a key: one of its level\'s items, or (review rounds) an earlier level\'s', () => {
    for (const L of LV) {
      const items = new Set(levelItems(L)), review = new Set(reviewItems(L));
      for (const r of buildRounds(L, 8, seeded(L.n))) {
        if (r.review) ok(review.has(r.target.w ?? r.target), `level ${L.n}: review item ${itemKey(L, r)} isn't from an earlier level`);
        else ok(items.has(itemKey(L, r)), `level ${L.n}: ${itemKey(L, r)} not in its items`);
      }
    }
  }],
  ['mastery: keys say what was practised', () => {
    eq(itemKey(level('sounds'), { target: 'sh' }), 'sound:sh', 'sound');
    eq(itemKey(level('sight'), { target: 'said' }), 'word:said', 'sight word');
    eq(itemKey(level('blend'), { target: { w: 'cat' } }), 'blend:cat', 'blend');
    eq(itemKey(level('sort'), { w: 'sock', bin: 0 }), 'sort:sock', 'sort');
  }],
  ['mastery: masteredIn counts only that level\'s mastered items', () => {
    const L = level('blend'), [w1, w2] = L.words;
    let st = {};
    for (const day of ['d1', 'd1', 'd2']) st = recordAttempt(st, `blend:${w1}`, true, day);
    st = recordAttempt(st, `blend:${w2}`, true, 'd1');
    eq(masteredIn(L, st), [`blend:${w1}`], 'mastered');
  }],
  ['today() gives a calendar date', () => ok(/^\d{4}-\d{2}-\d{2}$/.test(today()), today())],

  // ---- coverage and review
  ['coverage: never-seen items come first, so repeated plays work through the whole list', () => {
    const L = LV.find(l => l.type === 'sight' && l.pool.length >= 40);
    let st = {}, seen = new Set(), plays = 0;
    while (seen.size < L.pool.length && plays < 20) {
      for (const r of buildRounds(L, 8, seeded(100 + plays), st)) if (!r.review) { seen.add(r.target); st = recordAttempt(st, `word:${r.target}`, true, 'd1'); }
      plays++;
    }
    const own = 8 - reviewCount(L, 8);
    eq(plays, Math.ceil(L.pool.length / own), `plays to see all ${L.pool.length} words (${own} new per play)`);
  }],
  ['coverage: still-learning items come before mastered ones', () => {
    const items = ['a', 'b', 'c', 'd'], key = x => `word:${x}`;
    let st = {};
    for (const day of ['d1', 'd1', 'd2']) st = recordAttempt(st, 'word:a', true, day);   // a mastered
    st = recordAttempt(st, 'word:b', false, 'd1'); st = recordAttempt(st, 'word:c', false, 'd1'); st = recordAttempt(st, 'word:d', false, 'd1');
    ok(!pickTargets(items, key, 3, st, seeded(2)).includes('a'), 'mastered item picked while others still need practice');
  }],
  ['coverage: short lists still fill every round', () => {
    eq(pickTargets(['x', 'y'], x => x, 5, {}, seeded(1)).length, 5, 'rounds');
  }],
  ['review: later levels mix in 2 of 8 rounds from earlier levels; the first level of a kind has none', () => {
    eq(reviewCount(LV.find(l => l.type === 'sounds'), 8), 0, 'first letter-sounds level');
    const later = LV.filter(l => l.type === 'sounds')[2];
    eq(reviewCount(later, 8), 2, 'third letter-sounds level');
    eq(buildRounds(later, 8, seeded(3)).filter(r => r.review).length, 2, 'review rounds in a play');
    eq(reviewCount(LV.find(l => l.type === 'sort'), 8), 0, 'sorts don\'t review');
  }],
  ['review: picks words the child is still learning first', () => {
    const L = LV.filter(l => l.type === 'blend')[2], earlier = reviewItems(L);
    let st = {}; st = recordAttempt(st, `blend:${earlier[0]}`, false, 'd1');
    ok(buildRounds(L, 8, seeded(7), st).some(r => r.review && r.target.w === earlier[0]), `"${earlier[0]}" (still learning) wasn't reviewed`);
  }],
  ['review: review words are decodable at the current stage, with valid options', () => {
    for (const L of LV.filter(l => l.mode === 'blend' || l.mode === 'read')) {
      const pool = decodableBy(L.stage);
      for (const r of buildRounds(L, 8, seeded(L.n)).filter(r => r.review)) {
        ok(pool.includes(r.target.w), `level ${L.n}: review word "${r.target.w}" not decodable`);
        eq(new Set(r.options.map(o => o.w)).size, 3, `level ${L.n} options`);
      }
    }
  }],

  // ---- session length
  ['session: a break is suggested once the chosen minutes have passed; 0 turns it off', () => {
    ok(SESSION_CHOICES.includes(15), '15 minutes is a choice');
    ok(!sessionOver(0, 14 * 60000, 15), '14 of 15 minutes');
    ok(sessionOver(0, 15 * 60000, 15), '15 of 15 minutes');
    ok(!sessionOver(0, 60 * 60000, 0), 'off');
    ok(!sessionOver(null, 99 * 60000, 15), 'no session started');
  }],

  // ---- feedback
  ['feedback: answer shown after 2 misses, or 1 in a sort', () => {
    eq(modelAfter(level('blend')), 2, 'blend'); eq(modelAfter(level('sight')), 2, 'sight'); eq(modelAfter(level('sort')), 1, 'sort');
  }],
  ['feedback: showing the answer names it', () => {
    const B = level('blend'); ok(modelParts(B, { target: { w: 'cat' } }).some(p => p.t && p.t.includes('cat')), 'blend names the word');
    const S = level('sounds'); ok(modelParts(S, { target: 'm' }).some(p => p.clip === 'm'), 'sound plays the sound');
    const T = level('sort'); ok(modelParts(T, T.items[0]).some(p => p.clip === GRAPHEMES[T.bins[T.items[0].bin]].clip), 'sort plays the right sound');
  }],
  ['feedback: praise says what was right; "You know that one now" only when newly mastered', () => {
    const S = level('sounds');
    ok(praiseParts(S, { target: 'sh' }).some(p => p.clip === 'sh'), 'sound praise plays the sound');
    ok(!praiseParts(S, { target: 'sh' }).includes('You know that one now!'), 'no mastery news by default');
    ok(praiseParts(S, { target: 'sh' }, { mastered: true }).includes('You know that one now!'), 'mastery news');
    eq(praiseParts(S, { target: 'sh' }, { modelled: true }), ["That's it."], 'after the answer was shown');
    ok(praiseParts(level('sight'), { target: 'said' }).some(p => p.t === 'said'), 'sight word praise says the word');
  }],
  ['feedback: after the first few rounds, sort praise is just "Yes!"; letter sounds and names say the sound and its example every time', () => {
    const S = level('sounds'), N = level('names'), T = level('sort');
    const said = parts => parts.filter(p => typeof p !== 'number').map(p => typeof p === 'string' ? p : p.clip);
    for (const n of [0, FULL_PRAISE_ROUNDS, 9]) {
      eq(said(praiseParts(S, { target: 's' }, { n })), ['Yes! That says', GRAPHEMES.s.clip, 'like in', 'word-sun'], `sound praise, round ${n + 1} (decided 2026-12-03)`);
      ok(said(praiseParts(N, { target: N.pool[0] }, { n })).some(x => Object.values(LIKE).includes(x)), `name praise has its example, round ${n + 1}`);
    }
    eq(said(praiseParts(S, { target: 'ck' })).slice(2), ['like at the end of', 'word-duck'], 'ck: like at the end of duck');
    eq(praiseParts(T, T.items[0], { n: FULL_PRAISE_ROUNDS }), ['Yes!'], 'later sort praise');
    ok(praiseParts(S, { target: 'sh' }, { n: 7, mastered: true }).includes('You know that one now!'), 'mastery news still said');
  }],
  ['example words: "like in" when the word starts with the sound, else where the sound is (decided 2026-12-03)', () => {
    const at = g => likeParts(g)[0];
    eq([at('s'), at('ck'), at('ll'), at('x'), at('ng'), at('ee'), at('ai'), at('a_e'), at('oo')],
      ['like in', 'like at the end of', 'like at the end of', 'like at the end of', 'like at the end of', 'like at the end of', 'like in the middle of', 'like in the middle of', 'like in the middle of'], 'where');
    for (const [g, v] of Object.entries(GRAPHEMES)) if (v.ex) {
      const p = likeParts(g); eq(p[1].clip, wordId(v.ex), `${g}: its example word`);
      ok(v.ex.startsWith(g) === (p[0] === 'like in'), `${g}: "${p[0]} ${v.ex}"`);
    }
    for (const L of LV.filter(l => l.type === 'sounds')) for (const g of L.pool) {
      const q = prompt(L, { target: g }, false); ok(q.includes(likeParts(g)[0]), `level ${L.n}: the question for ${g} says where`);
    }
  }],
  ['heart words are explained in heart-word levels, and only there', () => {
    const hearts = LV.filter(isHeartLevel);
    ok(hearts.length && hearts.every(l => l.kind === 'pop' && l.mode === 'word'), 'Word pop levels');
    ok(!LV.filter(l => !isHeartLevel(l)).some(l => l.mode === 'word' && l.kind === 'pop'), 'no other level');
    ok(SCRIPT.some(c => c.text === HEART_LINE), 'the line is in the recording script');
  }],
  ['prompts: the sorting question is always asked in full, in every round (level 8 "Yes! mmmm")', () => {
    for (const T of LV.filter(l => l.kind === 'sort')) for (const n of [0, 1, 2, 5, 9]) {
      const q = prompt(T, T.items[0], false, n);
      ok(q.includes(T.ask === 'has' ? 'Does it have' : 'Does it start with'), `level ${T.n}, round ${n + 1}: question shortened`);
      eq(q.filter(p => p.clip && !p.clip.startsWith('word-')).length, 2, `level ${T.n}: both sounds`);
    }
  }],
  ['prompts: sight words are said on their own, slowly, twice', () => {
    const words = prompt(level('sight'), { target: 'are' }, false).filter(p => p.t === 'are');
    eq(words.length, 2, 'times said');
    ok(words.every(p => p.rate <= 0.6), 'slow');
  }],
  ['sight levels are called Word pop 1, 2, 3…', () => {
    const sight = LV.filter(l => l.type === 'sight');
    sight.forEach((l, i) => ok(l.title === `Word pop ${i + 1}` || (i === sight.length - 1 && l.title === 'Word boss'), `level ${l.n}: "${l.title}"`));
  }],
  ['practice rounds: a short level plays each item once, with no filler rounds', () => {
    for (const L of LV.filter(l => (l.kind === 'pop' || l.mode === 'blend' || l.mode === 'read'))) {
      const rounds = buildRounds(L, 8, seeded(L.n)), own = L.kind === 'pop' ? L.pool : L.words;
      const first = rounds.filter(r => !r.review).map(r => r.target.w ?? r.target);
      ok(rounds.length <= 8, `level ${L.n}: ${rounds.length} rounds`);
      ok(rounds.every(r => !r.practice), `level ${L.n}: no practice rounds before the level is played`);
      eq(new Set(first).size, first.length, `level ${L.n}: no repeats`);
      if (own.length < 8 - reviewCount(L, 8)) eq(first.length, own.length, `level ${L.n}: every item once`);
      else eq(rounds.length, 8, `level ${L.n}: a full level`);
    }
    eq(buildRounds(LV[0], 8, seeded(1)).length, LV[0].pool.length, 'level 1: one round per letter');
  }],
  ['practice rounds: each item missed first time comes back once, at the end, never twice in a row', () => {
    const L = level('sounds'), rounds = buildRounds(L, 8, seeded(4)), t = rounds.map(r => r.target), last = t.at(-1);
    eq(practiceRounds(L, rounds, [], seeded(1)).length, 0, 'nothing missed, no practice');
    const p = practiceRounds(L, rounds, [t[1], t[2], t[1]], seeded(2));
    eq(p.map(r => r.target).join(' '), `${t[1]} ${t[2]}`, 'each missed item once, in order');
    ok(p.every(r => r.practice && !r.review), 'marked as practice');
    ok(p.every(r => r.options.some(o => o.label === r.target)), 'the answer is a choice');
    eq(practiceRounds(L, rounds, [last, t[0]], seeded(3)).map(r => r.target).join(' '), `${t[0]} ${last}`, 'not the round just played first');
    eq(practiceRounds(L, rounds, [last], seeded(3)).map(r => r.target).join(' '), last, 'the only miss still comes back');
    eq(PRACTICE_LINE, "Now let's practise the tricky ones.", 'the line Number Path says (recorded once for both)');
  }],
  ['practice rounds: every kind of level can bring back a miss (words, sorting, rhymes, review items)', () => {
    for (const L of LV) {
      const rounds = buildRounds(L, 8, seeded(L.n)), r = rounds[0];
      const miss = r.target?.w ?? r.target ?? r.w;
      const [p] = practiceRounds(L, rounds, [miss], seeded(L.n));
      ok(p && p.practice, `level ${L.n} (${L.kind} ${L.mode || ''}): no practice round for "${miss}"`);
      eq(p.target?.w ?? p.target ?? p.w, miss, `level ${L.n}: the missed item`);
      if (L.kind === 'sort') eq(p.bin, r.bin, `level ${L.n}: same bin`);
      else ok(p.options.some(o => isRight(L, p, o)), `level ${L.n}: the answer is a choice`);
    }
  }],
  ['feedback: practise again below half right first time', () => {
    ok(shouldPractiseAgain([false, false, true]), '1 of 3');
    ok(!shouldPractiseAgain([true, false]), '1 of 2 is half, not under');
    ok(!shouldPractiseAgain([true, true, false]), '2 of 3');
    ok(!shouldPractiseAgain([]), 'nothing played');
  }],

  // ---- layout
  ['layoutFor picks the right layout for common screens', () => {
    eq(layoutFor(1180, 820), 'wide', 'iPad landscape');
    eq(layoutFor(1440, 900), 'wide', 'laptop');
    eq(layoutFor(820, 1180), 'tablet-portrait', 'iPad portrait');
    eq(layoutFor(390, 844), 'phone', 'iPhone portrait');
    eq(layoutFor(844, 390), 'phone-landscape', 'iPhone landscape');
  }],
  ['map stops stay inside the map in every layout', () => {
    for (const [down, phone] of [[false, false], [true, false], [true, true]])
      for (let n = 1; n <= 7; n++) for (const [x, y] of stagePos(n, down, phone)) ok(x >= 5 && x <= 95 && y >= 5 && y <= 95, `n=${n} down=${down}: ${x},${y}`);
  }],

  // ---- the content check catches mistakes (each test breaks one thing on a copy)
  ['content check: current content passes', () => eq(coverage(), [], 'problems')],
  ['content check catches a word using a sound not taught yet', () => {
    const levels = clone(LEVELS); levels.find(l => l.type === 'blend').words.push('ship');
    ok(coverage({ levels }).some(p => p.includes('"ship" uses "sh"')), 'not caught');
  }],
  ['content check catches a word with no picture', () => {
    const pics = { ...PICS }; delete pics.cat;
    ok(coverage({ pics }).some(p => p.includes('no picture for "cat"')), 'not caught');
  }],
  ['content check catches a letter that is never taught', () => {
    const levels = clone(LEVELS).map(l => l.type === 'sounds' ? { ...l, pool: l.pool.filter(g => g !== 'z') } : l);
    ok(coverage({ levels }).some(p => p.includes('teaches "z"')), 'not caught');
  }],
  ['content check catches a bin picture repeated as a picture to sort', () => {
    const levels = clone(LEVELS); levels.find(l => l.type === 'sort').items.push({ w: 'sun', bin: 0 });
    ok(coverage({ levels }).some(p => p.includes('"sun" is both')), 'not caught');
  }],
  ['content check catches duplicate level ids', () => {
    const levels = clone(LEVELS); levels[1].id = levels[0].id;
    ok(coverage({ levels }).some(p => p.includes('used more than once')), 'not caught');
  }],
  ['content check catches a word with an unknown sound', () => {
    const words = { ...WORDS, cat: 'c a tt' };
    ok(coverage({ words }).some(p => p.includes('unknown sound "tt"')), 'not caught');
  }],
  ['content check catches a sound pointing at a missing recording', () => {
    const graphemes = { ...GRAPHEMES, s: { ...GRAPHEMES.s, clip: 'no-such-clip' } };
    ok(coverage({ graphemes }).some(p => p.includes('"no-such-clip"')), 'not caught');
  }]
];
