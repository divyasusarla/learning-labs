// What the shared recorder (tools/record.html?game=number-path) shows for Number Path: every clip in script.js,
// in one batch per stage, grouped into numbers, words and lines, each with a note on how to say it.
import { SCRIPT } from './script.js?v=dev';
import { STAGES } from './content.js?v=dev';

export const GAME = {
  name: 'Number Path',
  db: 'number-path-recorder',          // where takes are kept in the browser between visits
  file: 'number-path-audio',           // the downloaded zip: number-path-audio-<date>.zip
  importer: 'python3 number-path/tools/import_audio.py'
};
export const GROUPS = [
  { key: 'number', title: 'Numbers', note: 'Each number on its own, clearly, the way you\'d say it counting slowly. A few come twice: the second time as a question ("seven?"), with your voice going up.' },
  { key: 'word', title: 'Words', note: 'Each word once, the way it sounds after a number ("six apples").' },
  { key: 'line', title: 'Lines', note: 'Calm and warm, like talking to a child beside you.' }
];
export const BATCHES = STAGES.map(s => ({ key: `s${s.n}`, title: `Stage ${s.n}: ${s.title}` }));

function how(c) {
  if (c.kind === 'number') return c.id.endsWith('-ask') ? 'Say the number once, as a question, voice going up: it ends "Four and how many make seven?"' : 'Say the number once.';
  if (c.kind === 'word') return 'Say the word once.';
  if (c.lead && c.after) return 'Numbers go before and after this: say just these words, keeping your voice level.';
  if (c.lead) return 'A number follows this: say just these words, and keep your voice up at the end.';
  if (c.after) return c.text.endsWith('?') ? 'A number comes just before this ("Four and three make how many?"): say just these words, as a question, voice going up.'
    : 'A number comes just before this: say just these words.';
  return 'Say the whole line.';
}
const DIGIT = /^num-(\d+)/;
export const ITEMS = SCRIPT.map(c => ({
  id: c.id,
  show: c.kind === 'number' ? `${c.id.match(DIGIT)[1]}  ${c.text}` : `${c.after ? '… ' : ''}${c.text}${c.lead ? ' …' : ''}`,
  label: c.kind === 'number' ? c.id.match(DIGIT)[1] + (c.id.endsWith('-ask') ? '?' : '') : c.text.length > 26 ? c.text.slice(0, 24) + '…' : c.text,
  group: c.kind, kind: c.kind === 'line' ? 'phrase' : 'word', how: how(c), example: '', batch: `s${c.stage}`
}));
