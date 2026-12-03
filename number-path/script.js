// Everything Number Path can say, for recording: numbers, then words, then lines, each tagged with the first stage
// that uses it so they can be recorded in batches (tools/record.html?game=number-path). Built from the levels (levelSpeech in engine.js), so a new line
// shows up here by itself. Until a clip is recorded, the device voice says it.
import { piece } from '../shared/audio.js?v=dev';
import { LEVELS, levelSpeech, pathParts, SOUND_TEST, numAsk } from './engine.js?v=dev';

// Recorded ahead (decided 2026-12-03): eleven? to twenty?, for number bonds to 20 in Grade 1, so one session covers
// them. No level says them yet; they're in the last batch.
export const AHEAD = Array.from({ length: 10 }, (_, i) => numAsk(11 + i));

const KIND_ORDER = { number: 0, word: 1, line: 2 };
// num-7 is a number, num-7-ask the same number said as a question ("seven?")
const kindOf = id => id.startsWith('num-') ? 'number' : id.startsWith('word-') ? 'word' : 'line';

export const SCRIPT = (() => {
  const seen = new Map();
  // lead: a number follows this line straight away, with no pause ("Find" seven); after: a number comes straight
  // before it (seven "is"). The recorder uses these to say how to read a piece that's joined to a number.
  const isNum = p => p && typeof p === 'object' && /^num-/.test(p.clip || '');
  const add = (parts, stage) => {
    parts.forEach((p, i) => {
      if (typeof p === 'number') return;
      const o = piece(p);
      if (!o.clip) return;
      if (!seen.has(o.clip)) seen.set(o.clip, { id: o.clip, text: o.t, kind: kindOf(o.clip), stage, lead: false, after: false });
      const c = seen.get(o.clip);
      if (c.kind === 'line') { c.lead ||= isNum(parts[i + 1]); c.after ||= isNum(parts[i - 1]); }
    });
  };
  add(SOUND_TEST, 1);
  LEVELS.forEach((L, i) => { add(pathParts(i), L.stage); for (const parts of levelSpeech(L)) add(parts, L.stage); });
  add(pathParts(-1), LEVELS[LEVELS.length - 1].stage);
  add(AHEAD, LEVELS[LEVELS.length - 1].stage);
  return [...seen.values()].sort((a, b) => a.stage - b.stage || KIND_ORDER[a.kind] - KIND_ORDER[b.kind]
    || (a.kind === 'number' ? parseInt(a.id.slice(4), 10) - parseInt(b.id.slice(4), 10) || a.id.length - b.id.length : a.id.localeCompare(b.id)));
})();
export const SCRIPT_IDS = new Set(SCRIPT.map(c => c.id));
