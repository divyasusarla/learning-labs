// Learning Labs grown-ups' page: behind the gate (a sum), the sound, band and session length every game shares,
// and Number Path's progress. Drawn with the same cards and controls as each game's own Grown-up settings
// (shared/settings.css), so the three always look alike. Test mode (?test) never reads or writes the device;
// window.gu has test hooks. Add &mute so Test voice stays silent.
import { html, render, Component } from '../vendor/preact-htm.module.js';
import { gateQuestion, gateOk, BANDS, SESSION_CHOICES, layoutFor } from '../shared/learning.js?v=dev';
import { KEYS, load, save, forget, loadSettings } from '../shared/store.js?v=dev';
import { Speaker } from '../shared/audio.js?v=dev';
import { progressFor, itemText } from '../number-path/engine.js?v=dev';

const Q = new URLSearchParams(location.search), TEST = Q.has('test');
const ic = name => html`<i class=${`icon-${name}`} aria-hidden="true"></i>`;

class GrownUps extends Component {
  constructor() {
    super();
    this.state = {
      open: TEST && Q.has('open'), gate: { q: gateQuestion(), typed: '', wrong: false },
      settings: loadSettings(TEST), layout: layoutFor(innerWidth, innerHeight), vtick: 0,
      done: (load(KEYS.numberDone, { done: [] }, TEST).done || []), mastery: load(KEYS.numberMastery, {}, TEST),
      confirmReset: false, resetDone: false
    };
    this.speaker = new Speaker({ base: '../number-path/audio/', settings: () => this.state.settings, mute: TEST && Q.has('mute') });
  }
  componentDidMount() {
    this.detach = this.speaker.attach();
    this.onResize = () => this.setState({ layout: layoutFor(innerWidth, innerHeight) });
    addEventListener('resize', this.onResize);
    this.onVoices = () => this.setState(s => ({ vtick: s.vtick + 1 }));
    window.speechSynthesis?.addEventListener?.('voiceschanged', this.onVoices);
    if (TEST) window.gu = { state: () => this.state, key: k => this.key(k), answer: () => String(this.state.gate.q.answer) };
  }
  componentWillUnmount() {
    this.detach?.(); removeEventListener('resize', this.onResize);
    window.speechSynthesis?.removeEventListener?.('voiceschanged', this.onVoices);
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
  // Builds on the latest state, so two quick changes both count
  set(change) {
    this.setState(({ settings: was }) => { const settings = { ...was, ...change }; save(KEYS.settings, settings, TEST); return { settings }; });
  }
  resetNumber() {
    forget(KEYS.numberDone, TEST); forget(KEYS.numberMastery, TEST);
    this.setState({ done: [], mastery: {}, confirmReset: false, resetDone: true });
  }

  gateView() {
    const g = this.state.gate;
    return html`<section class="settings-card gate-card gu-card" aria-label="Grown-ups only">
      <h1 class="gu-card-title">Grown-ups only</h1>
      <div class="gate-question">What is ${g.q.a} × ${g.q.b}?</div>
      <div class="gate-answer" aria-live="polite">${g.typed || ' '}</div>
      <div class="gate-note">${g.wrong ? 'Not quite. Try this one.' : 'Type the answer to open settings.'}</div>
      <div class="gate-pad">
        ${['1', '2', '3', '4', '5', '6', '7', '8', '9', 'del', '0', 'ok'].map(k => html`<button class=${k === 'ok' ? 'gate-ok' : ''}
          onClick=${() => this.key(k)} aria-label=${k === 'del' ? 'Delete' : k === 'ok' ? 'Enter' : k}>${k === 'del' ? ic('delete') : k === 'ok' ? ic('check') : k}</button>`)}
      </div>
    </section>`;
  }
  settingsView() {
    const { settings: st, done, mastery, confirmReset, resetDone } = this.state;
    const p = progressFor(done, mastery, 'k');
    const voiceOpts = [{ name: '', label: 'Automatic (best available)' }, ...this.speaker.voices.map(v => ({ name: v.name, label: `${v.name} (${v.lang})` }))];
    const rateLabel = st.rate < 0.8 ? 'slow' : st.rate < 0.95 ? 'gentle' : st.rate <= 1 ? 'usual' : 'quick';
    const num = (e, k) => this.set({ [k]: parseFloat(e.target.value) });
    return html`
      <section class="settings-card gu-card">
        <h1 class="gu-card-title">Grown-up settings</h1>
        <div class="settings-groups">
          <div class="settings-group">
            <div class="settings-heading">Sound</div>
            <label class="settings-field">Voice
              <select name="voice" value=${st.voice} onChange=${e => this.set({ voice: e.target.value })}>
                ${voiceOpts.map(o => html`<option value=${o.name}>${o.label}</option>`)}
              </select>
              <span class="settings-hint">Recordings play when there are some; the voice reads everything else. On a Chromebook try "Google US English"; in Edge, a "Natural" voice.</span>
            </label>
            <label class="settings-field"><span>Volume: ${Math.round(st.vol * 100)}%</span>
              <input name="vol" type="range" min="0.2" max="1" step="0.05" value=${st.vol} onInput=${e => num(e, 'vol')} />
            </label>
            <label class="settings-field"><span>Talking speed: ${rateLabel}</span>
              <input name="rate" type="range" min="0.6" max="1.1" step="0.05" value=${st.rate} onInput=${e => num(e, 'rate')} />
            </label>
            <button class="settings-test" onClick=${() => this.speaker.speak([{ t: 'One' }, 200, { t: 'two' }, 200, { t: 'three' }])}>${ic('volume-2')}Test voice</button>
          </div>
          <div class="settings-group">
            <div class="settings-heading">Play</div>
            <label class="settings-field">Band
              <select name="band" value=${st.band} onChange=${e => this.set({ band: e.target.value })}>
                ${BANDS.map(b => html`<option value=${b.id}>${b.name}</option>`)}
              </select>
              <span class="settings-hint">${st.band === 'k' ? 'Pick the band that matches your child\'s school year. The games don\'t test or place them; you can change it any time.'
                : 'Word Path follows the band: Kindergarten shows stages 1–4, Grade 1 starts at stage 5. Number Path has Kindergarten so far; Grade 1 and 2 levels are planned.'}</span>
            </label>
            <label class="settings-field">Suggest a break after
              <select name="session" value=${String(st.session)} onChange=${e => num(e, 'session')}>
                ${SESSION_CHOICES.map(m => html`<option value=${String(m)}>${m ? `${m} minutes` : 'Off'}</option>`)}
              </select>
              <span class="settings-hint">About 15 minutes suits most 5–8 year olds. The game never stops a child; it suggests a break at the end of a level.</span>
            </label>
          </div>
        </div>
      </section>
      <section class="settings-card gu-card">
        <div class="settings-groups">
          <div class="settings-group">
            <div class="settings-heading">Number Path</div>
            <div class="report-stats gu-stats">
              <div class="report-stat"><div class="report-big">${p.finished}/${p.levelCount}</div><div>levels finished</div></div>
              <div class="report-stat"><div class="report-big">${p.known}</div><div>${p.practised ? `known, of ${p.practised} practised` : 'numbers and facts known'}</div></div>
            </div>
            ${p.tricky.length > 0 && html`<span class="settings-hint">Tricky lately: ${p.tricky.slice(0, 6).map(itemText).join(', ')}.</span>`}
            ${p.ready && html`<span class="settings-hint">Every Kindergarten level is finished and most of it is known. You might try the next band.</span>`}
            <span class="settings-hint">The full report is in Number Path: Grown-up settings, then Progress report.</span>
          </div>
          <div class="settings-group">
            <div class="settings-heading">Word Path</div>
            <span class="settings-hint">Word Path's settings and report are inside Word Path for now, behind its own grown-ups sum. They move here next.</span>
          </div>
        </div>
        <div class="settings-danger">
          ${confirmReset
            ? html`<span class="settings-hint">Start Number Path again from level 1? This clears its progress on this device.</span>
                <div class="gu-confirm"><button class="gu-yes" onClick=${() => this.resetNumber()}>Yes, start again</button>
                <button class="gu-keep" onClick=${() => this.setState({ confirmReset: false })}>Keep progress</button></div>`
            : html`<button onClick=${() => this.setState({ confirmReset: true, resetDone: false })}>Start Number Path again…</button>
                <span class="settings-hint">Clears Number Path's finished levels and known numbers on this device. Asks to confirm first.</span>`}
          ${resetDone && html`<span class="settings-hint" role="status">Number Path starts from level 1 next time.</span>`}
        </div>
        <p class="settings-hint gu-privacy">Progress and settings are saved only on this device. Nothing is sent anywhere, and there are no accounts.</p>
      </section>`;
  }
  render(_, s) {
    return html`<div class=${`gu layout-${s.layout}`}>
      <header class="gu-top">
        <a class="ll-icon-button" href="../" aria-label="Back to Learning Labs">${ic('arrow-left')}</a>
        <div class="gu-title">Grown-ups</div>
      </header>
      <main>${s.open ? this.settingsView() : this.gateView()}</main>
      ${TEST && html`<div class="gu-test" aria-hidden="true">Test mode: nothing is saved</div>`}
    </div>`;
  }
}

render(html`<${GrownUps} />`, document.getElementById('app'));
