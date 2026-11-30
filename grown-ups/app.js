// Learning Labs grown-ups' page: behind the gate (a sum), the band, sound and session length for every game, and
// Number Path's progress. Test mode (?test) never reads or writes the device; window.gu has test hooks.
import { html, render, Component } from '../vendor/preact-htm.module.js';
import { gateQuestion, gateOk, BANDS, SESSION_CHOICES } from '../shared/learning.js?v=dev';
import { KEYS, load, save, forget, loadSettings } from '../shared/store.js?v=dev';
import { progressFor, itemText } from '../number-path/engine.js?v=dev';
import { icon } from '../shared/icons.js?v=dev';

const Q = new URLSearchParams(location.search), TEST = Q.has('test');
const RATES = [{ v: 0.85, name: 'Slower' }, { v: 1, name: 'Usual' }];

class GrownUps extends Component {
  constructor() {
    super();
    this.state = {
      open: TEST && Q.has('open'), gate: { q: gateQuestion(), typed: '', wrong: false },
      settings: loadSettings(TEST),
      done: (load(KEYS.numberDone, { done: [] }, TEST).done || []), mastery: load(KEYS.numberMastery, {}, TEST),
      confirmReset: false, resetDone: false
    };
  }
  componentDidMount() {
    if (TEST) window.gu = { state: () => this.state, key: k => this.key(k), answer: () => String(this.state.gate.q.answer) };
  }
  // Each key builds on the latest state, so quick taps never drop a digit
  key(k) {
    this.setState(({ gate: g }) => {
      if (k === 'del') return { gate: { ...g, typed: g.typed.slice(0, -1) } };
      if (k !== 'ok') return g.typed.length < 3 ? { gate: { ...g, typed: g.typed + k, wrong: false } } : null;
      if (gateOk(g.q, g.typed)) return { open: true };
      return { gate: { q: gateQuestion(), typed: '', wrong: true } };   // a new sum, so guessing doesn't pay
    });
  }
  // Builds on the latest state, so two quick taps both count
  set(change) {
    this.setState(({ settings: was }) => { const settings = { ...was, ...change }; save(KEYS.settings, settings, TEST); return { settings }; });
  }
  resetNumber() {
    forget(KEYS.numberDone, TEST); forget(KEYS.numberMastery, TEST);
    this.setState({ done: [], mastery: {}, confirmReset: false, resetDone: true });
  }

  gateView() {
    const g = this.state.gate;
    return html`<section class="gu-gate" aria-label="Grown-ups only">
      <h1>Grown-ups only</h1>
      <div class="gu-sum">What is ${g.q.a} × ${g.q.b}?</div>
      <div class="gu-typed" aria-live="polite">${g.typed || ' '}</div>
      <div class="gu-note">${g.wrong ? 'Not quite. Try this one.' : 'Type the answer to open settings.'}</div>
      <div class="gu-keys">
        ${['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0', 'ok'].map(k => html`<button class=${`gu-key ${k === 'ok' ? 'is-ok' : ''}`}
          onClick=${() => this.key(k)} aria-label=${k === 'del' ? 'Delete' : k === 'ok' ? 'OK' : k}>${k === 'del' ? '⌫' : k === 'ok' ? 'OK' : k}</button>`)}
      </div>
    </section>`;
  }
  choice(name, options, value, onPick) {
    return html`<div class="gu-choices" role="radiogroup" aria-label=${name}>${options.map(o => html`<button role="radio" aria-checked=${o.v === value}
      class=${`gu-choice ${o.v === value ? 'is-on' : ''}`} onClick=${() => onPick(o.v)}>${o.name}</button>`)}</div>`;
  }
  settingsView() {
    const { settings: st, done, mastery, confirmReset, resetDone } = this.state;
    const p = progressFor(done, mastery, 'k');
    return html`<div class="gu-settings">
      <section>
        <h2>Band</h2>
        <p class="gu-hint">Pick the band that matches your child's school year. The games don't test or place them; you can change it any time.</p>
        ${this.choice('Band', BANDS.map(b => ({ v: b.id, name: b.name })), st.band, band => this.set({ band }))}
        ${st.band !== 'k' && html`<p class="gu-note-box">Number Path has the Kindergarten band so far. Grade 1 and 2 levels are planned.</p>`}
      </section>
      <section>
        <h2>Voice speed</h2>
        ${this.choice('Voice speed', RATES, st.rate, rate => this.set({ rate }))}
      </section>
      <section>
        <h2>Session length</h2>
        <p class="gu-hint">After this long, the level complete screen suggests a break.</p>
        ${this.choice('Session length', SESSION_CHOICES.map(m => ({ v: m, name: m ? `${m} minutes` : 'No limit' })), st.session, session => this.set({ session }))}
      </section>
      <section>
        <h2>Number Path</h2>
        <div class="gu-stats">
          <div><b>${p.finished} of ${p.levelCount}</b><span>levels finished</span></div>
          <div><b>${p.known}</b><span>${p.practised ? `known, of ${p.practised} practised` : 'numbers and facts known'}</span></div>
        </div>
        ${p.tricky.length > 0 && html`<p class="gu-hint">Tricky lately: ${p.tricky.slice(0, 6).map(itemText).join(', ')}.</p>`}
        ${p.ready && html`<p class="gu-note-box">Every Kindergarten level is finished and most of it is known. You might try the next band.</p>`}
        ${confirmReset
          ? html`<div class="gu-confirm"><p>Start Number Path again from level 1? This clears its progress on this device.</p>
              <button class="gu-danger" onClick=${() => this.resetNumber()}>Yes, start again</button>
              <button class="gu-plain" onClick=${() => this.setState({ confirmReset: false })}>Keep progress</button></div>`
          : html`<button class="gu-plain" onClick=${() => this.setState({ confirmReset: true, resetDone: false })}>Start Number Path again</button>`}
        ${resetDone && html`<p class="gu-hint" role="status">Number Path starts from level 1 next time.</p>`}
      </section>
      <section>
        <h2>Word Path</h2>
        <p class="gu-hint">Word Path's settings and report are inside Word Path for now, behind its own grown-ups sum. They move here next.</p>
      </section>
      <p class="gu-privacy">Progress is saved on this device only. Nothing is sent anywhere, and there are no accounts.</p>
    </div>`;
  }
  render(_, s) {
    return html`<div class="gu">
      <header class="gu-top">
        <a class="ll-icon-button" href="../" aria-label="Back to Learning Labs">${icon('back')}</a>
        <div class="gu-title">${s.open ? 'Grown-ups' : ''}</div>
      </header>
      <main>${s.open ? this.settingsView() : this.gateView()}</main>
      ${TEST && html`<div class="gu-test" aria-hidden="true">Test mode: nothing is saved</div>`}
    </div>`;
  }
}

render(html`<${GrownUps} />`, document.getElementById('app'));
