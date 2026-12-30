# SeraphicHaze Portfolio

A static dark portfolio for SeraphicHaze with a Pinterest style gallery, clickable lightbox posts and a voice sample player driven by a plain text file.

No build step is required. Open `index.html` through any static server, or upload the contents of this folder to any static host.

## Pages

| File | Purpose |
| --- | --- |
| `index.html` | Home page with hero, about, services, voice samples, featured feed and contact links |
| `gallery.html` | Full gallery for Instagram and both YouTube channels with filters and a lightbox |
| `voice-semples.text` | List of voice samples shown on the home page |
| `data.js` | Gallery post data |
| `app.js` | Gallery, lightbox, navigation and voice player logic |
| `styles.css` | All styling |

## Voice samples

You can upload audio files in two ways.

**Option 1: Upload to this repo**

1. Open `assets/voice/` on GitHub.
2. Click **Add file**, then **Upload files**.
3. Drag your mp3 or wav files in and click **Commit changes**.
4. Open `voice-semples.text` in the repo root and add one line per sample:

```text
Voice reel | assets/voice/voice-reel.mp3 | Character voices and narration
```

**Option 2: Use an external direct audio link**

Upload the audio to any public host that gives a direct file link, then add it to `voice-semples.text`.

Do not use YouTube page links, Instagram page links or Google Drive preview links. The player needs a direct audio URL.

Edit `voice-semples.text` and add one sample per line:

```text
Title | https://example.com/voice-reel.mp3 | Optional note
```

A direct audio URL on its own also works:

```text
https://example.com/demo.wav
```

Blank lines and lines starting with `#` are ignored. The player supports direct audio links such as mp3, wav, ogg, m4a, aac, flac, opus and webm. Keep the file name exactly `voice-semples.text` because the page loads that path.

If the file has no active lines, the page shows the built in empty state. When links are added, the player builds the list automatically on the next page load.

## Gallery data

All gallery posts live in `data.js` inside `window.POSTS`. Each post has a source, channel, title, caption, date, local image, aspect ratio and original link. YouTube posts also have a `videoId`. Instagram video posts point to local mp4 files so the lightbox can play them without relying on expiring Instagram URLs.

To add a new post, add an object to `window.POSTS` and place its image in `assets/ig/` or `assets/yt/`. Mark it `featured: true` if it should appear in the home page feed.

## Local preview

Run a small static server from this folder:

```sh
npx serve .
```

or with Python:

```sh
python -m http.server 8080
```

Then open `http://localhost:8080`.

The voice file is loaded with `fetch`, so use a local server instead of opening the HTML directly from the file system when testing voice samples.

## Deploying

This is a plain static site. Upload the whole folder to Netlify, Cloudflare Pages, GitHub Pages, Vercel or any shared host. There is nothing to compile and no server side code.

## Credits and assets

Profile images and post thumbnails come from the public SeraphicHaze profiles on Discord, Instagram and YouTube. The Discord avatar was resolved from user ID `1305039325569744980`.
