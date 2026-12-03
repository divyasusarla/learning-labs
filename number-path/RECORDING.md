# Recording Number Path

Number Path says 101 different things: the numbers 0 to 20, the numbers 3 to 20 again as questions ("seven?", for the
end of "Four and how many make seven?"; eleven? to twenty? are recorded ahead for bonds to 20 in Grade 1), 9 words
(apple, apples, fish …) and about 50 lines. Until
a clip is recorded, the device voice says it, so you can record a batch at a time and the game picks each one up.

1. Open the recorder: https://divyasusarla.github.io/learning-labs/tools/record.html?game=number-path
   (or http://127.0.0.1:8770/tools/record.html?game=number-path with `python3 tools/serve.py` running).
2. Allow the microphone. Use a quiet room with soft things around, about a hand's width from the laptop.
3. Pick a batch. **Not recorded yet** comes first: every clip the game doesn't have a recording for. The others
   are one per stage. Each card shows what to say and how. Press **Record** (or Space), say it, press
   **Stop**. It plays back; redo it if it's not right. Takes are kept in the browser, so you can stop any time.
4. Press **Download all** when you're done. It saves `number-path-audio-<date>.zip` to Downloads.
5. Tell Claude it's there, or import it yourself from the learning-labs folder:

   ```bash
   python3 number-path/tools/import_audio.py ~/Downloads/number-path-audio-2026-12-01.zip
   ```

   The importer trims the silence, evens out the volume, makes a small .m4a copy of each, updates
   `number-path/audio/manifest.json`, and skips takes it has already imported. Then open a pull request as usual.

## Pieces joined to numbers

Many sentences are put together from pieces: "Find" + *seven*, *seven* + "is" + *four* + "and" + *three*. The
card marks these with "…" where a number joins on:

- **"Find …"**: a number follows. Say just "Find", keeping your voice up at the end, as if the number is coming.
- **"… is …"**: numbers on both sides. Say just "is", level, the way it sounds in the middle of a sentence.
- **"… make ten."**: a number comes before. Say it as the end of a sentence.

Numbers are said on their own, clearly, the way you'd count slowly. After the first batch, listen to a few joined
sentences in the game ("Seven is four and three") before recording the rest: if they sound choppy, we can change
how they're joined (shorter gaps, or whole recorded sentences for the most common ones).
