// The little scene behind each game's map (chosen 2026-11-29 from mockups): soft colours behind the path and the
// stops, so the stops stay the brightest things there. Returned as plain markup, so either game can drop it in
// (Word Path and Number Path each use their own copy of Preact): <div dangerouslySetInnerHTML={{ __html }}>.
//   Word Path: clouds, hills, and a few of the stage's own letters drifting faintly in the sky
//   Number Path: a meadow with a sun, flowers in groups of 2, 3 and 4 to count, and faint dice faces
// Pieces sit in the free bands of the map: above and below the stops on a wide map, to the right of them on a tall
// one (stops zigzag down the left there). `small` is for sideways phones, where the map is short. Stages have 4 to 6
// stops and screens differ, so after drawing, tidyScene hides any piece that would touch a stop or its label: a
// small screen just shows fewer pieces.

const box = 'position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:0';
const at = (x, y, side = 'left') => `position:absolute;${side}:${x}%;top:${y}%`;

const cloud = (x, y, w, side) => `<svg style="${at(x, y, side)};width:${w}px;height:auto;opacity:.95" viewBox="0 0 120 60" aria-hidden="true">
  <g fill="#fff"><circle cx="38" cy="36" r="18"/><circle cx="62" cy="26" r="22"/><circle cx="86" cy="38" r="16"/><rect x="20" y="36" width="82" height="20" rx="10"/></g></svg>`;
const hills = (back, front, h) => `<svg class="ll-hills" style="position:absolute;left:0;right:0;bottom:0;width:100%;height:${h}%" viewBox="0 0 1000 120" preserveAspectRatio="none" aria-hidden="true">
  <path d="M0 60c120-50 260-50 380-6s240 40 360 0 200-30 260 0v66H0z" fill="${back}"/><path d="M0 90c150-30 300-20 450 6s330 24 550-6v30H0z" fill="${front}"/></svg>`;
const letter = (ch, x, y, size, colour, side, tilt) => `<span style="${at(x, y, side)};font:700 ${size}px Fredoka,system-ui,sans-serif;line-height:1;color:${colour};opacity:.5;transform:rotate(${tilt}deg)" aria-hidden="true">${ch}</span>`;
const flower = (dx, dy, colour, s) => `<svg style="position:absolute;left:${dx}px;top:${dy}px;width:${s}px;height:${s}px" viewBox="0 0 40 40">
  <g fill="${colour}"><circle cx="20" cy="11" r="7"/><circle cx="28.5" cy="17.5" r="7"/><circle cx="25" cy="27.5" r="7"/><circle cx="15" cy="27.5" r="7"/><circle cx="11.5" cy="17.5" r="7"/></g><circle cx="20" cy="20" r="5.5" fill="#FFC23C"/></svg>`;
// n flowers in a little cluster, so the group is easy to count at a glance
const flowers = (x, y, n, colour, s, side) => `<span style="${at(x, y, side)};width:${s * 2.4}px;height:${s * 1.9}px" aria-hidden="true">${
  Array.from({ length: n }, (_, i) => flower((i % 2) * s * 0.85 + Math.floor(i / 2) * s * 0.35, (i % 2 ? s * 0.6 : 0) + Math.floor(i / 2) * s * 0.3, colour, s)).join('')}</span>`;
const DICE = { 3: [[10, 10], [27, 27], [44, 44]], 4: [[12, 12], [42, 12], [12, 42], [42, 42]], 5: [[10, 10], [44, 10], [27, 27], [10, 44], [44, 44]] };
const dice = (x, y, n, s, side) => `<svg style="${at(x, y, side)};width:${s}px;height:${s}px;opacity:.75" viewBox="0 0 54 54" aria-hidden="true">
  <rect x="1" y="1" width="52" height="52" rx="12" fill="#fff"/>${DICE[n].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="5" fill="#7FCB9A"/>`).join('')}</svg>`;
const sun = (x, y, s) => `<svg style="${at(x, y, 'right')};width:${s}px;height:${s}px" viewBox="0 0 64 64" aria-hidden="true">
  <g stroke="#FFC23C" stroke-width="5" stroke-linecap="round"><path d="M32 4v8M32 52v8M4 32h8M52 32h8M12 12l6 6M46 46l6 6M52 12l-6 6M18 46l-6 6"/></g><circle cx="32" cy="32" r="15" fill="#FFC23C"/></svg>`;

const LETTER_COLOURS = ['#7B61FF', '#F2544A', '#2EC4A6', '#4DB3FF'];

// letters: the stage's own letters or sounds (up to four drift in the sky)
// card: the home page's window onto the game, a short box with a row of bubbles across the middle. Pieces sit in its
// corners and along the top, and flowers on the hills, so the bubbles stay clear.
export function wordScene({ down = false, small = false, card = false, letters = ['a', 'b', 's', 'm'] } = {}) {
  const L = letters.slice(0, 4);
  const size = card ? (small ? 24 : 32) : small ? 36 : down ? 38 : 44, c = card ? (small ? 60 : 88) : small ? 70 : down ? 74 : 116;
  const spots = card
    ? [[30, 4, 'left', -3], [28, 6, 'right', 2], [5, 50, 'left', -2], [5, 46, 'right', 3]]          // along the top, then the sides
    : down
    ? [[8, 26, 'right', -3], [14, 50, 'right', 2], [6, 72, 'right', -2], [16, 88, 'right', 3]]       // right of the stops
    : [[28, 6, 'left', -3], [34, 10, 'right', 2], [6, 32, 'right', -2], [4, 80, 'left', 3]];        // above, beside, below
  const clouds = card ? cloud(4, 4, c, 'left') + cloud(6, 10, c * 0.8, 'right')
    : down ? cloud(6, 3, c, 'right') + cloud(60, 2, c * 0.8, 'left') : cloud(5, 3, c, 'left') + cloud(46, 2, c * 0.85, 'left') + cloud(4, 8, c * 0.9, 'right');
  return `<div class="ll-scene" style="${box}">${hills('#C7EBB5', '#A9DD95', small ? 16 : 18)}${clouds}${
    L.map((ch, i) => letter(ch, spots[i][0], spots[i][1], size, LETTER_COLOURS[i], spots[i][2], spots[i][3])).join('')}</div>`;
}

export function numberScene({ down = false, small = false, card = false } = {}) {
  const f = card ? (small ? 16 : 20) : small ? 20 : 28, d = card ? (small ? 30 : 38) : small ? 36 : down ? 46 : 54, s = card ? (small ? 34 : 52) : small ? 46 : 70;
  const parts = card
    ? [sun(2, 4, s), dice(3, 6, 4, d, 'left'), flowers(26, 4, 3, '#7B61FF', f, 'left'), flowers(24, 6, 2, '#F2544A', f, 'right'),
       flowers(6, 76, 4, '#4DB3FF', f, 'left'), dice(5, 70, 5, d, 'right')]
    : down
    ? [sun(4, 3, s), dice(6, 30, 3, d, 'right'), dice(10, 62, 5, d, 'right'), flowers(8, 46, 3, '#7B61FF', f, 'right'), flowers(4, 80, 4, '#4DB3FF', f, 'right'), flowers(52, 2, 2, '#F2544A', f, 'left')]
    : [sun(3, 4, s), dice(4, 6, 4, d, 'left'), dice(32, 6, 3, d, 'left'), flowers(46, 5, 3, '#7B61FF', f, 'left'),
       flowers(20, 82, 2, '#F2544A', f, 'left'), dice(38, 80, 5, d, 'right'), flowers(6, 82, 4, '#4DB3FF', f, 'right')];
  return `<div class="ll-scene" style="${box}">${hills('#BFE8CC', '#9FDBB4', small ? 16 : 18)}${parts.join('')}</div>`;
}

// Hide scene pieces that touch a map stop or its label (call after the map draws, and after a resize). `avoid` names
// what to keep clear instead: the home page's game windows keep their bubbles clear.
export function tidyScene(root = document, avoid = '.map-stop, .np-stop') {
  const stops = [...root.querySelectorAll(avoid)].map(el => el.getBoundingClientRect());
  if (!stops.length) return;
  const pad = 6, near = (a, b) => a.left - pad < b.right && b.left - pad < a.right && a.top - pad < b.bottom && b.top - pad < a.bottom;
  for (const el of root.querySelectorAll('.ll-scene > :not(.ll-hills)')) {
    el.style.visibility = '';
    if (stops.some(r => near(el.getBoundingClientRect(), r))) el.style.visibility = 'hidden';
  }
}
