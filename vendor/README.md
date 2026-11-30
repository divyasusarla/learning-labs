# vendor/

Third-party files kept in the repo so the games load without outside servers: school networks can block CDNs, and
nothing should reach another site while a child plays (PRINCIPLES.md, "No tracking").

| File | Source | Licence |
|---|---|---|
| `preact-htm.module.js` | htm@3.1.1 `preact/standalone.module.js` (Preact + htm bundled), the same file as Word Path's | MIT (Preact), Apache-2.0 (htm, see `htm-LICENSE`) |
| `fredoka/` | Fredoka (variable, latin subset), the same file as Word Path's: the font for everything | SIL OFL 1.1, see `fredoka/OFL.txt` |
| `lucide/` | lucide-static icon font, the same file as Word Path's | ISC, see `lucide/LICENSE` |
| `fonts/andika-400-latin.woff2`, `fonts/andika-700-latin.woff2` | Andika v27 from Google Fonts (latin subset). Not used yet: kept for the planned fix to capital I and small l among letter names, which look alike in Fredoka | SIL OFL 1.1, see `fonts/Andika-OFL.txt` |

The painted pictures (`shared/pictures.js`) are drawn for this project, so nothing to licence.

To update one, download the new version over the old file and run the checks locally before pushing.
