# XPDevs Videos

A static, no-account front end for the Internet Archive’s film and audio collections.

XPDevs Videos turns archive.org’s public metadata into a familiar video-site experience: a home feed that starts on what the Archive is watching today and then tunes itself to you, a Trending page, a Subscriptions feed, curated shelves, fast search, a custom player, a local library, an optional adult content filter, and the public reviews attached to Archive items. Links use clean directory URLs with no `.html` endings.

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

- **Home feed, first visit:** **Popular today**, the films and shows with the most downloads on archive.org in the last seven days (the Archive’s weekly count), taken from the curated public film collections.
- **Home feed, after that:** **More like …** or **Picked for you**, built in the browser from the subjects, creators and collections of what you watched and liked, the creators you follow and your recent searches. Popular Archive films fill in the gaps.
- **Near-infinite home feed:** the main area loads the next batch as you scroll, with a small spinner at the end, and slides a curated topic shelf between batches. It ends only when the Archive runs out of matches or after 12 batches, then shows an end card.
- **Trending page:** this week, all time and top rated, each filtered by collection, with rank numbers. Top rated needs 4.5 stars or more from at least ten reviewers and is weighted by review count.
- **Subscriptions page:** a real feed of the most watched and recently popular films from the creators you follow (up to 12 most recent subscriptions per query).
- **Curated shelves:** feature films, film noir, sci-fi and horror, animation, silent films, comedy, documentary and the Prelinger archives, westerns, horror, short films, classic television, and music. Film noir, westerns, horror, documentary and comedy use Archive subjects because those collections do not exist on archive.org.
- **Channel pages** built from Archive creator metadata, with banner artwork, film grids, sorting, subscription state and an About tab.
- **Live Archive search:** title, creator and subject queries with collection, creator, year-range and sort filters.
- **Search suggestions:** local history and categories appear at once, then matching Archive titles arrive a moment later, mixing films and music.
- **Sorting:** best match, most viewed, trending, top rated, newest, oldest and A–Z, shown as one-tap pills above the results.
- **Best-match reranking:** for the first page, the query also asks the Archive for the most watched matches, and the local ranker merges both lists by title/creator/subject match, phrase, popularity, weekly downloads and rating. Explicit sorts keep the Archive’s order.
- **Search landing page:** recent searches, 12 collection cards, and four curated shelves (Trending this week, Top rated, Feature films, Film noir).
- **Landing shelves** with skeletons, horizontal scrolling and a View all link.
- **Recent searches** stored in the browser.
- **Random film** discovery.
- **Music discovery** through the Music category, a Music & audio shelf, and audio-aware search results.

### Thumbnails

- Archive poster images (`services/img/{id}`) are only 180 pixels wide. Cards start with that poster, then quietly upgrade when they scroll near the screen.
- The upgrade checks the item’s metadata once, then picks the best still available: a large uploaded `Item Image`, a high-resolution filmstrip frame from `.thumbs/`, original cover art for audio items, and finally a paused frame from the item’s own MP4, seeked to about 12% of the runtime.
- High-quality thumbnails have their own requests and concurrency limits (3 metadata checks and 2 live video frames at a time, at most 12 live frames). Resolved stills are cached in `localStorage` for seven days (`or-thumbs`, up to 600 entries).
- Hovering a card plays its frame silently for a few seconds; otherwise the frame stays paused.
- **Settings → High-quality thumbnails** turns the upgrade off. It also turns itself off when the browser reports Save-Data or a 2G connection.

### Adult content filter

- **On by default, optional:** a local filter for films and results that look like sex, nudity or porn. Switch it off under **Settings → Adult content filter**. Turning it on or off saves the choice and reloads the page so what is already on screen updates at once.
- **Where it applies:** home feed (including Popular today and the tailored feed), every shelf, Trending, Subscriptions, search results, search suggestions, channel pages, related videos on the watch page, Continue watching and the Random film button. Search stats show **adult filter on** while it is active.
- **How it decides:** titles, subjects, Archive collections and descriptions are checked against word lists stored in `js/core.js` (`OR.Safe`). Strong words and phrases (porn, xxx, hentai, explicit sex acts, strong profanity) always hide an item. Topic words (sex, erotic, nude, nudity, nudist, stripper, fetish, playboy and similar) hide an item when they appear in the title, subjects or collections, or twice in a description. Ambiguous titles such as **Naked City**, **The Naked Spur**, **The Naked Kiss**, **Naked Lunch** and **Young Adult** stay visible because guarded words need a second clue.
- **When a search is mostly hidden:** if the filter removes most of the top matches (a search for **porn** or **sex**, for example), the search page says how many were hidden and offers a button to turn the filter off and search again, instead of showing a near-empty page.
- **User favourites are ignored:** Archive items often sit in `fav-*` collections named by users (such as `fav-fuck`), so only real collections count.
- **No network calls:** the lists live in the page and nothing is downloaded or sent anywhere.
- **Best effort:** the filter reads metadata only. It can hide an innocent title that uses one of these words, and it can miss an item with empty metadata. See Known limitations.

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
- **Card thumbnails** upgraded to a sharp still or a paused frame from the film (see Thumbnails above). Hovering a card plays that frame silently for a few seconds.
- **Watch-page poster** uses the same high-quality still finder, so the player opens on a 640-pixel filmstrip frame or uploaded image when one exists instead of the 180-pixel poster.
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

The watch page also shows weekly downloads and the Archive rating for the item when available. Settings can export the library as JSON, toggle high-quality thumbnails, switch the adult content filter on or off, reset hidden recommendations, or clear all local data.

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

- Clean directory URLs (`/search/`, `/watch/?id=…`, `/trending/`), no `.html` endings; a `404.html` page for missing paths on static hosts that use it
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
| Trending | `/trending/` (`?tab=week|all|top&chip=…`) |
| Subscriptions feed | `/subscriptions/` |
| Search and browse | `/search/` (`?q=…&chip=…&sort=…&page=…`) |
| Watch or listen | `/watch/?id={identifier}` |
| Library | `/library/?tab=history` (also `playlists`, `later`, `liked`, `subscriptions`) |
| Creator channel | `/channel/?creator={name}` (`&tab=about&sort=…`) |
| About and privacy | `/about/` |
| Not found | `/404.html`, or any missing path on hosts that serve it |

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

- Preserve the directory structure, including `trending/`, `subscriptions/`, `search/`, `watch/`, `library/`, `channel/`, `about/`, `js/`, `fonts/` and `404.html`.
- Serve directory index files (`index.html`) for directory URLs such as `/trending/`; every static host listed above does this by default.
- Serve the correct MIME types for `.html`, `.css`, `.js`, `.svg` and `.woff2`.
- Serve over HTTP or HTTPS. HTTPS is strongly recommended for public release.
- No rewrite rule is required. Each page is a directory with its own `index.html`, so links never contain `.html`.
- `404.html` uses root-absolute paths (`/ui.css`, `/js/…`) and works on hosts that serve it for missing paths at the domain root, such as Cloudflare Pages, Netlify and GitHub Pages.
- No environment variables, secrets or server-side runtime are used.

The site uses relative paths and `data-root` attributes, so the directory pages also work when mounted under a subdirectory. `404.html` assumes the domain root.

### Do not publish workspace-only directories

Exclude these from public deployment or a source release:

- `.freebuff/` — local Freebuff workspace metadata
- `.cloud-attachments/` — local chat attachments
- `shots/` — local before/after screenshots used while reviewing the interface

They are ignored by their own `.gitignore` files (or, for `shots/`, are review artefacts only), but should not be copied into a public upload either.

### Asset cache versioning

The HTML files reference CSS and JavaScript with a shared cache tag, currently:

```text
?v=10
```

After changing `ui.css`, `player.css` or any file in `js/`, bump that tag consistently in all nine HTML files (the eight pages and `404.html`, which uses `/ui.css?v=10` and `/js/…?v=10`) so returning visitors receive the new assets.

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
├── index.html              # Home: Popular today, then the tailored infinite feed
├── trending/index.html     # Trending: this week, all time, top rated, by collection
├── subscriptions/index.html # Feed from the creators you follow
├── search/index.html       # Search, browse landing and shelves
├── watch/index.html        # Watch or listen
├── library/index.html      # History, likes, later, playlists, subscriptions
├── channel/index.html      # Archive creator channel
├── about/index.html        # About, sources, privacy, shortcuts
├── 404.html                # Not found page (root-absolute assets)
├── js/
│   ├── core.js             # Archive client, catalog, text, Store, adult filter (OR.Safe), Rank, Rec, Feed (taste, plan, loader)
│   ├── app.js              # Shell, navigation, live search suggestions, settings, router
│   ├── ui.js               # Icons, cards, shelves, sheets, toasts, playlist UI, card menus, OR.Thumb
│   ├── home.js             # Home hero, personal shelves, infinite feed with interleaved shelves
│   ├── trending.js         # Trending tabs, chips, rank badges and paging
│   ├── subscriptions.js    # Creator strip and paged subscription feed
│   ├── search.js           # Search, filters, sort pills, landing shelves and pagination
│   ├── watch.js            # Watch page, metadata, reviews, related content
│   ├── player.js           # Custom video and audio player
│   ├── library.js          # Local library pages
│   ├── channel.js          # Creator channel pages
│   ├── notfound.js         # 404 page content and suggestions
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

1. **Search** uses the Archive’s public `advancedsearch.php` endpoint, requesting fields `week`, `avg_rating`, `num_reviews` and the usual metadata. `week` is the Archive’s seven-day download count (the `month` field is empty across the index, so weekly is used for “today”).
2. **Item details** come from `metadata/{identifier}`.
3. **Playback** points directly at the item’s own MP4 or audio derivative under `download/{identifier}/{file}`.
4. **Covers** come from `services/img/{identifier}`, then upgrade to larger stills where available.
5. **Fallback playback** uses the Archive’s `embed/{identifier}` player when no browser-playable file exists.
6. **Reviews** are read from the `reviews` branch returned by the metadata endpoint.

Media bytes are served by archive.org, not by XPDevs Videos.

### Archive client behaviour

- Responses are cached in memory for five minutes.
- Identical in-flight requests are shared.
- Requests retry up to three times with a timeout.
- Subjects stored as `A;B` are split into separate subjects for tags, cards and taste signals.
- Best-match search results are deduplicated and reranked locally. For the first page, a second query sorted by downloads is merged in so well-watched matches the Archive’s own relevance order missed can rise to the top.
- Image and media failures fall back to the poster or an error state where possible.

### Local feed, taste and recommendations

`OR.Feed.taste()` builds a small profile in the browser from the subjects, collections and creators of history and liked items, subscriptions (weighted three times) and recent searches. `OR.Feed.plan()` turns it into an ordered list of Archive queries, all limited to the curated public film collections: subjects, then collections, creators, search keywords, then Popular today (weekly downloads) and Most watched (all-time downloads). `OR.Feed.createLoader()` pages through that plan, deduplicates against a shared seen set, hides watched items on returning visits, drops dismissed items and low-download uploads, and returns a batch per call. Results left over from a page of 36 stay buffered for the next call, so no candidates are skipped. The feed shows 24 cards per batch, up to 12 batches, with a topic shelf between later batches.

The “Don’t recommend this” filter is local and transparent. It hides the exact item and close matches sharing a creator, two or more subjects, or distinctive title words from the home feed, shelves and related videos. There is no trained model or server profile. Settings can reset the hidden list.

### Adult content filter (`OR.Safe`)

`OR.Safe.isAdult(item)` scores the metadata already returned by the Archive: title, subjects, descriptions, creator and collections (ignoring `fav-*` names). Words are lowercased, accents stripped and split into whole tokens so **Sussex** or **Essex** never match **sex**, and **sextet** never matches either. The module has five lists: strong words and phrases (any field), topic words (subjects, collections, titles, or two different ones in a description), subject-only words such as **adult**, **mature** and **burlesque**, companion words that turn **naked** in a title into adult content, and guarded words. Metadata descriptions are cut to 800 characters before checking. `OR.Safe.filter(list)` does nothing when `prefs.adultFilter` is `false`; `OR.Rec.clean` (used by the feed loader, shelves, Trending, Subscriptions, channel pages, related videos, Continue watching and Random film), the search page and search suggestions all pass through it. `OR.Feed.taste()` also runs local history, likes and recent searches through the filter, so an adult item watched before the filter was switched on cannot change the home hero text, interest tags or feed plan while the filter is on. Switching the setting reloads the page, so every filter re-runs with the new choice.

### High-quality thumbnails (`OR.Thumb`)

A `MutationObserver` finds `[data-thumb]` elements as pages add cards. An `IntersectionObserver` starts an upgrade only when a card nears the viewport. For each item the module fetches metadata once (cached), then tries in order: an uploaded `Item Image` at 360 pixels or wider, a `.thumbs/` filmstrip frame at 420 pixels or wider, audio cover art at 300 pixels or wider, and finally the item’s own MP4 as a paused `<video class="thumb-frame">` seeked to `clamp(duration × 0.12, 4, 600)` seconds. Successes are stored by identifier in `or-thumbs` for seven days. Media hosts (`dnXXXX.ca.archive.org`) send no CORS headers, so frames cannot be read into a canvas or cached as images; the paused video element is the only cross-origin-safe way to show them. The feature turns itself off for Save-Data or 2G connections and can be switched off in Settings.

---

## Local data and privacy

XPDevs Videos does **not** run a server, create accounts, or send a library profile anywhere.

Data is stored under `or-` keys in `localStorage`:

| Key | Purpose |
| --- | --- |
| `or-prefs` | Theme, autoplay, resume, sidebar, volume, mute, speed, `hqThumbs`, `adultFilter` |
| `or-searches` | Recent searches (also used as a taste signal) |
| `or-history` | Watched items, timestamps, resume positions, and the subjects, collections and media type used for taste |
| `or-liked` | Liked items |
| `or-later` | Watch later items |
| `or-playlists` | User-created playlists |
| `or-subs` | Followed Archive creators |
| `or-dismissed` | Local recommendation exclusions |
| `or-thumbs` | Resolved high-quality thumbnail URLs, kept for seven days (up to 600) |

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
- High-quality thumbnails need `IntersectionObserver`, `fetch` and, for film-frame fallbacks, a browser that can seek a muted `<video>`. Where they are unavailable, the card keeps its Archive poster.
- Hover playback of card frames requires a hover-capable pointer; otherwise the paused frame stays still.
- The Download and iframe fallbacks depend on archive.org.
- Very old browsers without `IntersectionObserver` still load the first feed batch but do not auto-load more; the Trending, Search and Channel pages keep their Show more buttons.
- Private browsing may block or discard `localStorage`.
- Autoplay with sound may be blocked until the user interacts.
- Internet Explorer is not supported.

---

## Known limitations

- No accounts, uploads, comments of its own, or cross-device sync.
- Reviews are read-only; posting and replies happen on archive.org, not here.
- No subtitle/caption selector, quality selector, casting, or offline downloads.
- Channel pages query moving-image items only; music-only creators may have an empty channel grid. The Subscriptions page accepts films and audio.
- “Popular today” uses the Archive’s seven-day download count: the index has no per-day field, and the monthly field is empty.
- Trending and Top rated use Archive fields (`week`, `avg_rating`, `num_reviews`) that depend on uploaders leaving ratings; unrated classics do not appear in Top rated.
- Archive static thumbnails are 180 pixels wide. Sharper stills are found per item at runtime; some older uploads have no larger still and fall back to a paused 320–640 pixel video frame, which takes a second or two to appear.
- Film-frame thumbnails cannot be cached as images because media hosts send no CORS headers; only the resolved URL (or lack of one) is remembered, and frame extraction repeats on a new visit.
- `404.html` uses root-absolute paths and only works on hosts that serve it from the domain root.
- Search is capped at 20 pages per query; the home feed is capped at 12 batches.
- Playlist queues are playlist-based; there is no drag-and-drop queue builder.
- Archive metadata is third-party and can be missing, incomplete, inconsistent, or incorrect.
- Item availability, playback formats and licence information depend entirely on archive.org.
- The adult content filter is a metadata heuristic, not a classifier or an official Archive rating. It can hide an innocent title that uses one of its words (for example a film titled **Sex Madness** or a sex education short) and it can miss an adult item whose title, subjects and description say nothing useful or use a language the lists do not cover. It does not filter the user’s own library pages, the **In your library** block on search, liked items, watch later or playlists. A direct watch link, or an archive.org link or identifier typed into the search box, opens that item even with the filter on, because you asked for it; the related videos beside it are filtered.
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
2. Open each route: `/`, `/trending/`, `/subscriptions/`, `/search/`, `/watch/?id=ElephantsDream`, `/library/`, `/channel/?creator=Max+Fleischer`, `/about/`, and `/404.html`.
3. With empty storage, confirm the home hero says **Popular today** and the feed loads. Scroll to the bottom and confirm the spinner appears, a second batch loads, and a topic shelf is inserted between batches.
4. Watch a film, return home, and confirm the hero changes to **More like …** with interest tags and a Continue watching shelf.
5. Paste an Archive item URL into the home URL field.
6. Confirm cards upgrade from 180-pixel posters (the `.thumb.hq` class or a visible `<video class="thumb-frame">`). Toggle **High-quality thumbnails** in Settings and reload.
7. Play a film and an audio item.
8. Hover a video card and the player timeline.
9. On the search page, switch sort pills, open Filters, and type in the masthead box to see live suggestions.
10. On Trending, switch tabs and chips; on Subscriptions, subscribe to a creator and reload the feed.
11. Search for a term such as **sex** or **porn**: with the adult filter on, the stats line says **adult filter on** and no result looks like sex or porn; switch **Settings → Adult content filter** off and reload to confirm results return. Check that **Naked City** still appears when searching for it with the filter on.
12. Check the library, Settings, export and clear-data flows.
13. Recheck at a narrow mobile width.

### Adding a page

1. Add a directory with an `index.html` using the same shell pattern, `data-page` and `data-root=".."`.
2. Add a page module that defines `OR.pages.{name}` (the `data-page` value).
3. Add the script reference to the new HTML file and use clean links to it through an `OR.href('{dir}/')` helper.
4. Use `OR.Shell.mount(...)` for shared chrome.
5. Bump the asset cache tag in all HTML files, including `404.html`.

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
