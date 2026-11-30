// Number Path: the screens. Rules live in engine.js (and shared/learning.js); this file only draws and talks.
// Preact + htm, vendored (vendor/README.md): no build step, edit and reload.
import { html, render, Component } from '../vendor/preact-htm.module.js';
import { LEVELS, STAGES, THINGS, range, buildRounds, practiceRounds, easeRound, isRight, levelIntro, promptParts, rightParts,
  hintFor, modelParts, finishParts, pathParts, PRACTICE_LINE, SOUND_TEST, unlocked, nextLevel, num } from './engine.js?v=dev';
import { NUMBER_WORDS } from './content.js?v=dev';
import { recordAttempt, shouldEase, MODEL_AFTER, shouldPractiseAgain, sessionOver, layoutFor, stagePos, stagePath } from '../shared/learning.js?v=dev';
import { PAL, LOCKED_STOP } from '../shared/look.js?v=dev';
import { numberScene, tidyScene } from '../shared/scenes.js?v=dev';
import { Speaker } from '../shared/audio.js?v=dev';
import { addSprite, picHref } from '../shared/pictures.js?v=dev';
import { KEYS, load, save, loadSettings } from '../shared/store.js?v=dev';

// Gameplay settings
const CONFIG = {
  rounds: 8,         // rounds per level (a level with fewer items has fewer rounds)
  thinkTime: 1.2,    // seconds after a right answer is said before the next round
  unlockAll: false   // every level open
};

// Test mode: add ?test. Nothing is saved or read from the device, every level is open, window.np has test hooks.
// Options (combine with &): level=1-13 (start there), screen=path|done, done=N (first N levels finished),
// rounds=N, think=seconds, mute (no voice; what's said is kept in np.spoken), soundcheck (show the sound card),
// session=minutes. See TESTING.md.
const Q = new URLSearchParams(location.search), TEST = Q.has('test');
const int = (k, lo, hi) => { const n = parseInt(Q.get(k), 10); return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : null; };
const T = TEST ? {
  level: int('level', 1, LEVELS.length), screen: Q.get('screen'), done: int('done', 0, LEVELS.length), rounds: int('rounds', 1, 20),
  think: Q.has('think') ? Math.max(0, parseFloat(Q.get('think')) || 0) : null, mute: Q.has('mute'), soundcheck: Q.has('soundcheck'),
  session: Q.has('session') ? Math.max(0, parseFloat(Q.get('session')) || 0) : null
} : null;

const freshRound = () => ({ answered: false, right: false, misses: 0, wrong: [], gone: [], shown: false, hint: null, tapped: [] });
const chunk = (a, n) => a.reduce((rows, x, i) => (i % n ? rows[rows.length - 1].push(x) : rows.push([x]), rows), []);
const ic = (name, style = '') => html`<i class=${`icon-${name}`} style=${style} aria-hidden="true"></i>`;
const pic = (name, cls = '') => html`<svg class="np-pic ${cls}" viewBox="0 0 40 40" aria-hidden="true"><use href=${picHref(name)} /></svg>`;

class NumberPath extends Component {
  constructor() {
    super();
    const settings = loadSettings(TEST);
    const known = id => LEVELS.some(L => L.id === id);
    const done = TEST ? LEVELS.slice(0, T.done ?? 0).map(L => L.id) : (load(KEYS.numberDone, { done: [] }).done || []).filter(known);
    this.state = {
      screen: 'path', lvl: 0, rounds: [], round: 0, rs: freshRound(), cue: -1, tries: [], missed: [], practice: false,
      done, mastery: TEST ? {} : load(KEYS.numberMastery, {}), settings, layout: layoutFor(innerWidth, innerHeight),
      soundCheck: null, finish: null, mapStage: null
    };
    this.spoken = [];
    this.run = 0; this.timer = null; this.startedAt = null;
    this.soundChecked = TEST ? !T.soundcheck : false;   // once per page load, before the first level
    this.speaker = new Speaker({
      base: 'audio/', settings: () => this.state.settings, mute: TEST && T.mute,
      onCaption: (t, clip, src) => { this.spoken.push({ t, clip, src }); if (this.spoken.length > 300) this.spoken.shift(); },
      onCue: cue => this.setState({ cue })
    });
  }

  componentDidMount() {
    addSprite();
    tidyScene();
    this.onResize = () => this.setState({ layout: layoutFor(innerWidth, innerHeight) });
    addEventListener('resize', this.onResize);
    this.detach = this.speaker.attach();
    if (!TEST) return;
    this.initTest();
    if (T.screen === 'done') this.setState({ screen: 'done', lvl: (T.level ?? 1) - 1, finish: { again: false, rest: false } });
    else if (T.level) this.start(T.level - 1);
  }
  componentWillUnmount() { this.stop(); removeEventListener('resize', this.onResize); this.detach?.(); }
  componentDidUpdate() { if (this.state.screen === 'path') tidyScene(); }

  initTest() {
    window.np = {
      LEVELS, state: () => this.state, level: () => LEVELS[this.state.lvl], round: () => this.r(), spoken: this.spoken, speaker: this.speaker,
      start: i => this.start(i), tap: v => this.choose(v), right: () => this.choose(this.r().answer), tapThing: i => this.tapThing(i),
      // A wrong answer still on screen (not already tapped or taken away)
      wrong: () => { const r = this.r(), rs = this.state.rs, w = r.choices.find(c => c !== r.answer && !rs.wrong.includes(c) && !rs.gone.includes(c)); this.choose(w); return w; },
      path: () => this.toPath(), soundOk: () => this.soundOk(), next: () => this.next(), mapStage: k => this.setState({ mapStage: k })
    };
  }

  // ---- talking -------------------------------------------------------------------------------------
  say(parts) { return this.speaker.speak(parts); }
  stop() { this.run++; clearTimeout(this.timer); this.speaker.stop(); }
  think() { return (TEST && T.think != null ? T.think : CONFIG.thinkTime) * 1000; }
  L() { return LEVELS[this.state.lvl]; }
  r() { return this.state.rounds[this.state.round]; }
  ask(first = false, lead = []) { this.say([...(first ? [...levelIntro(this.L()), 500] : []), ...lead, ...promptParts(this.L(), this.r())]); }

  // ---- playing -------------------------------------------------------------------------------------
  unlocked(i) { return TEST || unlocked(i, this.state.done, CONFIG.unlockAll); }
  start(i) {
    if (!this.unlocked(i)) return;
    if (!this.soundChecked) return this.setState({ soundCheck: { next: i, help: false } });
    this.stop();
    const L = LEVELS[i], rounds = buildRounds(L, (TEST && T.rounds) || CONFIG.rounds, Math.random, this.state.mastery);
    if (this.startedAt == null) this.startedAt = Date.now();
    this.setState({ screen: 'play', lvl: i, rounds, round: 0, rs: freshRound(), cue: -1, tries: [], missed: [], practice: false, finish: null },
      () => this.ask(true));
  }
  choose(v) {
    const s = this.state, L = this.L(), r = this.r(), rs = s.rs;
    if (!r || v === undefined || rs.right || rs.wrong.includes(v) || rs.gone.includes(v)) return;
    if (rs.shown && v !== r.answer) return;
    const ok = isRight(r, v);
    let { mastery, tries, missed } = s;
    // Only the first tap of a round counts (PRINCIPLES.md 8)
    if (!rs.answered) {
      mastery = recordAttempt(mastery, r.key, ok); save(KEYS.numberMastery, mastery, TEST);
      tries = [...tries, { ok, practice: !!r.practice }];
      if (!ok && !r.practice) missed = [...missed, r.key];
    }
    if (ok) {
      this.stop();
      const run = this.run;
      this.setState({ mastery, tries, missed, rs: { ...rs, answered: true, right: true }, cue: -1 });
      this.say(rightParts(L, r)).then(finished => {
        if (!finished || run !== this.run) return;
        this.timer = setTimeout(() => { if (run === this.run) this.next(); }, this.think());
      });
      return;
    }
    const misses = rs.misses + 1, wrong = [...rs.wrong, v];
    if (misses >= MODEL_AFTER) {
      this.setState({ mastery, tries, missed, rs: { ...rs, answered: true, misses, wrong, shown: true }, cue: -1 });
      this.say(modelParts(L, r));
      return;
    }
    // First miss: one more wrong block goes (while two or more wrong ones are left) and the scene helps
    const left = r.choices.filter(c => c !== r.answer && !wrong.includes(c) && !rs.gone.includes(c));
    const gone = left.length >= 2 ? [...rs.gone, left[Math.floor(Math.random() * left.length)]] : rs.gone;
    const hint = hintFor(L, r);
    this.setState({ mastery, tries, missed, rs: { ...rs, answered: true, misses, wrong, gone, hint }, cue: -1 });
    this.say(hint.parts);
  }
  // Tap a thing to count it: it lights up and its number is said (one number for each thing)
  tapThing(i) {
    // Builds on the latest state, so quick taps never lose a count
    let said = 0;
    this.setState(({ rs }) => {
      if (rs.right || rs.tapped.includes(i)) return null;
      said = rs.tapped.length + 1;
      return { rs: { ...rs, tapped: [...rs.tapped, i] } };
    }, () => { if (said) this.say([num(said)]); });
  }
  next() {
    const s = this.state, L = this.L();
    let rounds = s.rounds, practice = s.practice, lead = [];
    if (s.round + 1 >= rounds.length) {
      if (!practice && s.missed.length) {
        const extra = practiceRounds(L, s.missed, this.r().key, Math.random, s.mastery, this.r().thing);
        if (extra.length) { rounds = [...rounds, ...extra]; practice = true; lead = [PRACTICE_LINE, 500]; }
      }
      if (rounds === s.rounds) return this.finish();
    }
    const i = s.round + 1;
    if (shouldEase(s.tries.map(t => t.ok))) rounds = rounds.map((x, j) => j === i ? easeRound(x) : x);
    this.setState({ rounds, practice, round: i, rs: freshRound(), cue: -1 }, () => this.ask(false, lead));
  }
  finish() {
    const s = this.state, L = this.L();
    const done = s.done.includes(L.id) ? s.done : [...s.done, L.id];
    save(KEYS.numberDone, { done }, TEST);
    const again = shouldPractiseAgain(s.tries.filter(t => !t.practice).map(t => t.ok));
    const rest = sessionOver(this.startedAt, Date.now(), TEST && T.session != null ? T.session : s.settings.session);
    this.setState({ done, screen: 'done', finish: { again, rest } }, () => this.say(finishParts(L, { rest, again })));
  }
  toPath() { this.stop(); this.setState({ screen: 'path', rs: freshRound(), cue: -1, mapStage: null }); }
  mapStage() {
    if (this.state.mapStage != null) return this.state.mapStage;
    const next = nextLevel(this.state.done);
    return STAGES.findIndex(st => st.n === (next < 0 ? LEVELS[LEVELS.length - 1] : LEVELS[next]).stage);
  }

  // ---- sound check (once per page load, before the first level) ------------------------------------
  soundTest() { this.say(SOUND_TEST); }
  soundHelp() { this.setState(s => ({ soundCheck: { ...s.soundCheck, help: true } })); this.say(SOUND_TEST); }
  soundOk() { const n = this.state.soundCheck?.next ?? 0; this.soundChecked = true; this.setState({ soundCheck: null }, () => this.start(n)); }

  // ---- drawing -------------------------------------------------------------------------------------
  frame(cells) { return html`<div class="np-frame">${cells}</div>`; }
  cell(content, cls = '') { return html`<div class="np-cell ${cls}">${content}</div>`; }
  thing(i, name, lit, extra = '') {
    return html`<button class="np-thing ${lit ? 'is-lit' : ''} ${extra}" onClick=${() => this.tapThing(i)}
      aria-label=${name === 'dot' ? 'dot' : THINGS[name].one}>${pic(name)}</button>`;
  }
  countScene(r, rs, cue) {
    const lit = i => rs.right || rs.tapped.includes(i) || (rs.hint?.show === 'count' && cue >= i + 1);
    const name = r.thing || 'dot';
    if (r.show === 'things') return html`<div class="np-scene np-things">
      ${chunk(range(0, r.n - 1), 5).map(row => html`<div class="np-row">${row.map(i => this.thing(i, name, lit(i)))}</div>`)}</div>`;
    if (r.show === 'frame') return html`<div class="np-scene">${this.frame(range(0, 9).map(i => this.cell(i < r.n ? this.thing(i, name, lit(i)) : null)))}</div>`;
    return html`<div class="np-scene np-frames">
      ${[0, 10].map(base => this.frame(range(base, base + 9).map(i => this.cell(i < r.n ? this.thing(i, 'dot', lit(i)) : null))))}</div>`;
  }
  findScene(r, rs, cue) {
    const to = r.n > 10 ? 20 : 10;
    return html`<div class="np-scene np-find">
      <button class="np-listen" onClick=${() => this.ask()} aria-label="Hear the number again">${ic('ear')}</button>
      ${rs.hint?.show === 'path' && html`<div class="np-strip" aria-hidden="true">
        ${range(rs.hint.from, to).map(n => html`<span class="np-step ${cue >= n ? 'is-lit' : ''} ${cue === n ? 'is-here' : ''}">${n}</span>`)}</div>`}
    </div>`;
  }
  group(n, name, { lined = false, extraFrom = Infinity } = {}) {
    const item = i => html`<span class="np-item ${i >= extraFrom ? 'is-extra' : ''}">${pic(name)}</span>`;
    if (lined) return html`<div class="np-line">${range(0, n - 1).map(item)}</div>`;
    if (name === 'dot') return this.frame(range(0, 9).map(i => this.cell(i < n ? pic('dot') : null)));
    return html`<div class="np-things">${chunk(range(0, n - 1), 5).map(row => html`<div class="np-row">${row.map(item)}</div>`)}</div>`;
  }
  compareScene(r, rs) {
    const lined = rs.hint?.show === 'line', dots = rs.hint?.show === 'dots', name = r.thing || 'dot';
    const side = (key, n) => {
      const cls = rs.right && r.answer === key ? 'is-right' : rs.wrong.includes(key) ? 'is-wrong' : '';
      const body = r.show === 'numerals'
        ? html`<span class="np-big">${n}</span>${dots && this.group(n, 'dot')}`
        : this.group(n, name, { lined, extraFrom: lined ? Math.min(r.left, r.right) : Infinity });
      return html`<button class="np-side ${cls}" onClick=${() => this.choose(key)} aria-label=${r.show === 'numerals' ? String(n) : `${n}`}>${body}</button>`;
    };
    return html`<div class="np-scene np-compare ${lined ? 'is-lined' : ''}">${side('left', r.left)}${side('right', r.right)}</div>`;
  }
  bondScene(r, rs, cue) {
    const name = r.show === 'things' ? r.thing : 'dot', helping = rs.hint?.show === 'rest', numerals = r.show === 'numerals';
    const items = (n, kind = name, cls = () => '') => html`<div class="np-node-items">${range(0, n - 1).map(i => html`<span class="np-item ${cls(i)}">${pic(kind)}</span>`)}</div>`;
    // The whole: while helping, the part we know steps back and the rest light up as they're counted
    const wholeCls = i => !helping && !rs.right ? '' : i < r.part ? 'is-dim' : (rs.right || cue >= i - r.part + 1) ? 'is-lit' : '';
    const whole = numerals && !helping ? html`<span class="np-big">${r.whole}</span>`
      : html`${numerals && html`<span class="np-node-n">${r.whole}</span>`}${items(r.whole, name, wholeCls)}`;
    const part = numerals ? html`<span class="np-big">${r.part}</span>` : items(r.part);
    const missing = rs.right ? (numerals ? html`<span class="np-big np-found">${r.answer}</span>` : items(r.answer, name === 'dot' ? 'dot-sun' : name))
      : html`<span class="np-big np-q">?</span>`;
    return html`<div class="np-scene np-bond ${name === 'dot' ? '' : 'has-things'}">
      <div class="np-node np-whole">${whole}</div>
      <svg class="np-bond-lines" viewBox="0 0 100 24" preserveAspectRatio="none" aria-hidden="true"><path d="M50 0L24 24M50 0L76 24" /></svg>
      <div class="np-parts"><div class="np-node np-part">${part}</div><div class="np-node np-part np-missing ${rs.right ? 'is-found' : ''}">${missing}</div></div>
    </div>`;
  }
  make10Scene(r, rs, cue) {
    const helping = rs.hint?.show === 'rest';
    return html`<div class="np-scene">${this.frame(range(0, 9).map(i => {
      if (i < r.shown) return this.cell(pic('dot'));
      const k = i - r.shown + 1;
      return this.cell(rs.right ? pic('dot-sun') : null, helping && cue >= k ? 'is-lit' : 'is-empty');
    }))}</div>`;
  }
  scene(r, rs, cue) {
    if (r.type === 'count') return this.countScene(r, rs, cue);
    if (r.type === 'find') return this.findScene(r, rs, cue);
    if (r.type === 'compare') return this.compareScene(r, rs);
    if (r.type === 'bond') return this.bondScene(r, rs, cue);
    return this.make10Scene(r, rs, cue);
  }
  // Answer bubbles, the same as Word Path's: five colours, a white rim, flying in and bobbing; a right answer pops
  // with sparkles, a wrong one shakes and greys out, a taken-away one fades, a shown one glows
  bubbles(r, rs) {
    return html`<div class="np-bubbles" style=${`--n:${r.choices.length}`}>${r.choices.map((c, i) => {
      const right = rs.right && c === r.answer, bad = rs.wrong.includes(c), gone = rs.gone.includes(c), shown = rs.shown && c === r.answer;
      const col = PAL[(i + this.state.round) % PAL.length];
      const anim = right ? 'wpPop .6s cubic-bezier(.34,1.56,.64,1) forwards' : bad ? 'wpShake .5s ease-in-out'
        : shown ? 'wpGlow 1s ease-in-out infinite alternate' : `wpBob ${(2.6 + (i % 3) * 0.45).toFixed(2)}s ease-in-out ${(i * 0.37).toFixed(2)}s infinite alternate`;
      const cls = right ? 'is-right' : bad ? 'is-wrong' : gone ? 'is-gone' : shown ? 'is-shown' : '';
      return html`<div class="np-bubble-wrap" key=${`${this.state.round}-${i}`} style=${`animation-delay:${(i * 0.14).toFixed(2)}s;pointer-events:${gone ? 'none' : 'auto'}`}>
        ${right && html`<span class="np-ring" style=${`border-color:${col.bg}`}></span>`}
        ${right && range(0, 7).map(k => { const a = k / 8 * Math.PI * 2; return html`<span class="np-spark" style=${`background:${PAL[k % 5].bg};--dx:${Math.round(Math.cos(a) * 110)}px;--dy:${Math.round(Math.sin(a) * 110)}px`}></span>`; })}
        <button class=${`ll-bubble np-block ${cls}`} onClick=${() => this.choose(c)} aria-label=${String(c)}
          style=${`background:${bad ? '#E6E1EE' : col.bg};color:${bad ? '#9A93AE' : col.fg};box-shadow:0 9px 0 ${bad ? '#CFC8DB' : col.sh}${shown ? ', 0 0 0 10px #FFC23C' : ''};opacity:${gone ? 0.12 : 1};animation:${anim}`}>${c}</button>
      </div>`;
    })}</div>`;
  }
  // The card under a right answer: the number, its word and what it means, together (show and say together)
  card(L, r) {
    const n = x => html`<b class="np-card-n">${x}</b>`, w = t => html`<span>${t}</span>`;
    let parts;
    if (r.type === 'count') parts = r.n > 10 ? [n(10), w('and'), n(r.n - 10), w('make'), n(r.n)] : [n(r.n), w(`${NUMBER_WORDS[r.n]} ${r.thing ? (r.n === 1 ? THINGS[r.thing].one : THINGS[r.thing].many) : 'dots'}`)];
    else if (r.type === 'find') parts = [n(r.n), w(NUMBER_WORDS[r.n])];
    else if (r.type === 'make10') parts = [n(r.shown), w('and'), n(r.answer), w('make'), n(10)];
    else parts = rightParts(L, r).filter(p => typeof p !== 'number').map(p => typeof p === 'string' ? w(p) : p.clip?.startsWith('num-') ? n(parseInt(p.clip.slice(4), 10)) : w(p.t));
    return html`<div class="np-card" aria-live="polite">${parts}</div>`;
  }

  // The path: Word Path's map, one stage at a time, with the next level in a "Next up" card
  pathView() {
    const { done, layout } = this.state, next = nextLevel(done), ms = this.mapStage(), st = STAGES[ms];
    const down = layout === 'phone' || layout === 'tablet-portrait', phone = layout === 'phone';
    const levels = LEVELS.filter(L => L.stage === st.n), pos = stagePos(levels.length, down, phone);
    const stops = levels.map((L, k) => {
      const i = L.n - 1, open = this.unlocked(i), isDone = done.includes(L.id), cur = i === next, col = open ? PAL[i % 5] : LOCKED_STOP;
      return { L, i, open, isDone, cur, col, x: pos[k][0], y: pos[k][1],
        size: phone ? (cur ? 92 : 76) : layout === 'phone-landscape' ? (cur ? 84 : 70) : (cur ? 112 : 92),
        badge: isDone ? ['check', '#17977F'] : !open ? ['lock', '#9A93AE'] : cur ? ['play', '#17639F'] : null };
    });
    return html`<main class="np-pathview">
      <header class="np-top">
        <div class="np-top-left">
          <a class="ll-icon-button" href="../" aria-label="Learning Labs home">${ic('house')}</a>
          <span class="np-logo" aria-hidden="true">123</span>
          <h1 class="np-title">Number Path</h1>
        </div>
        <a class="ll-icon-button" href="../grown-ups/" aria-label="Grown-ups">${ic('settings')}</a>
      </header>
      <section class="np-hero">
        <div class="np-hero-text">
          <div class="np-hero-label">Next up</div>
          <div class="np-hero-title">${next < 0 ? 'You finished every level!' : `Level ${next + 1}: ${LEVELS[next].title}`}</div>
        </div>
        <div class="np-hero-buttons">
          <button class="np-hero-hear" onClick=${() => this.say(pathParts(next))} aria-label="Hear it">${ic('volume-2')}</button>
          ${next >= 0 && html`<button class="ll-button np-play-next" onClick=${() => this.start(next)}>${ic('play')}Play</button>`}
        </div>
      </section>
      <div class="np-stage-row">
        <button class="ll-icon-button" onClick=${() => this.setState({ mapStage: ms - 1 })} disabled=${ms <= 0} aria-label="Previous stage">${ic('chevron-left')}</button>
        <div class="np-stage-name-box">
          <div class="np-stage-name">Stage ${st.n} <span>of ${STAGES.length}</span></div>
          <div class="np-stage-sub">${st.title} <span>· ${levels.filter(L => done.includes(L.id)).length}/${levels.length} done</span></div>
        </div>
        <button class="ll-icon-button" onClick=${() => this.setState({ mapStage: ms + 1 })} disabled=${ms >= STAGES.length - 1} aria-label="Next stage">${ic('chevron-right')}</button>
      </div>
      <div class=${`np-map ${down ? 'is-down' : ''}`}>
        <div dangerouslySetInnerHTML=${{ __html: numberScene({ down, small: layout === 'phone-landscape' }) }}></div>
        <svg viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true">
          <path d=${stagePath(pos, down)} fill="none" stroke="#fff" stroke-width=${phone ? 18 : 22} stroke-linecap="round" vector-effect="non-scaling-stroke" />
          <path d=${stagePath(pos, down)} fill="none" stroke="#B5E6C8" stroke-width="5" stroke-dasharray="2 16" stroke-linecap="round" vector-effect="non-scaling-stroke" />
        </svg>
        ${stops.map(n => html`<div class=${`np-stop ${n.cur ? 'is-next' : ''}`} key=${n.L.id} style=${`left:${n.x}%;top:${n.y}%;--size:${n.size}px`}>
          <button class=${`np-stop-button ${n.isDone ? 'is-done' : ''}`} disabled=${!n.open} onClick=${() => this.start(n.i)}
            aria-label=${`Level ${n.L.n}: ${n.L.title}${n.isDone ? ', finished' : n.open ? '' : ', locked'}`}
            style=${`background:${n.col.bg};color:${n.col.fg};box-shadow:0 7px 0 ${n.col.sh}`}>
            <span>${n.L.n}</span>
            ${n.badge && html`<span class="np-stop-badge">${ic(n.badge[0], `color:${n.badge[1]}`)}</span>`}
          </button>
          <span class="np-stop-name" style=${n.open ? '' : 'opacity:.6'}>${n.L.title}</span>
        </div>`)}
      </div>
    </main>`;
  }
  playView() {
    const { rounds, round, rs, cue, tries } = this.state, L = this.L(), r = this.r();
    if (!r) return null;
    return html`<main class="np-play np-type-${r.type}">
      <header class="np-bar">
        <div class="np-bar-left">
          <button class="ll-icon-button" onClick=${() => this.toPath()} aria-label="Back to the path">${ic('arrow-left')}</button>
          <div class="np-bar-title">${r.practice ? 'Practice' : `Level ${L.n} · ${L.title}`}</div>
        </div>
        <div class="np-stars" aria-hidden="true">${rounds.map((_, k) => ic('star', `color:${k < round || (k === round && rs.right) ? '#FFC23C' : '#E6E1EE'}`))}</div>
        <div class="np-bar-count">${round + 1} of ${rounds.length}</div>
      </header>
      <div class="np-field">
        <div class="np-look">${this.scene(r, rs, cue)}</div>
        ${r.type !== 'compare' && this.bubbles(r, rs)}
        <div class="np-card-slot">${rs.right && this.card(L, r)}</div>
      </div>
      <div class="np-bottom">
        <button class="ll-hear np-hear" onClick=${() => this.ask()} aria-label="Hear again">${ic('volume-2')}<span class="ll-hear-label">Hear again</span></button>
      </div>
    </main>`;
  }
  doneView() {
    const { finish, lvl, done } = this.state, L = LEVELS[lvl], next = nextLevel(done), col = PAL[lvl % 5];
    const lines = finishParts(L, finish || {}).filter(p => typeof p === 'string');
    return html`<main class="np-done">
      <div class="ll-card np-done-card">
        <div class="np-done-disc" style=${`background:${col.bg};color:${col.fg};box-shadow:0 10px 0 ${col.sh}`}>${ic('star')}</div>
        <div class="np-done-body">
          <h1>${lines[0]}</h1>
          ${lines.slice(1).map((t, k) => html`<p class=${k === 0 ? 'np-done-praise' : 'np-done-note'}>${t}</p>`)}
          <div class="np-done-buttons">
            ${finish?.again ? html`<button class="ll-button" onClick=${() => this.start(lvl)}>${ic('rotate-ccw')}Play again</button>`
              : next >= 0 && html`<button class="ll-button" onClick=${() => this.start(next)}>${ic('play')}Next level</button>`}
            <button class="ll-soft np-quiet" onClick=${() => this.toPath()}>${ic('map')}Map</button>
          </div>
        </div>
      </div>
    </main>`;
  }
  soundCard() {
    const sc = this.state.soundCheck;
    return html`<div class="np-backdrop"><div class="np-dialog" role="dialog" aria-label="Sound check">
      <div class="np-dialog-icon">${ic('volume-2')}</div>
      <h2>Sound on?</h2>
      <p>Number Path is a sound game. Check you can hear it before you start.</p>
      ${sc.help && html`<div class="np-help"><h3>If you can't hear it</h3><ul>
        <li>Turn the volume up with the buttons on the side.</li>
        <li><b>iPad:</b> swipe down from the top-right corner. If the bell is crossed out, tap it to turn silent mode off.</li>
        <li><b>iPhone:</b> flip the switch on the side so no orange shows, or turn off Silent in Control Center.</li>
        <li>Check that headphones or a Bluetooth speaker aren't connected.</li></ul></div>`}
      <div class="np-dialog-buttons">
        <button class="ll-soft np-sound-test" onClick=${() => this.soundTest()}>${ic('volume-2')}${sc.help ? 'Play it again' : 'Play a test sound'}</button>
        <button class="np-sound-ok" onClick=${() => this.soundOk()}>${ic('check')}I can hear it</button>
      </div>
      ${!sc.help && html`<button class="np-link" onClick=${() => this.soundHelp()}>I can't hear it</button>`}
    </div></div>`;
  }

  render(_, s) {
    return html`<div class="np layout-${s.layout}">
      ${s.screen === 'play' ? this.playView() : s.screen === 'done' ? this.doneView() : this.pathView()}
      ${s.soundCheck && this.soundCard()}
      ${TEST && html`<div class="np-test" aria-hidden="true">Test mode: nothing is saved</div>`}
    </div>`;
  }
}

render(html`<${NumberPath} />`, document.getElementById('app'));
