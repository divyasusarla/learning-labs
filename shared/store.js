// Saved on this device only (localStorage): nothing leaves it, there are no accounts (PRINCIPLES.md).
// Test mode (?test) never reads or writes: pass test = true and these do nothing.
// Keys start learning-labs. so they never mix with Word Path's own (wordpath-lab.*) or the class version's
// (wordpath.*): all three sites share the divyasusarla.github.io origin.
export const KEYS = {
  settings: 'learning-labs.settings.v1',          // the grown-up's choices, shared by every game
  numberDone: 'learning-labs.number.v1',          // { done: [level ids] }
  numberMastery: 'learning-labs.number.mastery.v1' // { item key: [{ day, ok }, …] } (shared/learning.js)
};
export const DEFAULT_SETTINGS = { band: 'k', rate: 1, vol: 1, voice: '', session: 15 };

export function load(key, fallback, test = false) {
  if (test) return fallback;
  try { const v = JSON.parse(localStorage.getItem(key)); return v ?? fallback; } catch (e) { return fallback; }
}
export function save(key, value, test = false) {
  if (test) return;
  try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
}
export function forget(key, test = false) {
  if (test) return;
  try { localStorage.removeItem(key); } catch (e) {}
}
export const loadSettings = (test = false) => ({ ...DEFAULT_SETTINGS, ...load(KEYS.settings, {}, test) });

// The "Sound on?" check, once a visit: remembered for this browser tab only (sessionStorage, gone when the tab
// closes), shared by every game, so going home and into the other game, or a page reload, doesn't ask again.
const SOUND_KEY = 'learning-labs.sound-checked';
export function soundCheckedThisVisit(test = false) {
  if (test) return false;
  try { return sessionStorage.getItem(SOUND_KEY) === '1'; } catch (e) { return false; }
}
export function markSoundChecked(test = false) {
  if (test) return;
  try { sessionStorage.setItem(SOUND_KEY, '1'); } catch (e) {}
}
