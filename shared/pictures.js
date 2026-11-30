// Learning Labs painted pictures: one soft, simple style (design sheet D, "Blocks and pictures"). Drawn for us,
// so no licence questions. Each is a symbol in one hidden sprite, added to the page once (addSprite), and drawn
// with <use>, so a ten frame of apples doesn't repeat the gradients ten times.
const g = (id, a, b, cx = 0.36, cy = 0.34) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="0.75"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></radialGradient>`;

const SYMBOLS = {
  apple: `<path d="M20 12c-3-3-11-3-12 6-1 8 5 16 12 16s13-8 12-16c-1-9-9-9-12-6z" fill="url(#llg-apple)"/>
    <path d="M20 12c0-4 2-6 5-7" stroke="#7A5A3A" stroke-width="2.5" fill="none" stroke-linecap="round"/>
    <path d="M21 9c3-3 7-2 8 0-3 2-6 2-8 0z" fill="#5DB06B"/>`,
  fish: `<path d="M27 20l10-7.5v15z" fill="#E07B1E"/>
    <ellipse cx="17" cy="20" rx="13" ry="9" fill="url(#llg-fish)"/>
    <path d="M19.5 13.2c2 4.2 2 9.4 0 13.6" stroke="#E07B1E" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".7"/>
    <circle cx="10" cy="18.2" r="2.3" fill="#1D2340"/><circle cx="9.3" cy="17.5" r=".75" fill="#FFFFFF"/>`,
  leaf: `<path d="M7 33C7 17 17 7 33 7c0 16-10 26-26 26z" fill="url(#llg-leaf)"/>
    <path d="M7.5 32.5C14 25 21 18 29 11" stroke="#3E8A4C" stroke-width="1.8" fill="none" stroke-linecap="round"/>`,
  flower: `<g fill="url(#llg-petal)"><circle cx="20" cy="11.5" r="6.6"/><circle cx="28.1" cy="17.4" r="6.6"/><circle cx="25" cy="26.9" r="6.6"/><circle cx="15" cy="26.9" r="6.6"/><circle cx="11.9" cy="17.4" r="6.6"/></g>
    <circle cx="20" cy="20" r="5.4" fill="url(#llg-sun)"/>`,
  ladybug: `<ellipse cx="20" cy="10.5" rx="7" ry="5" fill="#1D2340"/>
    <circle cx="17" cy="9.4" r="1.1" fill="#FFFFFF"/><circle cx="23" cy="9.4" r="1.1" fill="#FFFFFF"/>
    <ellipse cx="20" cy="23" rx="13" ry="12" fill="url(#llg-bug)"/>
    <path d="M20 11.5v23" stroke="#1D2340" stroke-width="1.6"/>
    <g fill="#1D2340"><circle cx="14" cy="19.5" r="2.6"/><circle cx="26" cy="19.5" r="2.6"/><circle cx="14.8" cy="28" r="2.2"/><circle cx="25.2" cy="28" r="2.2"/></g>`,
  // Counters for ten frames and number bonds: blue for what's there, sun for what's added
  dot: `<circle cx="20" cy="20" r="14" fill="url(#llg-dot)"/>`,
  'dot-sun': `<circle cx="20" cy="20" r="14" fill="url(#llg-dotsun)"/>`
};
export const PICTURES = Object.keys(SYMBOLS);

export const SPRITE = `<svg xmlns="http://www.w3.org/2000/svg" width="0" height="0" style="position:absolute;width:0;height:0;overflow:hidden" aria-hidden="true" focusable="false">
<defs>${g('llg-apple', '#F48AA2', '#C93A5E', 0.35, 0.35)}${g('llg-fish', '#FFD08A', '#F08A24')}${g('llg-leaf', '#A8DE93', '#4E9E5C')}
${g('llg-petal', '#F9B8C8', '#E1567A')}${g('llg-sun', '#FFE7A3', '#F6B21E', 0.38, 0.35)}${g('llg-bug', '#F7837A', '#C8322B')}
${g('llg-dot', '#7DBDE9', '#2F7FBF')}${g('llg-dotsun', '#FFE7A3', '#F6B21E', 0.38, 0.35)}</defs>
${Object.entries(SYMBOLS).map(([k, v]) => `<symbol id="ll-${k}" viewBox="0 0 40 40">${v}</symbol>`).join('\n')}
</svg>`;

// Add the sprite to the page once
export function addSprite(doc = document) {
  if (doc.getElementById('ll-sprite')) return;
  const box = doc.createElement('div'); box.id = 'll-sprite'; box.innerHTML = SPRITE;
  doc.body.prepend(box);
}
// The markup for one picture (for htm: html`<svg ...><use href=...></svg>` is built by the game)
export const picHref = name => `#ll-${name}`;
