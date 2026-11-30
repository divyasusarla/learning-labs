// A few line icons, drawn inline (no icon font, nothing fetched). 24 × 24, stroke in the current colour.
import { html } from '../vendor/preact-htm.module.js';

const PATHS = {
  back: 'M15 6l-6 6 6 6',
  home: 'M4 11l8-7 8 7M6 10v10h12V10',
  sound: 'M4 9v6h4l5 4V5L8 9H4zM17 8a5 5 0 0 1 0 8',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  lock: 'M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5z',
  play: 'M8 5l11 7-11 7z',
  close: 'M6 6l12 12M18 6L6 18',
  again: 'M4 12a8 8 0 1 0 2.4-5.7M4 4v4h4',
  next: 'M9 6l6 6-6 6'
};
export const icon = (name, size = 22) => html`<svg width=${size} height=${size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
  stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d=${PATHS[name]} /></svg>`;
