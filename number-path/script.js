// Everything Number Path can say, for recording: numbers, then words, then lines, each tagged with the first stage
// that uses it so they can be recorded in batches. Built from the levels (levelSpeech in engine.js), so a new line
// shows up here by itself. Until a clip is recorded, the device voice says it.
import { piece } from '../shared/audio.js?v=dev';
import { LEVELS, levelSpeech, pathParts, SOUND_TEST } from './engine.js?v=dev';

const KIND_ORDER = { number: 0, word: 1, line: 2 };
const kindOf = id => id.startsWith('num-') ? 'number' : id.startsWith('word-') ? 'word' : 'line';

export const SCRIPT = (() => {
  const seen = new Map();
  const add = (parts, stage) => {
    for (const p of parts) {
      if (typeof p === 'number') continue;
      const o = piece(p);
      if (o.clip && !seen.has(o.clip)) seen.set(o.clip, { id: o.clip, text: o.t, kind: kindOf(o.clip), stage });
    }
  };
  add(SOUND_TEST, 1);
  LEVELS.forEach((L, i) => { add(pathParts(i), L.stage); for (const parts of levelSpeech(L)) add(parts, L.stage); });
  add(pathParts(-1), LEVELS[LEVELS.length - 1].stage);
  return [...seen.values()].sort((a, b) => a.stage - b.stage || KIND_ORDER[a.kind] - KIND_ORDER[b.kind]
    || (a.kind === 'number' ? parseInt(a.id.slice(4), 10) - parseInt(b.id.slice(4), 10) : a.id.localeCompare(b.id)));
})();
export const SCRIPT_IDS = new Set(SCRIPT.map(c => c.id));
