# XPDevs Videos

A static, no-account front end for the Internet Archive’s film and audio collections.

XPDevs Videos turns archive.org’s public metadata into a familiar video-site experience: browse curated shelves, search the catalogue, watch films or listen to music in a custom player, build a local library, and read the public reviews attached to Archive items.

- **No build step**
- **No backend or database**
- **No accounts, uploads, analytics or advertising**
- **No API keys or environment variables**
- **HTML, CSS and JavaScript only**

---

## Contents

- [What it does](#what-it-does)
- [Quick start](#quick-start)
- [Deploying](#deploying)
- [Opening Internet Archive URLs](#opening-internet-archive-urls)
- [Project structure](#project-structure)
- [How it works](#how-it-works)
- [Local data and privacy](#local-data-and-privacy)
- [Browser support](#browser-support)
- [Known limitations](#known-limitations)
- [Development notes](#development-notes)
- [Content, rights and attribution](#content-rights-and-attribution)
- [License](#license)
- [Release checklist](#release-checklist)

---

## What it does

### Discovery

- **Curated shelves:** feature films, film noir, sci-fi and horror, animation, silent films, short films, comedy, classic television, and music.
- **Home feed:** popular Archive films plus optional **Continue watching** and **From your subscriptions** shelves.
- **Live Archive search:** title, creator and subject queries with collection, creator, year-range and sort filters.
- **Sorting:** best match, most viewed, newest, oldest and A–Z.
- **Client-side result reranking and deduplication.**
- **Recent searches** stored in the browser.
- **Random film** discovery.
- **Channel pages** built from Archive creator metadata, with film grids, sorting, subscription state and an About tab.
- **Music discovery** through the Music category, a Music & audio shelf, and audio-aware search results.

### Playback

- Custom video and audio player with:
  - Scrubber, buffer display and time readout
  - Play/pause, mute and volume
  - Playback speed from 0.5× to 2×
  - Picture-in-picture for video
  - Theatre mode and fullscreen
  - Keyboard shortcuts: Space/K play or pause, J/L skip 10 seconds, arrows seek 5 seconds or adjust volume, 0–9 jump through the runtime, M mute, T theatre, F fullscreen, / focus search, Esc close panels
  - Resume position and autoplay preferences
  - Playlist queues with previous/next controls
- **Timeline hover preview** with a frame from the video and a timestamp.
- **Card hover preview** that reveals a paused frame from the actual video after a short hover delay.
- **Audio mode:** centered cover artwork over a gradient made from the cover, with the same player controls. Picture-in-picture is hidden for audio.
- **Fallbacks:** if an item has no browser-playable derivative, the page embeds the Internet Archive’s own player. Playback failures offer retry and fallback actions.

### Library

Stored locally in the browser:

- History with progress and resume points
- Liked items
- Watch later
- Playlists: create, rename, delete, add/remove, and play all
- Subscriptions to Archive creators
- Search history
- Recommendation dismissals

Settings can export the library as JSON or clear all local data.

### Reviews

When an Internet Archive item contains public reviews, the watch page displays them read-only:

- Average rating and review count
- Star rating or **Unrated** state
- Reviewer name and profile link where available
- Review date, title and text
- Long-review expansion
- Show all / show fewer reviews
- Direct link to the item’s reviews on archive.org

There is no posting, replying or moderation. Reviews come from the Archive exactly as returned by its metadata API.

### Interface

- Responsive desktop and mobile layouts
- Light, dark and system themes
- Collapsible desktop sidebar, mobile drawer and bottom navigation
- Mobile search mode
- Accessible labels and keyboard focus states
- Reduced-motion support
- Toast messages, skeleton loaders, confirmations and empty/error states
- Local fonts: no third-party font requests

---

## Quick start

The project has no install step. It only needs a static file server and an internet connection.

```bash
# from this directory
python3 -m http.server 8787 --bind 127.0.0.1
```

Open:

```text
http://127.0.0.1:8787/
```

Do not open `index.html` directly through `file://`. Browsers restrict `fetch` and cross-origin behaviour on file URLs; the Archive API calls and subpages should be served over HTTP.

Any static server works:

```bash
npx serve .
```

or:

```bash
php -S 127.0.0.1:8787
```

### Pages

| Page | Path |
| --- | --- |
| Home | `/` |
| Search and browse | `/search/` |
| Watch or listen | `/watch/?id={identifier}` |
| Library | `/library/?tab=history` |
| Creator channel | `/channel/?creator={name}` |
| About and privacy | `/about/` |

---

## Deploying

This is a zero-build static site. Upload the repository contents to any static host:

- Cloudflare Pages
- Netlify
- GitHub Pages
- Vercel static output
- S3 / CloudFront
- nginx / Apache
- Any other static file host

Requirements:

- Preserve the directory structure, including `search/`, `watch/`, `library/`, `channel/`, `about/`, `js/` and `fonts/`.
- Serve the correct MIME types for `.html`, `.css`, `.js`, `.svg` and `.woff2`.
- Serve over HTTP or HTTPS. HTTPS is strongly recommended for public release.
- No rewrite rule is required. Each page has its own `index.html`.
- No environment variables, secrets or server-side runtime are used.

The site uses relative paths and `data-root` attributes, so it also works when mounted under a subdirectory.

### Do not publish workspace-only directories

Exclude these from public deployment or a source release:

- `.freebuff/` — local Freebuff workspace metadata
- `.cloud-attachments/` — local chat attachments

They are ignored by their own `.gitignore` files, but should not be copied into a public upload either.

### Asset cache versioning

The HTML files reference CSS and JavaScript with a shared cache tag, currently:

```text
?v=8
```

After changing `ui.css`, `player.css` or any file in `js/`, bump that tag consistently in all six page HTML files so returning visitors receive the new assets.

---

## Opening Internet Archive URLs

The home page includes an **Open an Archive link** field. The same resolution is available from the main search box and from `watch/?id=…`.

Supported inputs include:

```text
https://archive.org/details/{identifier}
https://archive.org/embed/{identifier}
https://archive.org/download/{identifier}/{file}
https://archive.org/metadata/{identifier}
https://archive.org/metadata/{identifier}/reviews
https://archive.org/services/img/{identifier}
https://archive.org/stream/{identifier}/{file}
https://ia800000.us.archive.org/0/items/{identifier}/{file}
www.archive.org/details/{identifier}
archive.org/details/{identifier}
```

Also accepted:

- URLs with query strings, such as `?start=30`
- URLs with trailing paths such as `/reviews` or `/page/n1`
- URLs with `?id=` or `?identifier=`
- URLs without a scheme

A file-level URL resolves to its **item**, not necessarily the exact file. XPDevs Videos chooses the best browser-playable derivative available for that item.

Non-Archive hosts and invalid item URLs are rejected with a toast.

---

## Project structure

```text
.
├── index.html              # Home
├── search/index.html       # Search and browse
├── watch/index.html        # Watch or listen
├── library/index.html      # History, likes, later, playlists, subscriptions
├── channel/index.html      # Archive creator channel
├── about/index.html        # About, sources, privacy, shortcuts
├── js/
│   ├── core.js             # Archive client, catalog, formatting, local storage, ranking, recommendations
│   ├── app.js              # Shell, navigation, search suggestions, settings, router
│   ├── ui.js               # Icons, cards, sheets, toasts, playlist UI, card menus, hover frames
│   ├── home.js             # Home feed and shelves
│   ├── search.js           # Search, filters and pagination
│   ├── watch.js            # Watch page, metadata, reviews, related content
│   ├── player.js           # Custom video and audio player
│   ├── library.js          # Local library pages
│   ├── channel.js          # Creator channel pages
│   └── about.js            # About content
├── ui.css                  # Shared interface styles
├── player.css              # Player styles
├── favicon.svg             # XPDevs mark
├── fonts/                  # Local WOFF2 fonts and OFL licence texts
└── README.md
```

There is no package manager, bundler, transpiler or generated build directory.

---

## How it works

All work happens in the browser:

1. **Search** uses the Archive’s public `advancedsearch.php` endpoint.
2. **Item details** come from `metadata/{identifier}`.
3. **Playback** points directly at the item’s own MP4 or audio derivative under `download/{identifier}/{file}`.
4. **Covers** come from `services/img/{identifier}`.
5. **Fallback playback** uses the Archive’s `embed/{identifier}` player when no browser-playable file exists.
6. **Reviews** are read from the `reviews` branch returned by the metadata endpoint.

Media bytes are served by archive.org, not by XPDevs Videos.

### Archive client behaviour

- Responses are cached in memory for five minutes.
- Identical in-flight requests are shared.
- Requests retry up to three times with a timeout.
- Search results are deduplicated and reranked locally by title/creator match, prefix and typo tolerance.
- Image and media failures fall back to the poster or an error state where possible.

### Local recommendations

The “Don’t recommend this” filter is local and transparent. It hides the exact item and close matches sharing a creator, two or more subjects, or distinctive title words. There is no trained model or server profile. Settings can reset the hidden list.

---

## Local data and privacy

XPDevs Videos does **not** run a server, create accounts, or send a library profile anywhere.

Data is stored under `or-` keys in `localStorage`:

| Key | Purpose |
| --- | --- |
| `or-prefs` | Theme, autoplay, resume, sidebar, volume, mute, speed |
| `or-searches` | Recent searches |
| `or-history` | Watched items, timestamps and resume positions |
| `or-liked` | Liked items |
| `or-later` | Watch later items |
| `or-playlists` | User-created playlists |
| `or-subs` | Followed Archive creators |
| `or-dismissed` | Local recommendation exclusions |

The library lives only in this browser and is tied to the site’s origin. Changing the domain, port or scheme (for example, moving from HTTP to HTTPS) starts a separate library. It is not synced across devices. Clearing browser storage or using **Clear everything** in Settings removes it permanently. **Export library** downloads a JSON snapshot.

Network requests made by the app go to archive.org for:

- Search and metadata
- Cover images
- Video and audio files
- Poster/frame previews

The app itself adds no analytics, advertising, tracking pixels or third-party scripts. Requests to archive.org are still ordinary HTTP requests and are subject to the Internet Archive’s own policies and server logs.

When an item uses the Archive iframe fallback, that embedded page is controlled by the Internet Archive and may load its own assets and scripts.

---

## Browser support

A modern browser is required.

Expected to work in current versions of:

- Chrome / Edge / Chromium
- Firefox
- Safari on macOS and iOS
- Mobile Chrome and Samsung Internet

The app uses modern JavaScript (`fetch`, `URL`, `Map`, `Set`, async/await), CSS grid, `localStorage`, and native `<video>`/`<audio>` playback.

Feature-specific notes:

- Picture-in-picture requires browser support and is video-only.
- Fullscreen behaviour varies slightly by browser and iOS version.
- Hover frame previews require a hover-capable pointer and a playable video derivative; otherwise the poster remains.
- Private browsing may block or discard `localStorage`.
- Autoplay with sound may be blocked until the user interacts.
- Internet Explorer is not supported.

---

## Known limitations

- No accounts, uploads, comments of its own, or cross-device sync.
- Reviews are read-only; posting and replies happen on archive.org, not here.
- No subtitle/caption selector, quality selector, casting, or offline downloads.
- Channel pages query moving-image items only; music-only creators may have an empty channel grid.
- Search is capped at 20 pages per query.
- Playlist queues are playlist-based; there is no drag-and-drop queue builder.
- Archive metadata is third-party and can be missing, incomplete, inconsistent, or incorrect.
- Item availability, playback formats and licence information depend entirely on archive.org.
- Recommendations use simple local signals rather than a trained ranking model.
- No automated test suite is included.

---

## Development notes

### Syntax checks

```bash
for f in js/*.js; do
  node --check "$f"
done
```

### Style checks

The project has no linter configuration. A quick brace-balance check is useful after CSS edits:

```bash
python3 - <<'PY'
for f in ['ui.css', 'player.css']:
    s = open(f).read()
    assert s.count('{') == s.count('}'), f
print('CSS braces balanced')
PY
```

### Manual smoke test

1. Start the static server.
2. Open each route: `/`, `/search/`, `/watch/?id=ElephantsDream`, `/library/`, `/channel/`, `/about/`.
3. Confirm the home feed and shelves load.
4. Paste an Archive item URL into the home URL field.
5. Play a film and an audio item.
6. Hover a video card and the player timeline.
7. Open a watch page with reviews.
8. Check the library, Settings, export and clear-data flows.
9. Recheck at a narrow mobile width.

### Adding a page

1. Add a directory with an `index.html` using the same shell pattern and `data-page`.
2. Add a page module that defines `OR.pages.{name}`.
3. Add the script reference to the new HTML file.
4. Use `OR.Shell.mount(...)` for shared chrome.
5. Bump the asset cache tag in all HTML files.

---

## Content, rights and attribution

XPDevs Videos is an independent front end. It is not affiliated with the Internet Archive, YouTube, or any other video platform.

- The app does not host, upload, copy or sell films, music, covers or metadata.
- Items are uploaded to archive.org by third parties. Rights status varies by item.
- Licence information is shown only when the Archive supplies it; its presence does not guarantee that an item is freely reusable.
- Rights concerns and takedown requests must go to the Internet Archive, because the files live there.
- Public reviews are user-generated content supplied by the Archive. They are displayed as-is and do not represent XPDevs.
- Archive item metadata, covers and media remain the property of their respective uploaders and rights holders.

Fonts:

- **Instrument Serif** and **Inter Tight** are licensed under the SIL Open Font License. Licence texts are in `fonts/OFL-InstrumentSerif.txt` and `fonts/OFL-InterTight.txt`.

The About page documents additional product and source credits.

---

## License

**The application source code in this repository does not currently declare a license.** Add the license you intend before publishing the source publicly.

The font files are covered separately by the SIL Open Font License; see the licence texts in `fonts/`.

Internet Archive content, metadata and cover images are **not** covered by any license for this project and remain subject to their own rights and the Archive’s terms.

---

## Release checklist

Before publishing publicly:

- [ ] Choose and add a license for the application code.
- [ ] Confirm the final product name and domain.
- [ ] Serve over HTTPS.
- [ ] Remove or exclude `.freebuff/` and `.cloud-attachments/`.
- [ ] Keep the `fonts/OFL-*.txt` files with the font files.
- [ ] Run the syntax and manual smoke checks.
- [ ] Test playback on at least one desktop and one mobile browser.
- [ ] Verify the Archive URL field and reviews on a few different items.
- [ ] Bump the asset cache tag after the final CSS/JS edits.
- [ ] Confirm your use of Archive content complies with archive.org’s terms.
