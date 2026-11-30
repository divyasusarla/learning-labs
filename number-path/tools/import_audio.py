#!/usr/bin/env python3
"""Import Number Path recordings from the recorder's zip into number-path/audio/ and rebuild its manifest.json.

Usage (from the learning-labs folder):
       python3 number-path/tools/import_audio.py ~/Downloads/number-path-audio-YYYY-MM-DD.zip
       python3 number-path/tools/import_audio.py --encode-all     (re-make every compressed copy)

The recorder is tools/record.html?game=number-path. This uses Word Path's importer (word-path/tools/import_audio.py)
with the same clean-up: it trims the silence around each take, evens out the volume, saves a small .m4a copy
(macOS afconvert) beside the .wav master, and remembers which takes it has imported, so recordings can arrive in
batches. Number Path has no letter sounds: every clip is a number (num-7), a word (word-apples) or a line
(say-find), and only ids listed in number-path/script.js are imported; anything else is skipped and listed.
"""
import importlib.util, json, re, subprocess, sys
from pathlib import Path

GAME = Path(__file__).resolve().parent.parent              # number-path/
spec = importlib.util.spec_from_file_location('wp_import_audio', GAME.parent / 'word-path' / 'tools' / 'import_audio.py')
ia = importlib.util.module_from_spec(spec); spec.loader.exec_module(ia)

def script_ids():
    """The clip ids in script.js, read with Node (script.js builds them from the levels)."""
    out = subprocess.run(['node', '--input-type=module', '-e',
                          f"import('{(GAME / 'script.js').as_uri()}').then(m => console.log(JSON.stringify(m.SCRIPT.map(c => c.id))))"],
                         capture_output=True, text=True, check=True)
    return set(json.loads(out.stdout))

def point_at(audio_dir, known):
    """Aim Word Path's importer at Number Path: its folder, no letter sounds, and only Number Path's clip ids."""
    ia.ROOT, ia.AUDIO = GAME, Path(audio_dir)
    ia.sound_list = lambda: {}
    ia.kind_of = lambda cid, kinds: (None if not cid or cid not in known else 'word' if re.match(r'^(num|word)-', cid) else 'phrase')

if __name__ == '__main__':
    point_at(GAME / 'audio', script_ids())
    args = sys.argv[1:]
    if args == ['--encode-all']: ia.encode_all(); sys.exit()
    if len(args) != 1: sys.exit(__doc__)
    ia.main(args[0])
