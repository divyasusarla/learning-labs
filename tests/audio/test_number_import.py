"""Number Path's importer with made-up recordings: known clips come in cleaned, with a manifest; anything else is
skipped; a take already imported unchanged is skipped the second time. Run: python3 -m unittest discover -s tests/audio
"""
import importlib.util, io, json, math, struct, sys, tempfile, unittest, wave, zipfile
from pathlib import Path
from unittest import mock

ROOT = Path(__file__).resolve().parents[2]
spec = importlib.util.spec_from_file_location('np_import_audio', ROOT / 'number-path' / 'tools' / 'import_audio.py')
np_import = importlib.util.module_from_spec(spec); spec.loader.exec_module(np_import)
ia = np_import.ia

def take(seconds=0.6, rate=22050, lead=0.3):
    """A WAV take: silence, a tone (the voice), silence."""
    n, k = int(rate * seconds), int(rate * lead)
    x = [0.0] * k + [0.3 * math.sin(2 * math.pi * 220 * i / rate) for i in range(n)] + [0.0] * k
    buf = io.BytesIO()
    with wave.open(buf, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate)
        w.writeframes(struct.pack(f'<{len(x)}h', *(int(v * 32767) for v in x)))
    return buf.getvalue()

class NumberImport(unittest.TestCase):
    def setUp(self):
        self.dir = tempfile.TemporaryDirectory()
        self.audio = Path(self.dir.name) / 'audio'
        np_import.point_at(self.audio, {'num-7', 'word-apples', 'say-find'})
        self.zip = Path(self.dir.name) / 'number-path-audio.zip'
        with zipfile.ZipFile(self.zip, 'w') as z:
            for name in ['num-7.wav', 'word-apples.wav', 'say-find.wav', 'say-something-else.wav', 'name-a.wav']:
                z.writestr(name, take())
    def tearDown(self):
        self.dir.cleanup()

    def run_import(self):
        out = io.StringIO()
        with mock.patch('sys.stdout', out), mock.patch.object(ia, 'encode', lambda cid: False):
            ia.main(str(self.zip))
        return out.getvalue()

    def test_imports_known_clips_and_skips_the_rest(self):
        out = self.run_import()
        manifest = json.loads((self.audio / 'manifest.json').read_text())
        self.assertEqual(manifest['clips'], ['num-7', 'say-find', 'word-apples'])
        self.assertIn('3 clips now recorded', out)
        self.assertIn('say-something-else.wav', out); self.assertIn('name-a.wav', out)
        self.assertNotIn('letter sounds', out)
        with wave.open(str(self.audio / 'num-7.wav')) as w:
            self.assertLess(w.getnframes() / w.getframerate(), 0.85, 'silence around the take is trimmed')

    def test_a_take_already_imported_is_skipped(self):
        self.run_import()
        self.assertIn('Skipped 3 takes already imported unchanged', self.run_import())

if __name__ == '__main__':
    unittest.main()
