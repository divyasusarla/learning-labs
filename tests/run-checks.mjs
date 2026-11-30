// Runs the browser checks headlessly and exits non-zero if any fail: Learning Labs' (tests/) and Word Path's
// (word-path/tests/). Used by GitHub Actions (.github/workflows/site.yml). Locally: python3 tools/serve.py, then
//   npm install --no-save --no-package-lock playwright@1.65.1 && node tests/run-checks.mjs
// BROWSER=webkit runs them in Safari's engine instead of Chrome. CHECKS=word-path/tests/ runs just one page.
import { chromium, webkit } from 'playwright';

const base = process.env.BASE_URL || 'http://127.0.0.1:8770';
const pages = (process.env.CHECKS || 'tests/,word-path/tests/').split(',').filter(Boolean);
const isWebkit = process.env.BROWSER === 'webkit';
const browser = isWebkit ? await webkit.launch() : await chromium.launch({ channel: process.env.CHROME_CHANNEL || undefined });
console.log(`Running in ${isWebkit ? 'WebKit (Safari engine)' : 'Chrome'}`);
const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });

// Silent: some checks play real recordings and the device voice on purpose (the real audio path). Chrome is muted
// by Playwright, but WebKit isn't, so on a Mac they came out of the speakers while someone was testing
// (2026-11-29). Everything still plays and every check still sees it; only the volume is zero. Recorder checks use
// OfflineAudioContext, which is left alone so its output can be measured.
await context.addInitScript(() => {
  const d = Object.getOwnPropertyDescriptor(BaseAudioContext.prototype, 'destination');
  if (d && window.AudioContext) Object.defineProperty(BaseAudioContext.prototype, 'destination', {
    configurable: true,
    get() {
      const real = d.get.call(this);
      if (!(this instanceof AudioContext)) return real;
      if (!this.__quiet) { this.__quiet = this.createGain(); this.__quiet.gain.value = 0; this.__quiet.connect(real); }
      return this.__quiet;
    }
  });
  if (window.speechSynthesis) { const speak = speechSynthesis.speak.bind(speechSynthesis); speechSynthesis.speak = u => { u.volume = 0; speak(u); }; }
});

let anyFailed = false;
for (const path of pages) {
  const page = await context.newPage();
  const pageErrors = [];
  page.on('pageerror', e => pageErrors.push(e.message));
  await page.goto(`${base}/${path}?run`);
  await page.waitForFunction(() => window.testResult, null, { timeout: 10 * 60 * 1000 });
  const rows = await page.$$eval('#results li', lis => lis.map(li => ({
    ok: li.classList.contains('pass'),
    name: li.childNodes[1]?.textContent || '',
    detail: li.querySelector('.detail')?.textContent || ''
  })));
  const { passed, failed } = await page.evaluate(() => window.testResult);
  await page.close();
  console.log(`\n== ${path}`);
  for (const r of rows) console.log(`${r.ok ? '✓' : '✗'} ${r.name}${!r.ok && r.detail ? `\n    ${r.detail.replace(/\n/g, '\n    ')}` : ''}`);
  if (pageErrors.length) console.log(`\nPage errors:\n  ${pageErrors.join('\n  ')}`);
  console.log(`\n${path}: ${passed} passed, ${failed} failed`);
  if (failed || pageErrors.length) anyFailed = true;
}
await browser.close();
process.exit(anyFailed ? 1 : 0);
