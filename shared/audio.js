// Learning Labs sound: recordings through Web Audio when there is one, the device voice when there isn't.
// Taken from Word Path's app.js (2026-11-29) with the fixes from its November testing:
//   - one line at a time: a new line stops the one before (a quick answer never plays "Yes" over the question)
//   - iOS only starts sound inside a tap, so the engine starts on taps and keys, and keeps listening
//   - coming back to the app, iOS can leave the old engine silent: the first tap after returning makes a fresh one
//   - a recording only plays if sound is actually running; otherwise the voice says it, so there's never silence
//   - only what's needed stays decoded in memory (prune), so phones don't silence the page
// No screen code here: a game creates one Speaker and calls speak(parts). PRINCIPLES.md 3 and 11.

// A clip's id: a line's recording is named after its exact text (say-how-many), so rewording a line never plays an
// out-of-date recording; the voice says the new wording until it's re-recorded. Same rule as Word Path.
export const slug = t => t.toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60);
export const sayId = t => `say-${slug(t)}`;

// Compressed (.m4a) recordings can start with codec padding that some browsers keep; skip it, keeping a hair of lead
export const KEEP_LEAD = 0.01;
export function codecOffset(samples, rate, threshold = 0.01) {
  let i = 0; while (i < samples.length && Math.abs(samples[i]) < threshold) i++;
  return Math.max(0, i / rate - KEEP_LEAD);
}

// The device voice to use: the grown-up's choice, then Catherine (clearest in Word Path's testing), then a US voice
export function bestVoice(voices, chosen) {
  const named = voices.find(v => v.name === chosen); if (named) return named;
  const cat = voices.find(v => /^Catherine/i.test(v.name) && /en[-_]AU/i.test(v.lang)) || voices.find(v => /^Catherine/i.test(v.name));
  if (cat) return cat;
  const us = voices.filter(v => /en[-_]US/i.test(v.lang));
  const local = us.filter(v => v.localService), online = us.filter(v => !v.localService);
  const prefs = [/Samantha/i, /Ava/i, /Allison/i, /Zoe/i, /Natural/i, /Google US English/i];
  for (const group of [local, online, voices]) for (const p of prefs) { const v = group.find(x => p.test(x.name)); if (v) return v; }
  return local[0] || us[0] || voices[0] || null;
}

// A piece of speech: a plain string (a line), a number (a pause in ms), or { t, rate, clip, cue }.
// cue is passed to onCue as the piece starts, so a screen can light up what's being said (show and say together).
export const piece = p => typeof p === 'string' ? { t: p, clip: sayId(p) } : p;

export class Speaker {
  // base: folder holding manifest.json and the clips. settings(): { vol, rate, voice }. mute: say nothing, just
  // report captions (test mode). onCaption(t, clip, source) and onCue(cue) are optional.
  constructor({ base = 'audio/', settings = () => ({ vol: 1, rate: 1, voice: '' }), mute = false, onCaption, onCue } = {}) {
    Object.assign(this, { base, settings, mute, onCaption, onCue });
    this.recorded = new Set(); this.compressed = new Set();
    this.buffers = {}; this.sid = 0; this.timers = []; this.curSrc = null; this.actx = null; this.stale = false;
    this.voices = [];
    this.blocked = false;   // test hook: behave as if iOS refused to start sound
  }

  // Call once, from the game's start-up. Returns a function that removes the listeners.
  attach() {
    const unlock = () => { if (this.stale) this.fresh(); this.ctx(); };
    const events = ['pointerdown', 'touchend', 'click', 'keydown'];
    events.forEach(e => document.addEventListener(e, unlock, true));
    const onVisible = () => this.visibility(document.visibilityState);
    document.addEventListener('visibilitychange', onVisible);
    const ss = window.speechSynthesis;
    const loadVoices = () => { this.voices = ss ? ss.getVoices() : []; };
    if (ss) { loadVoices(); ss.addEventListener?.('voiceschanged', loadVoices); }
    this.loadManifest();
    return () => {
      events.forEach(e => document.removeEventListener(e, unlock, true));
      document.removeEventListener('visibilitychange', onVisible);
      if (ss) ss.removeEventListener?.('voiceschanged', loadVoices);
      this.stop();
    };
  }
  // Leaving the app: stop talking. Coming back: wake the engine; the next tap replaces it if it stays silent.
  visibility(state) {
    if (state === 'hidden') { this.stop(); if (this.actx) this.stale = true; }
    else if (this.actx) this.ctx();
  }

  async loadManifest() {
    try {
      const m = await (await fetch(`${this.base}manifest.json`, { cache: 'no-cache' })).json();
      this.recorded = new Set(m.clips || []);
      this.compressed = new Set(m.m4a || []);
    } catch (e) { this.recorded = new Set(); }
  }
  has(clip) { return !!clip && this.recorded.has(clip); }

  ctx() {
    if (!this.actx) {
      const C = window.AudioContext || window.webkitAudioContext; if (!C) return null;
      this.actx = new C();
      const b = this.actx.createBuffer(1, 1, 22050), src = this.actx.createBufferSource();  // a silent blip unlocks iOS
      src.buffer = b; src.connect(this.actx.destination); src.start(0);
    }
    // 'suspended' (not started, or backgrounded) and 'interrupted' (iOS) both need a resume
    if (this.actx.state !== 'running' && this.actx.state !== 'closed') this.actx.resume().catch(() => {});
    return this.actx;
  }
  // A new engine, made inside a tap (iOS only allows that); clips are fetched again from the browser's cache
  fresh() {
    this.stale = false;
    const old = this.actx; this.actx = null; this.buffers = {};
    if (old) old.close().catch(() => {});
  }
  async ready() {
    const c = this.ctx(); if (!c || this.blocked) return false;
    for (let i = 0; i < 8 && c.state !== 'running'; i++) { c.resume().catch(() => {}); await new Promise(r => setTimeout(r, 75)); }
    return c.state === 'running';
  }

  // Load clips ahead of time (call inside or after a tap); keep only these decoded (prune the rest)
  preload(ids) { for (const id of ids) if (this.has(id)) this.clip(id); }
  prune(keep) { const k = new Set(keep); for (const id of Object.keys(this.buffers)) if (!k.has(id)) delete this.buffers[id]; }
  clip(id) {
    if (!this.has(id)) return null;
    const c = this.ctx(); if (!c) return null;
    const load = ext => fetch(`${this.base}${id}.${ext}`).then(r => r.ok ? r.arrayBuffer() : Promise.reject())
      .then(b => new Promise((ok, no) => c.decodeAudioData(b, ok, no))).then(buf => {
        buf.skip = ext === 'm4a' ? codecOffset(buf.getChannelData(0), buf.sampleRate) : 0;
        return buf;
      });
    if (!this.buffers[id]) this.buffers[id] = (this.compressed.has(id) ? load('m4a').catch(() => load('wav')) : load('wav')).catch(() => null);
    return this.buffers[id];
  }
  play(buf) {
    return new Promise(res => {
      const c = this.actx, src = c.createBufferSource(), g = c.createGain();
      g.gain.value = this.settings().vol;
      src.buffer = buf; src.connect(g); g.connect(c.destination);
      const done = () => { clearTimeout(fb); if (this.curSrc === src) this.curSrc = null; res(); };
      const fb = setTimeout(done, (buf.duration - (buf.skip || 0)) * 1000 + 500);
      src.onended = done; this.curSrc = src; src.start(0, buf.skip || 0);
    });
  }
  utter(o) {
    return new Promise(res => {
      const { vol, rate, voice } = this.settings(), v = bestVoice(this.voices, voice);
      const u = new SpeechSynthesisUtterance(o.t);
      u.lang = 'en-US'; if (v) u.voice = v;
      u.rate = Math.max(0.3, (o.rate ?? 1) * rate); u.pitch = 1.05; u.volume = vol;
      const fb = setTimeout(res, 3000 + o.t.length * 300);
      u.onend = u.onerror = () => { clearTimeout(fb); res(); };
      window.speechSynthesis.speak(u);
    });
  }
  wait(ms) { return new Promise(r => { this.timers.push(setTimeout(r, ms)); }); }

  stop() {
    this.sid++;
    this.timers.forEach(clearTimeout); this.timers = [];
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    if (this.curSrc) { try { this.curSrc.stop(); } catch (e) {} this.curSrc = null; }
  }
  // Say the parts in order. Resolves true if it finished, false if something newer interrupted it.
  async speak(parts) {
    const id = ++this.sid, ss = window.speechSynthesis, mute = this.mute;
    if (ss) ss.cancel();
    if (this.curSrc) { try { this.curSrc.stop(); } catch (e) {} this.curSrc = null; }
    await this.wait(mute ? 0 : 80);
    for (const p of parts) {
      if (id !== this.sid) return false;
      if (typeof p === 'number') { if (!mute) await this.wait(p); continue; }
      const o = piece(p), rec = this.has(o.clip);
      if (mute) {
        this.onCaption?.(o.t, o.clip, o.clip ? (rec ? 'recording' : 'voice') : null);
        if (o.cue !== undefined) this.onCue?.(o.cue);
        await this.wait(0); continue;
      }
      const buf = rec && await this.ready() ? await this.clip(o.clip) : null;
      if (id !== this.sid) return false;
      this.onCaption?.(o.t, o.clip, o.clip ? (buf ? 'recording' : rec ? 'fallback' : 'voice') : null);
      if (o.cue !== undefined) this.onCue?.(o.cue);
      if (buf) await this.play(buf); else if (ss) await this.utter(o);
    }
    return id === this.sid;
  }
}
