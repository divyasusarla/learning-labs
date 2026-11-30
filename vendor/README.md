# vendor/

Third-party files kept in the repo so the games load without outside servers: school networks can block CDNs, and
nothing should reach another site while a child plays (PRINCIPLES.md, "No tracking").

| File | Source | Licence |
|---|---|---|
| `preact-htm.module.js` | htm@3.1.1 `preact/standalone.module.js` (Preact + htm bundled), the same file as Word Path's | MIT (Preact), Apache-2.0 (htm, see `htm-LICENSE`) |
| `fonts/andika-400-latin.woff2`, `fonts/andika-700-latin.woff2` | Andika v27 from Google Fonts (latin subset): a literacy typeface with single-storey a and g and distinct I, l and 1 | SIL OFL 1.1, see `fonts/Andika-OFL.txt` |
| `fonts/lexend-latin.woff2` | Lexend v26 from Google Fonts (variable weight, latin subset), for headings and grown-up text | SIL OFL 1.1, see `fonts/Lexend-OFL.txt` |

The painted pictures (`shared/pictures.js`) and icons (`shared/icons.js`) are drawn for this project, so nothing to licence.

To update one, download the new version over the old file and run the checks locally before pushing.
