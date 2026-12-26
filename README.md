# Samay Ke Dohe (समय के दोहे)

A simple fan website for the closing couplet that Samay (Time) speaks at the end of each episode of B. R. Chopra's *Mahabharat* (1988). Each couplet is shown in Hindi with an English translation, and the original audio clip.

## Run it on your computer

The page loads `data/quotes.json`, so it needs a local server. Opening `index.html` by double-clicking will not work.

```
cd samay-ke-dohe
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Project layout

```
index.html        page structure
style.css         the old-paper look
app.js            cards, audio player, scroll reveal, #ep deep links
data/quotes.json  every couplet, one entry per episode
audio/            mp3 clips (not committed to the repo)
```

## What the page shows

- One card per episode: the Hindi couplet, an optional Roman-script line, the English translation and an audio player
- Cards fade in as you scroll (no animation for visitors who prefer reduced motion)
- Direct episode links via `#ep1`, `#ep2`, and so on
- Keyboard and screen reader support

## Contribute

Most contributions only need a small edit to `data/quotes.json`. See [CONTRIBUTING.md](CONTRIBUTING.md).

## Licence and credits

The website code is released under the MIT licence (see `LICENSE`).

The serial, its dialogue, couplets and audio are not covered by that licence. *Mahabharat* was created by B. R. Chopra, directed by Ravi Chopra and written by Pandit Narendra Sharma and Rahi Masoom Raza, with Samay voiced by Harish Bhimani. All rights belong to their original owners, including B. R. Films and Pen Studios.

This is an unofficial, non-commercial fan project. Audio clips are not stored in this repository. If a rights holder asks for any text or audio to be removed, it will be removed. Contact: [open an issue on GitHub](https://github.com/ha7shu/mahabharat/issues).
