# Contributing

Thank you for helping. The easiest way is to add or fix one couplet in `data/quotes.json`.

## Add a couplet

Add one object to the list, one per episode:

```json
{
  "episode": 2,
  "hindi": ["first line of the couplet", "second line of the couplet"],
  "english": "Your own English translation.",
  "audio": "audio/ep02_closing.mp3"
}
```

- `hindi` has exactly two lines, in Devanagari, as spoken in the episode. Omit trailing `॥`; the site adds it automatically.
- `english` must be your own words, not copied from another website.
- `transliteration` is optional: the two lines in Roman letters. Add it only if you are sure of the spelling.
- `audio` is the file name the clip will have. The clip itself is added by a maintainer.

## Help with the audio without uploading it

Please do not upload audio files or pull requests with mp3s. In the pull request description, give:

- the episode number
- the link to the official episode on the Pen Studios YouTube channel
- the start and end time of the couplet (for example 41:12 to 41:38)

A maintainer will cut the clip.

## Before you open a pull request

1. Check that `data/quotes.json` is valid JSON.
2. Run the site locally (see README) and confirm your card shows up.
3. Keep one episode per pull request when you can, so reviews stay easy.

## Not accepted

- Audio, video or screenshots from the serial
- Text copied from other websites
- Ads, trackers or anything commercial
