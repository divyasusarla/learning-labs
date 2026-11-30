// Number Path: the screens. Rules live in engine.js (and shared/learning.js); this file only draws and talks.
// Preact + htm, vendored (vendor/README.md): no build step, edit and reload.
import { html, render, Component } from '../vendor/preact-htm.module.js';
import { LEVELS, STAGES, THINGS, range, buildRounds, practiceRounds, easeRound, isRight, levelIntro, promptParts, rightParts,
  hintFor, modelParts, finishParts, pathParts, PRACTICE_LINE, SOUND_TEST, unlocked, nextLevel, num } from './engine.js?v=dev';
import { NUMBER_WORDS } from './content.js?v=dev';
import { recordAttempt, shouldEase, MODEL_AFTER, shouldPractiseAgain, sessionOver, layoutFor } from '../shared/learning.js?v=dev';
import { Speaker } from '../shared/audio.js?v=dev';
import { addSprite, picHref } from '../shared/pictures.js?v=dev';
import { KEYS, load, save, loadSettings } from '../shared/store.js?v=dev';
import { icon } from '../shared/icons.js?v=dev';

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
      soundCheck: null, finish: null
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
    this.onResize = () => this.setState({ layout: layoutFor(innerWidth, innerHeight) });
    addEventListener('resize', this.onResize);
    this.detach = this.speaker.attach();
    if (!TEST) return;
    this.initTest();
    if (T.screen === 'done') this.setState({ screen: 'done', lvl: (T.level ?? 1) - 1, finish: { again: false, rest: false } });
    else if (T.level) this.start(T.level - 1);
  }
  componentWillUnmount() { this.stop(); removeEventListener('resize', this.onResize); this.detach?.(); }

  initTest() {
    window.np = {
      LEVELS, state: () => this.state, level: () => LEVELS[this.state.lvl], round: () => this.r(), spoken: this.spoken, speaker: this.speaker,
      start: i => this.start(i), tap: v => this.choose(v), right: () => this.choose(this.r().answer), tapThing: i => this.tapThing(i),
      // A wrong answer still on screen (not already tapped or taken away)
      wrong: () => { const r = this.r(), rs = this.state.rs, w = r.choices.find(c => c !== r.answer && !rs.wrong.includes(c) && !rs.gone.includes(c)); this.choose(w); return w; },
      path: () => this.toPath(), soundOk: () => this.soundOk(), next: () => this.next()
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
  toPath() { this.stop(); this.setState({ screen: 'path', rs: freshRound(), cue: -1 }); }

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
      <button class="np-listen" onClick=${() => this.ask()} aria-label="Hear the number again">${icon('sound', 52)}</button>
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
  blocks(r, rs) {
    return html`<div class="np-blocks" style=${`--n:${r.choices.length}`}>${r.choices.map(c => {
      const cls = rs.right && c === r.answer ? 'is-right' : rs.wrong.includes(c) ? 'is-wrong' : rs.gone.includes(c) ? 'is-gone' : rs.shown && c === r.answer ? 'is-shown' : '';
      return html`<button class="ll-block np-block ${cls}" onClick=${() => this.choose(c)} aria-label=${String(c)}>${c}</button>`;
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
    return html`<div class="ll-card np-card" aria-live="polite">${parts}</div>`;
  }

  pathView() {
    const { done } = this.state, next = nextLevel(done);
    return html`<main class="np-pathview">
      <header class="np-top">
        <a class="ll-icon-button" href="../" aria-label="Learning Labs home">${icon('home')}</a>
        <h1>Number Path</h1>
        <button class="ll-icon-button" onClick=${() => this.say(pathParts(next))} aria-label="Hear what's next">${icon('sound')}</button>
      </header>
      <div class="np-stages">
        ${STAGES.map(st => html`<section class="np-stage">
          <h2>${st.title}</h2>
          <div class="np-levels">${LEVELS.filter(L => L.stage === st.n).map(L => {
            const i = L.n - 1, open = this.unlocked(i), isDone = done.includes(L.id), isNext = i === next;
            return html`<div class="np-level ${isNext ? 'is-next' : ''}">
              <button class="ll-block np-level-block ${isDone ? 'is-done' : ''}" disabled=${!open} onClick=${() => this.start(i)}
                aria-label=${`${L.title}${isDone ? ', finished' : open ? '' : ', locked'}`}>${open ? L.n : icon('lock', 26)}</button>
              <span class="np-level-name">${L.title}</span>
              ${isDone && html`<span class="np-level-done" aria-hidden="true">${icon('check', 16)}</span>`}
            </div>`;
          })}</div>
        </section>`)}
      </div>
      ${next >= 0 && html`<button class="ll-button np-play-next" onClick=${() => this.start(next)}>${icon('play')} ${LEVELS[next].title}</button>`}
    </main>`;
  }
  playView() {
    const { rounds, round, rs, cue } = this.state, L = this.L(), r = this.r();
    if (!r) return null;
    return html`<main class="np-play np-type-${r.type}">
      <header class="np-bar">
        <button class="ll-icon-button" onClick=${() => this.toPath()} aria-label="Back to the path">${icon('back')}</button>
        <div class="np-bar-title">${r.practice ? 'Practice' : L.title}</div>
        <div class="np-bar-count">${round + 1} of ${rounds.length}</div>
      </header>
      <div class="np-board">
        <div class="np-look">${this.scene(r, rs, cue)}</div>
        <div class="np-answer">
          ${r.type !== 'compare' && this.blocks(r, rs)}
          <div class="np-card-slot">${rs.right && this.card(L, r)}</div>
          <button class="ll-button np-hear" onClick=${() => this.ask()}>${icon('sound')} Hear again</button>
        </div>
      </div>
    </main>`;
  }
  doneView() {
    const { finish, lvl, done } = this.state, L = LEVELS[lvl], next = nextLevel(done);
    const lines = finishParts(L, finish || {}).filter(p => typeof p === 'string');
    return html`<main class="np-done">
      <div class="np-done-card">
        <svg class="np-hills" viewBox="0 0 320 120" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <circle cx="262" cy="34" r="20" fill="url(#llg-sun)" />
          <path d="M0 84c50-30 110-30 170 0s110 20 150 0v36H0z" fill="#8FCB7E" /><path d="M0 102c60-20 140-10 190 8s90 8 130 0v10H0z" fill="#5DB06B" />
        </svg>
        <h1>${lines[0]}</h1>
        ${lines.slice(1).map(t => html`<p>${t}</p>`)}
      </div>
      <div class="np-done-buttons">
        ${finish?.again ? html`<button class="ll-button" onClick=${() => this.start(lvl)}>${icon('again')} Play again</button>`
          : next >= 0 && html`<button class="ll-button" onClick=${() => this.start(next)}>${icon('next')} Next level</button>`}
        <button class="np-quiet" onClick=${() => this.toPath()}>Back to the path</button>
      </div>
    </main>`;
  }
  soundCard() {
    const sc = this.state.soundCheck;
    return html`<div class="np-backdrop"><div class="np-dialog" role="dialog" aria-label="Sound check">
      <div class="np-dialog-icon">${icon('sound', 34)}</div>
      <h2>Sound on?</h2>
      <p>Number Path is a sound game. Check you can hear it before you start.</p>
      ${sc.help && html`<div class="np-help"><h3>If you can't hear it</h3><ul>
        <li>Turn the volume up with the buttons on the side.</li>
        <li><b>iPad:</b> swipe down from the top-right corner. If the bell is crossed out, tap it to turn silent mode off.</li>
        <li><b>iPhone:</b> flip the switch on the side so no orange shows, or turn off Silent in Control Center.</li>
        <li>Check that headphones or a Bluetooth speaker aren't connected.</li></ul></div>`}
      <div class="np-dialog-buttons">
        <button class="np-quiet np-sound-test" onClick=${() => this.soundTest()}>${icon('sound')} ${sc.help ? 'Play it again' : 'Play a test sound'}</button>
        <button class="ll-button np-sound-ok" onClick=${() => this.soundOk()}>${icon('check')} I can hear it</button>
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
