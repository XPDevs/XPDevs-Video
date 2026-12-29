/* =====================================================================
   XPDevs Videos — about
   An official XPDevs product page: the product, the Archive, privacy.
   ===================================================================== */
'use strict';

(function (OR) {

    OR.pages.about = function () {
        document.title = 'About — XPDevs Videos';
        const view = OR.Shell.mount('');

        view.innerHTML = '<article class="about-page">' +
            '<span class="eyebrow">XPDevs · Videos</span>' +
            '<h1>The Internet Archive, on play.</h1>' +
            '<p class="lede">XPDevs Videos is XPDevs’ own front end to the Internet Archive’s moving-image library. It borrows the familiar shape of a video site, then makes the parts that matter better: a proper custom player, fast search, a feed that tunes itself to you, and a library that never leaves your browser.</p>' +

            '<div class="about-card"><strong>An XPDevs product.</strong> XPDevs Videos is designed, built and maintained by XPDevs. It is an independent project, not a rebrand of archive.org and not affiliated with the Internet Archive, YouTube or any other video platform. Every film stays on archive.org, where it is hosted; XPDevs Videos is the window onto it. The source is plain HTML, CSS and JavaScript with no build step, no backend and no API keys.</div>' +

            '<h2>How the home page works</h2>' +
            '<p>On a first visit the home page opens on <strong>Popular today</strong>: the films, cartoons and series getting the most downloads on archive.org this week, drawn from the Archive’s public film collections. That is a live signal from archive.org, not a hand-picked list.</p>' +
            '<p>Once you watch, like or subscribe to something, the main feed becomes your own. It reads the subjects, creators and collections of what you watched and liked, the creators you follow and your recent searches, and builds Archive queries from them. Popular Archive films fill in the gaps. Watch something new and the feed follows. The main area keeps loading as you scroll, with topic shelves sliding in between batches, until the Archive runs out of matches.</p>' +
            '<p><strong>Trending</strong> gives the same weekly ranking its own page, alongside all-time most watched and top-rated titles. <strong>Subscriptions</strong> is a feed of the most watched and recently popular films from the creators you follow. Both are ordinary pages with clean URLs: no <code>.html</code> endings in links.</p>' +

            '<h2 id="recommendations">How recommendations work</h2>' +
            '<p>Everything runs in your browser. There is no trained model, no server profile and no opaque score, just readable JavaScript. <strong>Don’t recommend this</strong> hides a film and close matches, sharing its creator, two or more subjects, or distinctive title words, from your feed and shelves. Settings can reset those choices, and the <strong>High-quality thumbnails</strong> switch turns off the sharper artwork and film frames if you are on a slow connection or data saver.</p>' +

            '<h2 id="thumbnails">Why thumbnails change</h2>' +
            '<p>Archive poster images are only 180 pixels wide. Each card therefore starts with that poster and quietly upgrades once it scrolls near the screen. Items that have a large uploaded image, a high-resolution filmstrip frame or original cover art use it. Older films that only carry the small generated frames show a paused frame from the film’s own MP4 instead. Resolved stills are remembered in this browser for a week so the upgrade happens only once. Hovering a card plays its frame silently for a few seconds.</p>' +

            '<h2 id="filter">Adult content filter</h2>' +
            '<p>The adult content filter is on by default and can be switched off in Settings. While it is on, films that look like sex, nudity or porn are left out of the home feed, shelves, Trending, Subscriptions, search results, search suggestions, channel pages, related videos and the <strong>Random film</strong> button. A small label in the search stats shows when it is active.</p>' +
            '<p>It reads titles, subjects, Archive collections and descriptions against a local word list stored in this file. Users’ own favourite collections (<code>fav-*</code>) are ignored because anyone can name them. No outside list is downloaded and nothing is sent to a server. It is a best effort: a classic whose title uses one of these words can be hidden, and an item with empty metadata can pass. Switch it off at any time under <strong>Settings → Adult content filter</strong>.</p>' +

            '<h2 id="sources">Where the films come from</h2>' +
            '<p>Search uses the Archive’s public <code>advancedsearch.php</code> endpoint. Weekly downloads, all-time downloads, viewer ratings and review counts come from the same public index. A film’s details, file list and public reviews come from <code>metadata/{identifier}</code>. Playback points at the item’s own MP4 or audio derivative under <code>download/{identifier}/{file}</code>, so the bytes come from archive.org, not from XPDevs Videos. Cover images come from <code>services/img/{identifier}</code> until a sharper still is found. When an item has no browser-playable file, the page falls back to the Archive’s own embed player.</p>' +

            '<h2>What you can do</h2>' +
            '<ul>' +
                '<li>Follow <strong>Popular today</strong>, then a <strong>For you</strong> feed tuned to your history, likes, subscriptions and searches. The feed never stops until the Archive runs out of matches; a small spinner marks each new batch.</li>' +
                '<li>Browse 12 curated Archive shelves: feature films, film noir, sci-fi and horror, animation, silent films, comedy, documentary and the Prelinger archives, westerns, horror, short films, classic television and music.</li>' +
                '<li>Open <strong>Trending</strong> for this week, all time and top-rated titles, filtered by collection.</li>' +
                '<li>Search titles, creators and subjects with live suggestions from archive.org, then sort by best match, most viewed, trending, top rated, newest, oldest or A–Z and narrow by collection, creator and year.</li>' +
                '<li>Watch films and play music in the XPDevs player: custom scrubber with buffer, timeline frame preview, speed, volume, picture-in-picture, theatre mode and fullscreen. Audio items show their cover as centred artwork over a gradient made from the cover, with the same controls. Resume where you stopped, and let autoplay pick what comes next.</li>' +
                '<li>Like films, keep a watch later list, build playlists and follow creators. Manage it all in the library. Everything stays in this browser.</li>' +
                '<li>Read public reviews from the item’s Internet Archive page without leaving the watch page. Reviews are displayed read-only; XPDevs Videos does not post or moderate them.</li>' +
                '<li>Keep the adult content filter on (the default) to hide films and results that look like sex, nudity or porn, or switch it off in Settings to see the whole Archive.</li>' +
                '<li>Open the three-dot menu on any card for quick actions: watch later, playlists, the creator’s channel, a copyable link, or the item on archive.org.</li>' +
                '<li>Use <strong>Random film</strong> when you cannot decide, or paste a details, embed, download, metadata or file-server link from archive.org into the search box or the home-page URL bar.</li>' +
            '</ul>' +

            '<h2>What XPDevs Videos does not do</h2>' +
            '<ul>' +
                '<li>It does not host, upload, copy or sell any video.</li>' +
                '<li>It has no accounts, comments or uploads of its own. Public Internet Archive reviews are shown read-only, exactly as the Archive returns them.</li>' +
                '<li>It has no analytics, advertising or third-party scripts.</li>' +
            '</ul>' +
            '<div class="about-card"><strong>Rights and takedowns.</strong> Every item is uploaded to the Internet Archive by a third party, and rights status varies by item. If something breaks your rights, the correct step is to contact the Internet Archive, because that is where the file lives. XPDevs cannot remove an item from archive.org, and cannot promise that an item stays online.</div>' +

            '<h2 id="privacy">Privacy</h2>' +
            '<p>Your library is stored under <code>or-</code> keys in this browser’s <code>localStorage</code>: <code>or-history</code>, <code>or-liked</code>, <code>or-later</code>, <code>or-playlists</code>, <code>or-subs</code>, <code>or-searches</code>, <code>or-dismissed</code>, <code>or-thumbs</code> and <code>or-prefs</code>. It is never sent anywhere. Settings can export it as JSON or clear it completely. The adult content filter runs entirely from a local word list inside this page; it only changes what is shown on screen. The only network requests are to archive.org and its media hosts; no cookies, no tracking pixels, no fonts fetched from a third party.</p>' +

            '<h2 id="shortcuts">Keyboard shortcuts</h2>' +
            '<p>On a film: <span class="kbd">k</span> or <span class="kbd">Space</span> play or pause, <span class="kbd">j</span> / <span class="kbd">l</span> back or forward ten seconds, <span class="kbd">←</span> / <span class="kbd">→</span> five seconds, <span class="kbd">↑</span> / <span class="kbd">↓</span> volume, <span class="kbd">0</span>–<span class="kbd">9</span> jump through the film, <span class="kbd">m</span> mute, <span class="kbd">t</span> theatre, <span class="kbd">f</span> fullscreen. Anywhere: <span class="kbd">/</span> jumps to search and <span class="kbd">Esc</span> closes a panel.</p>' +

            '<h2>Pages</h2>' +
            '<p><a href="' + OR.homeHref() + '">Home</a> · <a href="' + OR.trendingHref() + '">Trending</a> · <a href="' + OR.searchHref({}) + '">Search and browse</a> · <a href="' + OR.subsHref() + '">Subscriptions</a> · <a href="' + OR.libraryHref('history') + '">Your library</a>. Watch pages open at <code>/watch/?id=…</code> and creator channels at <code>/channel/?creator=…</code>.</p>' +

            '<h2>Credits</h2>' +
            '<p>XPDevs Videos is part of the XPDevs family. Its typefaces (Instrument Serif and Inter Tight, both under the SIL Open Font License) and the original wordmark came from <a href="https://github.com/XPDevs/gateway" target="_blank" rel="noopener">Gateway</a>. The search screen borrows its chips, archive filters, recent searches and result reranking from <a href="https://github.com/XPDevs/XPDevs-Music" target="_blank" rel="noopener">XPDevs Music</a>. The feed, trending page, watch page and custom player are XPDevs Videos’ own, built with HTML, CSS and JavaScript only. Films, thumbnails and metadata belong to the Internet Archive and the people who uploaded them.</p>' +

            OR.footerHTML() +
        '</article>';
    };

})(window.OR);
