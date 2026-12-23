# Notes for anyone changing it

- `src/engine.js`: the 20 sound laws, spelling, syllables, likeness of words, borrowing of typed words
- `src/data.js`: the word list, the song, the 64 singers, and what people (not laws) did to the song
- `src/song.js`: works out the song for any singer, and the history of any one word in it
- `src/tune.js`: the tune, one bar to a stressed syllable, and how each singer varies it
- `src/voice.js`: the voice, string, air and room, as plain arrays of sound
- `src/scene.js`: the picture through the door for any year
- `src/main.js`, `src/page.html`: the page
- `src/read.html`: the frame round the page to read
- `src/share.js`: the address of the site, and what a shared link shows
- `node build.js` writes `index.html`. `node text.js` writes `README.md`, `SINGERS.md`, `WORDS.md`, `read.html`, `sitemap.xml` and `llms.txt`. `node preview.js` draws the picture for shared links.

Tests: `node test/engine.test.js`, `node test/audio.test.js`, and `node test/page.test.js` with jsdom on NODE_PATH.

Things to keep true:

- Never type a changed word by hand. Change a law or an old form and rebuild.
- The words for lamps and ewes must meet only in the hills (650), and coming in and going dark only on the shore (640).
- Every line keeps its stressed syllables: 4 3 3 4 4 4. The tune hangs on it.
- The hills keep the low part and the shore the high part, so the two still fit in year 1000.
- Hill words have no sh of their own. Shan is borrowed.
- The first and fourteenth singers share a name. So does the last singer on the shore, after the laws: Dosira, Dwira.
