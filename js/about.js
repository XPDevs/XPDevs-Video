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
            '<p class="lede">XPDevs Videos is XPDevs’ own front end to the Internet Archive’s moving-image library. It borrows the familiar shape of a video site, then makes the parts that matter better: a proper custom player, fast search, and a library that never leaves your browser.</p>' +

            '<div class="about-card"><strong>An XPDevs product.</strong> XPDevs Videos is designed, built and maintained by XPDevs. It is an independent project — not a rebrand of archive.org, and not affiliated with the Internet Archive, YouTube or any other video platform. Every film stays on archive.org, where it is hosted; XPDevs Videos is the window onto it.</div>' +

            '<h2>What you can do</h2>' +
            '<ul>' +
                '<li>Browse live archive.org shelves: feature films, film noir, sci-fi and horror, animation, silent films, shorts, comedy and classic television.</li>' +
                '<li>Search titles, creators and subjects, then narrow by collection, creator, year and sort order.</li>' +
                '<li>Watch films and play music in the page with the XPDevs player: custom scrubber with buffer, speed, volume, picture-in-picture, theatre and fullscreen. Audio items show their cover as a centered artwork box over a gradient made from the image, with the same player controls. Resume where you stopped, and let autoplay pick what comes next.</li>' +
                '<li>Hover the timeline for a frame preview and timestamp before you seek, and see the title bar over the player while the controls are up.</li>' +
                '<li>Like films, keep a watch later list, build playlists and follow creators. All of it stays in this browser.</li>' +
                '<li>Use the <strong>Random film</strong> button when you cannot decide, or paste a details, embed, download, metadata or file-server link from archive.org into the search box or the home-page URL bar.</li>' +
                '<li>Read public reviews from the item’s Internet Archive page without leaving the watch page. Reviews are displayed read-only; XPDevs Videos does not post or moderate them.</li>' +
                '<li>Open the three-dot menu on any card for quick actions: watch later, playlists, the creator’s channel, a copyable link, or the item on archive.org.</li>' +
                '<li>Tell the feed what to skip: <strong>Don’t recommend this</strong> hides a film and close matches from your local recommendations, with an undo.</li>' +
            '</ul>' +

            '<h2>How recommendations work</h2>' +
            '<p>The home feed starts with popular Archive films, then applies signals that stay on your machine: your subscriptions and watch history, plus anything you hide with <strong>Don’t recommend this</strong>. That filter is deliberately simple and open: it removes the exact film and suppresses close matches that share its creator, two or more subjects, or its title words. There is no trained model, server profile or opaque score — just readable JavaScript running in your browser.</p>' +

            '<h2 id="sources">Where the films come from</h2>' +
            '<p>Search uses the Archive’s public <code>advancedsearch.php</code> endpoint. A film’s details, file list and public reviews come from <code>metadata/{identifier}</code>. Playback points at the item’s own MP4 derivative under <code>download/{identifier}/{file}</code>, so the bytes come from archive.org, not from XPDevs Videos. Cover images come from <code>services/img/{identifier}</code>. When an item has no browser-playable file, the page falls back to the Archive’s own embed player.</p>' +

            '<h2>What XPDevs Videos does not do</h2>' +
            '<ul>' +
                '<li>It does not host, upload, copy or sell any video.</li>' +
                '<li>It has no accounts, comments or uploads of its own. Public Internet Archive reviews are shown read-only, exactly as the Archive returns them.</li>' +
                '<li>It has no analytics, advertising or third-party scripts.</li>' +
            '</ul>' +
            '<div class="about-card"><strong>Rights and takedowns.</strong> Every item is uploaded to the Internet Archive by a third party. If something breaks your rights, the correct step is to contact the Internet Archive, because that is where the file lives. XPDevs cannot remove an item from archive.org, and cannot promise that an item stays online.</div>' +

            '<h2 id="privacy">Privacy</h2>' +
            '<p>Your library is stored under <code>or-</code> keys in this browser’s <code>localStorage</code>: <code>or-history</code>, <code>or-liked</code>, <code>or-later</code>, <code>or-playlists</code>, <code>or-subs</code>, <code>or-searches</code>, <code>or-dismissed</code> and <code>or-prefs</code>. It is never sent anywhere. Settings can export it as JSON or clear it completely. The only network requests are to archive.org and its media hosts; no cookies, no tracking pixels, no fonts fetched from a third party.</p>' +

            '<h2>Keyboard shortcuts</h2>' +
            '<p>On a film: <span class="kbd">k</span> or <span class="kbd">Space</span> play or pause, <span class="kbd">j</span> / <span class="kbd">l</span> back or forward ten seconds, <span class="kbd">←</span> / <span class="kbd">→</span> five seconds, <span class="kbd">↑</span> / <span class="kbd">↓</span> volume, <span class="kbd">0</span>–<span class="kbd">9</span> jump through the film, <span class="kbd">m</span> mute, <span class="kbd">t</span> theatre, <span class="kbd">f</span> fullscreen. Anywhere: <span class="kbd">/</span> jumps to search and <span class="kbd">Esc</span> closes a panel.</p>' +

            '<h2>Credits</h2>' +
            '<p>XPDevs Videos is part of the XPDevs family. Its typefaces (Instrument Serif and Inter Tight, both under the SIL Open Font License) and the original wordmark came from <a href="https://github.com/XPDevs/gateway" target="_blank" rel="noopener">Gateway</a>. The search screen borrows its chips, archive filters, recent searches and result reranking from <a href="https://github.com/XPDevs/XPDevs-Music" target="_blank" rel="noopener">XPDevs Music</a>. The feed, watch page and custom player are XPDevs Videos’ own, built with HTML, CSS and JavaScript only. Films, thumbnails and metadata belong to the Internet Archive and the people who uploaded them.</p>' +

            '<div class="site-footer" style="margin-top:40px">' +
                '<div><strong>XPDevs Videos</strong> · an XPDevs product, built with HTML, CSS and JavaScript only.</div>' +
                '<div class="f-links"><a href="' + OR.href('index.html') + '">Home</a><a href="' + OR.href('search/index.html') + '">Search</a><a href="https://github.com/XPDevs" target="_blank" rel="noopener">XPDevs</a></div>' +
            '</div>' +
        '</article>';
    };

})(window.OR);
