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

Live voice sample lines are loaded from a public txtnode note:

https://txtnode.com/notes/seraphichaze-voice

The note is editable without login. Add one sample per line in this format:

```text
Title | assets/voice/file-name.mp3 | Optional note
```

Examples:

```text
Voice reel | assets/voice/voice-reel.mp3 | Character voices and narration
Character demo | assets/voice/character-demo.mp3 | Dramatic voice
Short demo | assets/voice/short-demo.wav | Soft and calm tone
```

Upload the audio files to `assets/voice/` in this repo first. Then add or edit the lines in the txtnode note. Blank lines and lines starting with `#` are ignored. The player supports mp3, wav, ogg, m4a, aac, flac, opus and webm.

The page connects to the txtnode note through Socket.IO on every load. If txtnode is unavailable, the player falls back to `voice-semples.text` in this repo. Keep audio files inside `assets/voice/` and use simple lowercase file names without spaces.

The public txtnode note can be edited by anyone who has the link, so only share it with people you trust.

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
