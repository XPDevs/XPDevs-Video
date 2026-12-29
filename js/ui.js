/* =====================================================================
   XPDevs Videos — interface pieces
   Icons, avatars, video cards, skeletons, sheets, toasts and the footer.
   ===================================================================== */
'use strict';

(function (OR) {

    /* ---------------------------------------------------------- icons */
    const ICONS = {
        home: '<path d="M3.6 10.7 12 3.5l8.4 7.2V20a1 1 0 0 1-1 1h-5v-6h-4.8v6h-5a1 1 0 0 1-1-1z"/>',
        search: '<circle cx="10.8" cy="10.8" r="6.3"/><path d="m20 20-4.3-4.3"/>',
        library: '<rect x="3.6" y="4.2" width="4" height="15.6" rx="1.2"/><rect x="9.6" y="4.2" width="4" height="15.6" rx="1.2"/><path d="m16.8 5.4 3.6 14"/>',
        history: '<path d="M3.6 12a8.4 8.4 0 1 0 2.6-6.1L3.6 8.6"/><path d="M3.6 4.4v4.2h4.2"/><path d="M12 7.9v4.3l2.9 1.8"/>',
        heart: '<path d="M12 20.3 4.9 13.1a4.6 4.6 0 0 1 6.5-6.5l.6.6.6-.6a4.6 4.6 0 1 1 6.5 6.5z"/>',
        clock: '<circle cx="12" cy="12" r="8.4"/><path d="M12 7.6V12l3 1.9"/>',
        users: '<path d="M16.4 20v-1.6a3.9 3.9 0 0 0-3.9-3.9H7.3a3.9 3.9 0 0 0-3.9 3.9V20"/><circle cx="9.9" cy="8" r="3.8"/><path d="M20.6 20v-1.6a3.9 3.9 0 0 0-2.9-3.8"/><path d="M15.3 4.4a3.8 3.8 0 0 1 0 7.3"/>',
        settings: '<circle cx="12" cy="12" r="3.1"/><path d="M19.4 14.9a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
        x: '<path d="M6 6l12 12M18 6 6 18"/>',
        play: '<path d="M9 6.2v11.6L18.4 12z" fill="currentColor" stroke="none"/>',
        plus: '<path d="M12 5v14M5 12h14"/>',
        share: '<circle cx="18" cy="5.5" r="2.5"/><circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="18.5" r="2.5"/><path d="m8.2 10.8 7.6-4M8.2 13.2l7.6 4"/>',
        external: '<path d="M14 4h6v6"/><path d="m20 4-8.5 8.5"/><path d="M18 14v4.5a1.5 1.5 0 0 1-1.5 1.5h-11A1.5 1.5 0 0 1 4 18.5v-11A1.5 1.5 0 0 1 5.5 6H10"/>',
        filter: '<path d="M3.6 5.4h16.8l-6.6 7.6v6.2l-3.6 1.8v-8z"/>',
        left: '<path d="M15 5l-7 7 7 7"/>',
        right: '<path d="M9 5l7 7-7 7"/>',
        check: '<path d="m4.6 12.6 5 5 9.8-11"/>',
        trash: '<path d="M4 7h16"/><path d="M9.5 7V4.6h5V7"/><path d="m6.6 7 .8 13h9.2l.8-13"/><path d="M10.5 11v5.5M13.5 11v5.5"/>',
        film: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 4v16M17 4v16M3 9.3h4M3 14.7h4M17 9.3h4M17 14.7h4"/>',
        reel: '<circle cx="12" cy="12" r="8.6"/><circle cx="12" cy="12" r="2"/><circle cx="12" cy="6.4" r="1.5"/><circle cx="16.8" cy="14.8" r="1.5"/><circle cx="7.2" cy="14.8" r="1.5"/>',
        playlist: '<path d="M4 6h10M4 11h10M4 16h6"/><path d="m14.6 12.4 6 3.6-6 3.6z" fill="currentColor" stroke="none"/>',
        back: '<path d="M20 12H4"/><path d="m10 6-6 6 6 6"/>',
        info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.4M12 7.9h.01"/>',
        download: '<path d="M12 4v10"/><path d="m7.5 10 4.5 4.5L16.5 10"/><path d="M4.5 19.5h15"/>',
        sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.6v2.2M12 19.2v2.2M2.6 12h2.2M19.2 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6"/>',
        moon: '<path d="M20 14.2A8.2 8.2 0 0 1 9.8 4a8.4 8.4 0 1 0 10.2 10.2z"/>',
        menu: '<path d="M4 6.5h16M4 12h16M4 17.5h16"/>',
        pause: '<path d="M9 5.5v13M15 5.5v13"/>',
        volume: '<path d="M11 5.5 6.5 9H3.5v6h3L11 18.5z"/><path d="M15.2 9.2a4 4 0 0 1 0 5.6"/><path d="M17.9 6.6a7.6 7.6 0 0 1 0 10.8"/>',
        volumeLow: '<path d="M11 5.5 6.5 9H3.5v6h3L11 18.5z"/><path d="M15.2 9.2a4 4 0 0 1 0 5.6"/>',
        mute: '<path d="M11 5.5 6.5 9H3.5v6h3L11 18.5z"/><path d="m16 9.5 5 5M21 9.5l-5 5"/>',
        expand: '<path d="M9 4H4v5M15 4h5v5M15 20h5v-5M9 20H4v-5"/>',
        compress: '<path d="M4 9h5V4M20 9h-5V4M14 20v-5h6M10 20v-5H4"/>',
        pip: '<rect x="3" y="4.5" width="18" height="15" rx="2"/><rect x="12" y="12" width="7" height="6" rx="1"/>',
        skipBack: '<path d="M18.5 5.6v12.8L9 12z" fill="currentColor" stroke="none"/><path d="M6 5.5v13"/>',
        skipForward: '<path d="M5.5 5.6v12.8L15 12z" fill="currentColor" stroke="none"/><path d="M18 5.5v13"/>',
        theatre: '<rect x="2.8" y="6" width="18.4" height="12" rx="1.8"/><path d="M2.8 10.2h18.4"/>',
        dots: '<circle cx="12" cy="5.4" r="1.5" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none"/><circle cx="12" cy="18.6" r="1.5" fill="currentColor" stroke="none"/>',
        shuffle: '<path d="M16 3h5v5"/><path d="M4 20 21 3"/><path d="M21 16v5h-5"/><path d="m15 15 6 6"/><path d="M4 4l5 5"/>',
        tv: '<rect x="2.8" y="6.5" width="18.4" height="12.5" rx="2"/><path d="m8 2.6 4 3.4 4-3.4"/>',
        eyeOff: '<path d="M3 3l18 18"/><path d="M10.6 5.2A10.4 10.4 0 0 1 12 5c5.5 0 9.5 4.5 10 7-.2 1-.9 2.2-2 3.3"/><path d="M6.3 6.4C4.2 7.9 2.6 10.1 2 12c.5 2.5 4.5 7 10 7 1.6 0 3.1-.4 4.4-1"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
        music: '<path d="M9 18V5l10-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="16" cy="16" r="3"/>',
        trending: '<path d="M3 17.5 9 11l4 4 8-8.5"/><path d="M15 6.5h6v6"/>',
        star: '<path d="m12 3.6 2.6 5.3 5.8.8-4.2 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.2-4.1 5.8-.8z"/>',
        compass: '<circle cx="12" cy="12" r="8.5"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>',
        sparkles: '<path d="M12 3.5 13.7 8l4.5 1.7-4.5 1.7L12 16l-1.7-4.6L5.8 9.7 10.3 8z"/><path d="m18.5 15.5.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/>'
    };

    OR.icon = function (name, size) {
        const px = size || 20;
        return '<svg class="ico" width="' + px + '" height="' + px + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (ICONS[name] || '') + '</svg>';
    };

    /* ---------------------------------------------------------- identity */
    OR.avatar = function (name, size, art) {
        const cls = 'avatar avatar-' + (size || 'sm');
        const image = art ? '<img src="' + OR.esc(art) + '" alt="" loading="lazy" decoding="async" onerror="this.remove()">' : '';
        return '<span class="' + cls + '" style="--av:' + OR.hue(name) + '" aria-hidden="true">' + OR.esc(OR.initial(name)) + image + '</span>';
    };

    OR.progressOf = function (entry) {
        if (!entry || !entry.dur || !entry.pos) return 0;
        return Math.max(0, Math.min(100, (entry.pos / entry.dur) * 100));
    };

    /* ---------------------------------------------------------- cards */
    const CARD_CACHE = new Map();

    function rememberCard(video) {
        if (!video || !video.id) return;
        const previous = CARD_CACHE.get(video.id) || {};
        CARD_CACHE.set(video.id, Object.assign(previous, video));
        if (CARD_CACHE.size > 800) CARD_CACHE.delete(CARD_CACHE.keys().next().value);
    }

    OR.cardById = function (id) {
        const key = String(id || '');
        if (CARD_CACHE.has(key)) return CARD_CACHE.get(key);
        const pools = [OR.Store.history(), OR.Store.liked(), OR.Store.later()];
        OR.Store.playlists().forEach(function (playlist) { pools.push(playlist.items || []); });
        for (let i = 0; i < pools.length; i += 1) {
            const hit = pools[i].filter(function (item) { return item && item.id === key; })[0];
            if (hit) return hit;
        }
        return null;
    };

    function ratingBit(video) {
        const rating = Number(video.rating) || 0;
        const count = Number(video.ratingCount) || 0;
        if (rating < 3.5 || count < 3) return '';
        return '<span class="rate" title="' + OR.esc(rating.toFixed(1) + ' out of 5 from ' + count + ' Archive reviews') + '">' + OR.icon('star', 11) + rating.toFixed(1) + '</span>';
    }

    function thumbKind(video) {
        return video.mediatype === 'audio' ? 'audio' : 'video';
    }

    OR.videoCard = function (video, options) {
        const opts = options || {};
        const creator = video.creator || 'Internet Archive';
        const duration = Number(video.dur || video.runtime) || 0;
        const progress = Math.max(0, Math.min(100, Number(opts.progress) || 0));
        const meta = [];
        if (video.downloads) meta.push(OR.fmtCount(video.downloads) + ' views');
        if (video.year) meta.push(OR.esc(video.year));
        if (opts.meta) meta.push(OR.esc(opts.meta));

        const href = OR.watchHref(video.id);
        const channelHref = OR.channelHref(creator);
        const saved = OR.Store.isLater(video.id);
        const isAudio = video.mediatype === 'audio';
        rememberCard(video);

        return '<article class="card" data-id="' + OR.esc(video.id) + '">' +
            '<div class="thumb" data-thumb="' + OR.esc(video.id) + '" data-thumb-kind="' + thumbKind(video) + '">' +
                '<img data-thumb-img src="' + OR.esc(video.art || OR.IA.art(video.id)) + '" alt="" loading="lazy" decoding="async" onerror="this.classList.add(\'broken\')">' +
                (isAudio ? '<span class="kind-badge">' + OR.icon('music', 11) + 'Music</span>' : '') +
                (duration ? '<span class="badge">' + OR.fmtDur(duration) + '</span>' : '') +
                (progress > 1 ? '<span class="thumb-progress"><span style="width:' + progress.toFixed(1) + '%"></span></span>' : '') +
                '<a class="thumb-cover" href="' + href + '" aria-label="' + OR.esc(video.title) + '"></a>' +
                '<button class="thumb-quick' + (saved ? ' on' : '') + '" type="button" data-quick-later="' + OR.esc(video.id) + '" aria-label="' + (saved ? 'Remove from Watch later' : 'Add to Watch later') + '" title="Watch later">' + OR.icon('clock', 15) + '</button>' +
            '</div>' +
            '<div class="card-body">' +
                '<a class="card-avatar" href="' + channelHref + '" aria-label="More from ' + OR.esc(creator) + '">' + OR.avatar(creator, 'sm') + '</a>' +
                '<div class="card-text">' +
                    '<div class="card-head">' +
                        '<a class="card-title" href="' + href + '">' + OR.esc(video.title) + '</a>' +
                        '<button class="card-more" type="button" data-card-more="' + OR.esc(video.id) + '" aria-label="More actions for ' + OR.esc(video.title) + '">' + OR.icon('dots', 18) + '</button>' +
                    '</div>' +
                    '<p class="card-meta">' +
                        '<a class="card-channel" href="' + channelHref + '">' + OR.esc(creator) + '</a>' +
                        (meta.length ? ' <span class="dot">·</span> ' + meta.join(' <span class="dot">·</span> ') : '') +
                        (ratingBit(video) ? ' <span class="dot">·</span> ' + ratingBit(video) : '') +
                    '</p>' +
                '</div>' +
            '</div>' +
        '</article>';
    };

    OR.rowCard = function (video) {
        const creator = video.creator || 'Internet Archive';
        const meta = [];
        if (video.downloads) meta.push(OR.fmtCount(video.downloads) + ' views');
        if (video.year) meta.push(OR.esc(video.year));
        if (video.runtime) meta.push(OR.fmtDur(video.runtime));
        const tags = (video.subjects || []).slice(0, 3).map(function (subject) {
            return '<span class="mini-tag">' + OR.esc(subject) + '</span>';
        }).join('');
        const href = OR.watchHref(video.id);
        const channelHref = OR.channelHref(creator);
        rememberCard(video);

        return '<article class="row-card" data-id="' + OR.esc(video.id) + '">' +
            '<a class="row-thumb" data-thumb="' + OR.esc(video.id) + '" data-thumb-kind="' + thumbKind(video) + '" href="' + href + '" aria-label="' + OR.esc(video.title) + '">' +
                '<img data-thumb-img src="' + OR.esc(video.art || OR.IA.art(video.id)) + '" alt="" loading="lazy" decoding="async" onerror="this.classList.add(\'broken\')">' +
                (video.mediatype === 'audio' ? '<span class="kind-badge">' + OR.icon('music', 11) + 'Music</span>' : '') +
                (video.runtime ? '<span class="badge">' + OR.fmtDur(video.runtime) + '</span>' : '') +
            '</a>' +
            '<div class="row-body">' +
                '<div class="row-head">' +
                    '<a class="row-title" href="' + href + '">' + OR.esc(video.title) + '</a>' +
                    '<button class="card-more" type="button" data-card-more="' + OR.esc(video.id) + '" aria-label="More actions for ' + OR.esc(video.title) + '">' + OR.icon('dots', 18) + '</button>' +
                '</div>' +
                '<p class="row-meta">' + meta.join(' <span class="dot">·</span> ') +
                    (ratingBit(video) ? ' <span class="dot">·</span> ' + ratingBit(video) : '') +
                '</p>' +
                '<a class="row-channel" href="' + channelHref + '">' + OR.avatar(creator, 'sm') + OR.esc(creator) + '</a>' +
                (video.desc ? '<p class="row-desc">' + OR.esc(OR.summarize(video.desc, 210)) + '</p>' : '') +
                (tags ? '<div class="row-tags">' + tags + '</div>' : '') +
            '</div>' +
        '</article>';
    };

    OR.sideCard = function (video) {
        const meta = [];
        if (video.downloads) meta.push(OR.fmtCount(video.downloads) + ' views');
        if (video.year) meta.push(OR.esc(video.year));
        rememberCard(video);
        return '<a class="side-card" data-id="' + OR.esc(video.id) + '" href="' + OR.watchHref(video.id) + '">' +
            '<span class="thumb" data-thumb="' + OR.esc(video.id) + '" data-thumb-kind="' + thumbKind(video) + '">' +
                '<img data-thumb-img src="' + OR.esc(video.art || OR.IA.art(video.id)) + '" alt="" loading="lazy" decoding="async" onerror="this.classList.add(\'broken\')">' +
                (video.mediatype === 'audio' ? '<span class="kind-badge">' + OR.icon('music', 11) + 'Music</span>' : '') +
                (video.runtime ? '<span class="badge">' + OR.fmtDur(video.runtime) + '</span>' : '') +
            '</span>' +
            '<span class="side-body">' +
                '<span class="side-title">' + OR.esc(video.title) + '</span>' +
                '<span class="side-meta">' + OR.esc(video.creator) + '</span>' +
                (meta.length ? '<span class="side-meta">' + meta.join(' · ') + '</span>' : '') +
            '</span>' +
        '</a>';
    };

    OR.queueRow = function (video, index, current, listId) {
        return '<a class="queue-row' + (current ? ' current' : '') + '" href="' + OR.watchHref(video.id, { list: listId, i: index }) + '">' +
            '<span class="q-n">' + (index + 1) + '</span>' +
            '<span class="thumb" data-thumb="' + OR.esc(video.id) + '"><img data-thumb-img src="' + OR.esc(video.art || OR.IA.art(video.id)) + '" alt="" loading="lazy" onerror="this.classList.add(\'broken\')"></span>' +
            '<span class="q-t">' + OR.esc(video.title) + '</span>' +
        '</a>';
    };

    /* ---------------------------------------------------------- skeletons */
    OR.skeletonsGrid = function (count) {
        let html = '';
        for (let i = 0; i < (count || 8); i += 1) {
            html += '<div class="skel"><div class="skel-thumb"></div><div class="skel-line"></div><div class="skel-line short"></div></div>';
        }
        return html;
    };

    OR.skeletonsRows = function (count) {
        let html = '';
        for (let i = 0; i < (count || 5); i += 1) {
            html += '<div class="skel row-skel">' +
                '<div class="skel-thumb"></div>' +
                '<div><div class="skel-line" style="width:70%;height:16px"></div><div class="skel-line mid"></div><div class="skel-line"></div><div class="skel-line short"></div></div>' +
            '</div>';
        }
        return html;
    };

    OR.skeletonSide = function (count) {
        let html = '';
        for (let i = 0; i < (count || 5); i += 1) {
            html += '<div class="skel" style="display:grid;grid-template-columns:156px 1fr;gap:10px">' +
                '<div class="skel-thumb" style="margin:0;border-radius:9px"></div>' +
                '<div><div class="skel-line"></div><div class="skel-line short"></div></div>' +
            '</div>';
        }
        return html;
    };

    /* ---------------------------------------------------------- states */
    OR.emptyState = function (opts) {
        const options = opts || {};
        return '<div class="empty">' +
            '<div class="empty-mark">' + OR.icon(options.icon || 'film', 24) + '</div>' +
            '<h3>' + OR.esc(options.title || 'Nothing here yet') + '</h3>' +
            '<p>' + OR.esc(options.text || '') + '</p>' +
            (options.actionLabel && options.actionHref ? '<a class="btn" href="' + options.actionHref + '">' + OR.esc(options.actionLabel) + '</a>' : '') +
        '</div>';
    };

    OR.errorHTML = function (message) {
        return '<div class="error-panel" role="alert">' +
            '<div><strong>That did not load</strong><span>' + OR.esc(message || 'The Archive did not answer. Check your connection and try again.') + '</span></div>' +
            '<button class="btn btn-sm" type="button" data-retry>Try again</button>' +
        '</div>';
    };

    OR.bindRetry = function (root, handler) {
        Array.prototype.forEach.call(root.querySelectorAll('[data-retry]'), function (button) {
            button.addEventListener('click', handler);
        });
    };

    /* ---------------------------------------------------------- catalog pieces */
    /* ---------------------------------------------------------- shelves */
    OR.shelfHTML = function (options) {
        const opts = options || {};
        return '<section class="shelf" data-shelf="' + OR.esc(opts.key || '') + '">' +
            '<div class="shelf-head">' +
                '<div class="shelf-title-wrap">' +
                    '<h2>' + (opts.icon ? OR.icon(opts.icon, 18) : '') + OR.esc(opts.title) + '</h2>' +
                    (opts.blurb ? '<p class="shelf-sub">' + OR.esc(opts.blurb) + '</p>' : '') +
                '</div>' +
                '<div class="shelf-nav">' +
                    (opts.href ? '<a class="shelf-all" href="' + opts.href + '">View all</a>' : '') +
                    '<button type="button" data-dir="-1" aria-label="Scroll left">' + OR.icon('left', 17) + '</button>' +
                    '<button type="button" data-dir="1" aria-label="Scroll right">' + OR.icon('right', 17) + '</button>' +
                '</div>' +
            '</div>' +
            '<div class="shelf-row">' + OR.skeletonsGrid(opts.skeletons || 4) + '</div>' +
        '</section>';
    };

    OR.wireShelf = function (section) {
        if (!section) return;
        const row = section.querySelector('.shelf-row');
        if (!row) return;
        Array.prototype.forEach.call(section.querySelectorAll('[data-dir]'), function (button) {
            button.addEventListener('click', function () {
                row.scrollBy({ left: row.clientWidth * 0.85 * Number(button.getAttribute('data-dir')), behavior: 'smooth' });
            });
        });
    };

    OR.fillShelf = async function (section, query, sort, options) {
        if (!section) return;
        const opts = options || {};
        const row = section.querySelector('.shelf-row');
        if (!row) return;
        const skip = opts.skip || null;
        const want = opts.rows || 14;
        try {
            /* With a skip set (a shelf inside the home feed), ask for more rows so
               the shelf adds films the feed has not already shown. */
            const result = await OR.IA.search({ q: query, rows: skip ? Math.max(want * 6, 100) : want, sort: sort || 'downloads desc' });
            let docs = OR.Rec.clean(result.docs, { minDownloads: opts.minDownloads != null ? opts.minDownloads : 100 });
            if (sort === 'avg_rating desc') docs = OR.Rank.byQuality(docs);
            if (skip) {
                docs = docs.filter(function (doc) { return !skip.has(doc.id); });
                docs.slice(0, want).forEach(function (doc) { skip.add(doc.id); });
            }
            docs = docs.slice(0, want);
            if (!docs.length) {
                section.remove();
                return;
            }
            row.innerHTML = docs.map(function (doc) { return OR.videoCard(doc); }).join('');
        } catch (error) {
            row.innerHTML = '<div class="shelf-note">Could not reach the Archive. <button class="link-btn" type="button" data-lane-retry>Retry</button></div>';
            const retry = row.querySelector('[data-lane-retry]');
            if (retry) retry.addEventListener('click', function () {
                row.innerHTML = OR.skeletonsGrid(opts.skeletons || 4);
                OR.fillShelf(section, query, sort, options);
            });
        }
    };

    OR.shelfHref = function (shelf) {
        if (shelf.key === 'trending') return OR.trendingHref({ tab: 'week' });
        if (shelf.key === 'toprated') return OR.trendingHref({ tab: 'top' });
        return OR.searchHref({ chip: shelf.chip });
    };

    OR.chipsHTML = function (active, hrefFor) {
        return '<nav class="chiprow" aria-label="Categories">' + OR.CHIPS.map(function (chip) {
            const href = hrefFor ? hrefFor(chip.key) : OR.searchHref({ chip: chip.key === 'all' ? '' : chip.key });
            const isActive = chip.key === active;
            return '<a class="chip' + (isActive ? ' active' : '') + '" href="' + href + '"' + (isActive ? ' aria-current="page"' : '') + '>' + OR.esc(chip.label) + '</a>';
        }).join('') + '</nav>';
    };

    OR.browseCard = function (chip) {
        return '<a class="browse-card" href="' + OR.searchHref({ chip: chip.key === 'all' ? '' : chip.key }) + '" style="--tint:' + chip.tint + '">' +
            OR.icon(chip.key === 'music' ? 'music' : 'film', 20) +
            '<strong>' + OR.esc(chip.label) + '</strong>' +
            '<span>' + OR.esc(chip.blurb) + '</span>' +
        '</a>';
    };

    OR.footerHTML = function () {
        return '<footer class="site-footer">' +
            '<div><strong>XPDevs Videos</strong> · an XPDevs product. Films and music stream from archive.org. Not affiliated with the Internet Archive or YouTube.</div>' +
            '<div class="f-links">' +
                '<a href="' + OR.aboutHref() + '">About</a>' +
                '<a href="' + OR.trendingHref() + '">Trending</a>' +
                '<a href="' + OR.aboutHref('privacy') + '">Privacy</a>' +
                '<a href="' + OR.aboutHref('sources') + '">Sources</a>' +
                '<a href="https://github.com/XPDevs" target="_blank" rel="noopener">XPDevs</a>' +
                '<a href="https://archive.org" target="_blank" rel="noopener">archive.org</a>' +
            '</div>' +
        '</footer>';
    };

    /* ---------------------------------------------------------- layers */
    function ensure(id, className) {
        let node = document.getElementById(id);
        if (!node) {
            node = document.createElement('div');
            node.id = id;
            if (className) node.className = className;
            document.body.appendChild(node);
        }
        return node;
    }

    let toastTimer = null;

    OR.toast = function (message, options) {
        const node = ensure('toast', 'toast');
        const action = options && options.action;
        node.innerHTML = '';
        const text = document.createElement('span');
        text.textContent = message;
        node.appendChild(text);
        if (action && action.label && typeof action.run === 'function') {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'toast-action';
            button.textContent = action.label;
            button.addEventListener('click', function () {
                clearTimeout(toastTimer);
                node.classList.remove('show');
                action.run();
            });
            node.appendChild(button);
        }
        node.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () { node.classList.remove('show'); }, action ? 6000 : 2800);
    };

    function unlock() {
        if (!document.querySelector('.overlay.show, .sheet-overlay.show')) document.body.style.overflow = '';
    }

    OR.openOverlay = function (html) {
        const root = ensure('overlayRoot');
        const wrap = document.createElement('div');
        wrap.className = 'overlay show';
        wrap.innerHTML = html;
        root.appendChild(wrap);
        document.body.style.overflow = 'hidden';
        const close = function () {
            wrap.remove();
            unlock();
        };
        wrap.addEventListener('click', function (event) { if (event.target === wrap) close(); });
        Array.prototype.forEach.call(wrap.querySelectorAll('[data-close]'), function (button) {
            button.addEventListener('click', close);
        });
        return { wrap: wrap, close: close };
    };

    OR.openSheet = function (html) {
        const root = ensure('sheetRoot');
        const wrap = document.createElement('div');
        wrap.className = 'sheet-overlay show';
        wrap.innerHTML = html;
        root.appendChild(wrap);
        document.body.style.overflow = 'hidden';
        const close = function () {
            wrap.remove();
            unlock();
        };
        wrap.addEventListener('click', function (event) { if (event.target === wrap) close(); });
        Array.prototype.forEach.call(wrap.querySelectorAll('[data-close]'), function (button) {
            button.addEventListener('click', close);
        });
        return { wrap: wrap, close: close };
    };

    OR.closeLayers = function () {
        const layers = document.querySelectorAll('.overlay.show, .sheet-overlay.show');
        if (!layers.length) return false;
        layers[layers.length - 1].remove();
        unlock();
        return true;
    };

    OR.confirmSheet = function (options) {
        const layer = OR.openSheet(
            '<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="confirmTitle">' +
                '<div class="sheet-head"><h2 id="confirmTitle">' + OR.esc(options.title) + '</h2>' +
                    '<button class="icon-btn" type="button" data-close aria-label="Close">' + OR.icon('x', 18) + '</button></div>' +
                '<p class="sheet-sub">' + OR.esc(options.message) + '</p>' +
                '<div class="sheet-actions">' +
                    '<button class="btn" type="button" data-close>Cancel</button>' +
                    '<button class="btn btn-accent" type="button" data-confirm>' + OR.esc(options.confirmLabel || 'Continue') + '</button>' +
                '</div>' +
            '</div>'
        );
        layer.wrap.querySelector('[data-confirm]').addEventListener('click', function () {
            layer.close();
            if (typeof options.onConfirm === 'function') options.onConfirm();
        });
        return layer;
    };

    OR.copyText = function (text) {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            return navigator.clipboard.writeText(text).catch(function () { return false; });
        }
        try {
            const field = document.createElement('textarea');
            field.value = text;
            field.setAttribute('readonly', '');
            field.style.position = 'fixed';
            field.style.opacity = '0';
            document.body.appendChild(field);
            field.select();
            document.execCommand('copy');
            field.remove();
            return Promise.resolve(true);
        } catch (error) {
            return Promise.resolve(false);
        }
    };

    /* ---------------------------------------------------------- playlists */
    OR.saveSheet = function (video) {
        const layer = OR.openSheet(
            '<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="saveTitle">' +
                '<div class="sheet-head"><h2 id="saveTitle">Save to playlist</h2>' +
                    '<button class="icon-btn" type="button" data-close aria-label="Close">' + OR.icon('x', 18) + '</button></div>' +
                '<p class="sheet-sub">' + OR.esc(video.title) + '</p>' +
                '<div id="saveBody"></div>' +
            '</div>'
        );

        function paint() {
            const host = layer.wrap.querySelector('#saveBody');
            const playlists = OR.Store.playlists();
            host.innerHTML =
                (playlists.length
                    ? '<div class="save-list">' + playlists.map(function (playlist) {
                        const on = OR.Store.inPlaylist(playlist.id, video.id);
                        const first = playlist.items[0];
                        const cover = first ? (first.art || OR.IA.art(first.id)) : '';
                        return '<button type="button" class="save-row' + (on ? ' on' : '') + '" data-pl="' + playlist.id + '">' +
                            '<span class="save-thumb"' + (first ? ' data-thumb="' + OR.esc(first.id) + '"' : '') + '>' + (cover ? '<img data-thumb-img src="' + OR.esc(cover) + '" alt="" loading="lazy" onerror="this.remove()">' : '') + '</span>' +
                            '<span class="save-name">' + OR.esc(playlist.name) +
                                '<span class="save-count">' + playlist.items.length + (playlist.items.length === 1 ? ' video' : ' videos') + '</span></span>' +
                            '<span class="save-check">' + OR.icon('check', 13) + '</span>' +
                        '</button>';
                    }).join('') + '</div>'
                    : '<p class="sheet-sub">No playlists yet. Name one below and it will be created with this film inside.</p>') +
                '<div class="new-playlist" style="margin-top:14px">' +
                    '<input id="newPlName" type="text" maxlength="60" placeholder="New playlist name" aria-label="New playlist name">' +
                    '<button class="btn btn-sm btn-accent" type="button" id="createPl">Create</button>' +
                '</div>';

            Array.prototype.forEach.call(host.querySelectorAll('[data-pl]'), function (button) {
                button.addEventListener('click', function () {
                    const id = button.getAttribute('data-pl');
                    const added = OR.Store.toggleInPlaylist(id, video);
                    paint();
                    OR.toast(added ? 'Saved to playlist' : 'Removed from playlist');
                });
            });

            const create = host.querySelector('#createPl');
            create.addEventListener('click', function () {
                const field = host.querySelector('#newPlName');
                const name = field.value.trim();
                if (!name) { field.focus(); return; }
                const playlist = OR.Store.createPlaylist(name);
                OR.Store.toggleInPlaylist(playlist.id, video);
                paint();
                OR.toast('Created “' + playlist.name + '”');
            });
        }

        paint();
        return layer;
    };

    /* ---------------------------------------------------------- card actions */
    function syncLaterButtons(id, on) {
        Array.prototype.forEach.call(document.querySelectorAll('[data-quick-later]'), function (button) {
            if (button.getAttribute('data-quick-later') !== id) return;
            button.classList.toggle('on', on);
            button.setAttribute('aria-label', on ? 'Remove from Watch later' : 'Add to Watch later');
        });
    }

    OR.openCardMenu = function (video) {
        if (!video || !video.id) return;
        const creator = video.creator || 'Internet Archive';
        const saved = OR.Store.isLater(video.id);
        const dismissed = OR.Store.isDismissed(video.id);
        const layer = OR.openSheet(
            '<div class="sheet menu-sheet" role="dialog" aria-modal="true" aria-labelledby="cardMenuTitle">' +
                '<div class="menu-head">' +
                    '<span class="menu-thumb" data-thumb="' + OR.esc(video.id) + '" data-thumb-kind="' + thumbKind(video) + '"><img data-thumb-img src="' + OR.esc(video.art || OR.IA.art(video.id)) + '" alt="" loading="lazy" onerror="this.remove()"></span>' +
                    '<div class="menu-meta">' +
                        '<div class="menu-title" id="cardMenuTitle">' + OR.esc(video.title || video.id) + '</div>' +
                        '<div class="menu-sub">' + OR.esc(creator) + (video.year ? ' · ' + OR.esc(video.year) : '') + '</div>' +
                    '</div>' +
                    '<button class="icon-btn" type="button" data-close aria-label="Close">' + OR.icon('x', 18) + '</button>' +
                '</div>' +
                '<div class="menu-list">' +
                    '<button class="menu-row" type="button" data-menu-later>' + OR.icon('clock', 19) +
                        '<span class="menu-grow">' + (saved ? 'Remove from Watch later' : 'Save to Watch later') + '</span>' +
                        (saved ? '<span class="menu-check">' + OR.icon('check', 15) + '</span>' : '') + '</button>' +
                    '<button class="menu-row" type="button" data-menu-playlist>' + OR.icon('playlist', 19) +
                        '<span class="menu-grow">Save to playlist</span></button>' +
                    '<a class="menu-row" href="' + OR.channelHref(creator) + '">' + OR.icon('users', 19) +
                        '<span class="menu-grow">Go to channel</span></a>' +
                    '<button class="menu-row" type="button" data-menu-copy>' + OR.icon('share', 19) +
                        '<span class="menu-grow">Copy link</span></button>' +
                    '<div class="menu-sep"></div>' +
                    '<button class="menu-row" type="button" data-menu-dismiss>' + OR.icon('eyeOff', 19) +
                        '<span class="menu-grow">' + (dismissed ? 'Recommend this again' : 'Don’t recommend this') + '</span></button>' +
                    '<a class="menu-row" href="' + OR.esc(OR.IA.detailsURL(video.id)) + '" target="_blank" rel="noopener">' + OR.icon('external', 19) +
                        '<span class="menu-grow">Open on archive.org</span></a>' +
                '</div>' +
            '</div>'
        );

        layer.wrap.querySelector('[data-menu-later]').addEventListener('click', function () {
            const on = OR.Store.toggleLater(video);
            syncLaterButtons(video.id, on);
            layer.close();
            OR.toast(on ? 'Added to Watch later' : 'Removed from Watch later');
        });

        layer.wrap.querySelector('[data-menu-playlist]').addEventListener('click', function () {
            layer.close();
            OR.saveSheet(video);
        });

        layer.wrap.querySelector('[data-menu-copy]').addEventListener('click', function () {
            const url = new URL(OR.watchHref(video.id), location.href).href;
            OR.copyText(url).then(function () {
                layer.close();
                OR.toast('Link copied');
            });
        });

        layer.wrap.querySelector('[data-menu-dismiss]').addEventListener('click', function () {
            layer.close();
            if (dismissed) {
                OR.Store.undismiss(video.id);
                OR.toast('Recommendations restored');
                return;
            }
            const entry = OR.Store.dismiss(video);
            if (!entry) return;
            hideRecommendations();
            OR.toast('Hidden from recommendations', {
                action: {
                    label: 'Undo',
                    run: function () {
                        OR.Store.undismiss(video.id);
                        location.reload();
                    }
                }
            });
        });
    };

    function hideRecommendations() {
        Array.prototype.forEach.call(
            document.querySelectorAll('#feed .card[data-id], #topShelves .card[data-id], #related .side-card[data-id]'),
            function (card) {
                const candidate = OR.cardById(card.getAttribute('data-id'));
                if (candidate && OR.Rec.isBlocked(candidate)) card.remove();
            }
        );
        Array.prototype.forEach.call(document.querySelectorAll('.shelf'), function (section) {
            const row = section.querySelector('.shelf-row');
            if (row && !row.children.length) section.remove();
        });
    }

    OR.hideRecommendations = hideRecommendations;

    let cardActionsBound = false;

    function bindCardActions() {
        if (cardActionsBound) return;
        cardActionsBound = true;
        document.addEventListener('click', function (event) {
            const target = event.target;
            if (!target || !target.closest) return;

            const more = target.closest('[data-card-more]');
            if (more) {
                event.preventDefault();
                event.stopPropagation();
                const video = OR.cardById(more.getAttribute('data-card-more'));
                if (video) OR.openCardMenu(video);
                return;
            }

            const quick = target.closest('[data-quick-later]');
            if (quick) {
                event.preventDefault();
                event.stopPropagation();
                const id = quick.getAttribute('data-quick-later');
                const video = OR.cardById(id);
                if (!video) return;
                const on = OR.Store.toggleLater(video);
                syncLaterButtons(id, on);
                OR.toast(on ? 'Added to Watch later' : 'Removed from Watch later');
            }
        });
    }

    bindCardActions();

    /* ---------------------------------------------------------- thumbnails */
    /* Archive poster images are only 180px wide, so every card starts with
       that poster and upgrades itself once it scrolls near the viewport:
         1. a large still from the item: its uploaded Item Image, the biggest
            filmstrip frame, or the original cover art for music;
         2. for older films that only carry the small generated frames, a
            paused frame from the film's own MP4, shown inside the card.
       Resolved stills are cached per browser for a week. Hovering a card
       plays its frame for a few seconds. Nothing leaves the browser. */
    const Thumb = OR.Thumb = (function () {
        const entries = new WeakMap();
        const mem = new Map();
        const probed = new Map();
        const failedMeta = new Set();
        const metaQueue = [];
        const frameQueue = [];
        const liveFrames = [];
        const MAX_META = 3;
        const MAX_FRAME_JOBS = 2;
        const MAX_LIVE_FRAMES = 12;
        let metaActive = 0;
        let frameActive = 0;
        let observer = null;
        let scanQueued = false;

        function enabled() {
            const prefs = OR.Store.prefs();
            if (prefs.hqThumbs === false) return false;
            const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
            if (conn && (conn.saveData || /(^|-)2g$/.test(conn.effectiveType || ''))) return false;
            return true;
        }

        function loadMeta(id) {
            return new Promise(function (resolve, reject) {
                metaQueue.push({ id: id, resolve: resolve, reject: reject });
                pumpMeta();
            });
        }

        function pumpMeta() {
            while (metaActive < MAX_META && metaQueue.length) {
                const job = metaQueue.shift();
                metaActive += 1;
                OR.IA.metadata(job.id).then(function (item) {
                    metaActive -= 1;
                    job.resolve(item);
                    pumpMeta();
                }, function (error) {
                    metaActive -= 1;
                    job.reject(error);
                    pumpMeta();
                });
            }
        }

        /* Ordered still candidates from an item's file list. `min` is the
           narrowest width worth showing at card size. */
        function pickStatic(item) {
            const files = (item && Array.isArray(item.files) ? item.files : []).filter(function (file) { return file && file.name; });
            const image = function (name) { return /\.(jpe?g|png)$/i.test(String(name || '')); };
            const bytes = function (file) { return Number(file.size) || 0; };
            const big = function (a, b) { return bytes(b) - bytes(a); };
            const out = [];
            const add = function (file, min) {
                if (!file || !file.name) return;
                const url = OR.IA.fileURL(item.id, file.name);
                if (out.some(function (entry) { return entry.url === url; })) return;
                out.push({ url: url, min: min || 340 });
            };

            const itemImages = files.filter(function (file) { return file.format === 'Item Image' && image(file.name); }).sort(big);
            itemImages.slice(0, 1).forEach(function (file) { add(file, 360); });

            const strips = files.filter(function (file) {
                return file.format === 'Thumbnail' && image(file.name) && !/000001\.(jpe?g|png)$/i.test(file.name);
            }).sort(big);
            strips.slice(0, 2).forEach(function (file) { add(file, 420); });

            if (!out.length || item.kind === 'audio') {
                const covers = files.filter(function (file) {
                    return /^(jpeg|png)$/i.test(file.format || '') && image(file.name) &&
                        !/^__ia_thumb/i.test(file.name) && !/spectrogram/i.test(file.name) &&
                        !/_thumb\./i.test(file.name) && bytes(file) >= 15000 && bytes(file) <= 9000000;
                }).sort(big);
                covers.slice(0, 2).forEach(function (file) { add(file, 300); });
            }
            return out.slice(0, 3);
        }

        function probe(url) {
            if (probed.has(url)) return Promise.resolve(probed.get(url));
            return new Promise(function (resolve) {
                const img = new Image();
                let done = false;
                const finish = function (width) {
                    if (done) return;
                    done = true;
                    probed.set(url, width);
                    resolve(width);
                };
                img.onload = function () { finish(img.naturalWidth || 0); };
                img.onerror = function () { finish(0); };
                setTimeout(function () { finish(0); }, 9000);
                img.src = url;
            });
        }

        function applySrc(entry, src) {
            if (!src || !entry.img) return;
            const commit = function () {
                if (!entry.el.isConnected) return;
                entry.img.src = src;
                entry.el.classList.add('hq');
            };
            if (probed.has(src)) { commit(); return; }
            const pre = new Image();
            pre.onload = function () { probed.set(src, pre.naturalWidth || 0); commit(); };
            pre.onerror = function () { probed.set(src, 0); };
            pre.src = src;
        }

        function pauseEntry(entry) {
            if (!entry || !entry.video) return;
            try { entry.video.pause(); } catch (error) { /* gone */ }
        }

        function releaseEntry(entry) {
            const video = entry.video;
            entry.video = null;
            const index = liveFrames.indexOf(entry);
            if (index > -1) liveFrames.splice(index, 1);
            if (!video) return;
            try {
                video.pause();
                video.removeAttribute('src');
                video.load();
            } catch (error) { /* gone */ }
            video.remove();
            if (entry.status === 'frame') entry.status = 'resting';
        }

        function watchLive(entry) {
            if (liveFrames.indexOf(entry) === -1) liveFrames.push(entry);
            while (liveFrames.length > MAX_LIVE_FRAMES) {
                let victim = null;
                for (let i = 0; i < liveFrames.length; i += 1) {
                    const candidate = liveFrames[i];
                    if (candidate !== entry && !candidate.wanted && !candidate.hovered && candidate.el.isConnected) { victim = candidate; break; }
                }
                if (!victim) break;
                releaseEntry(victim);
            }
        }

        function frameTarget(duration, preferred) {
            if (preferred && preferred > 0) return preferred;
            if (!duration || !isFinite(duration)) return 6;
            return Math.min(Math.max(duration * 0.12, 4), 600);
        }

        function startFrame(job) {
            return new Promise(function (resolve) {
                const entry = job.entry;
                const item = job.item;
                const el = entry.el;
                const file = item && item.video;
                if (!file || !file.name) { resolve(false); return; }

                const video = document.createElement('video');
                video.className = 'thumb-frame';
                video.muted = true;
                video.playsInline = true;
                video.preload = 'auto';
                video.setAttribute('aria-hidden', 'true');
                video.setAttribute('tabindex', '-1');
                let settled = false;
                let timer = null;

                function finish(ok) {
                    if (settled) return;
                    settled = true;
                    clearTimeout(timer);
                    if (!ok) {
                        try {
                            video.pause();
                            video.removeAttribute('src');
                            video.load();
                        } catch (error) { /* gone */ }
                        video.remove();
                    }
                    resolve(ok);
                }

                timer = setTimeout(function () { finish(false); }, 14000);
                video.addEventListener('loadedmetadata', function () {
                    const target = frameTarget(video.duration || item.runtime, job.preferred || 0);
                    entry.frameTime = target;
                    try { video.currentTime = target; } catch (error) { finish(false); }
                }, { once: true });
                video.addEventListener('seeked', function () {
                    if (!el.isConnected) { finish(false); return; }
                    video.classList.add('show');
                    el.classList.add('hq');
                    finish(true);
                }, { once: true });
                video.addEventListener('error', function () { finish(false); }, { once: true });
                video.src = OR.IA.fileURL(item.id, file.name);
                el.appendChild(video);
            });
        }

        function pumpFrames() {
            while (frameActive < MAX_FRAME_JOBS && frameQueue.length) {
                const job = frameQueue.shift();
                const entry = job.entry;
                if (!entry.el.isConnected || (!entry.wanted && !entry.hovered)) {
                    entry.el.classList.remove('thumb-loading');
                    if (entry.status === 'frame-pending') entry.status = 'resting';
                    continue;
                }
                frameActive += 1;
                startFrame(job).then(function (ok) {
                    frameActive -= 1;
                    entry.el.classList.remove('thumb-loading');
                    if (ok) {
                        entry.video = entry.el.querySelector('.thumb-frame');
                        entry.status = 'frame';
                        entry.noFrame = false;
                        watchLive(entry);
                        if (entry.hovered) hover(entry.el, true);
                    } else if (entry.wanted || entry.hovered) {
                        entry.status = 'none';
                        entry.noFrame = true;
                    } else {
                        entry.status = 'resting';
                    }
                    pumpFrames();
                });
            }
        }

        function requestFrame(entry, priority) {
            if (!entry.item || !entry.item.video || !entry.item.video.name || !enabled()) return;
            if (entry.status === 'frame' || entry.status === 'frame-pending') {
                if (priority && entry.status === 'frame-pending') {
                    const index = frameQueue.findIndex(function (job) { return job.entry === entry; });
                    if (index > 0) frameQueue.unshift(frameQueue.splice(index, 1)[0]);
                }
                return;
            }
            if (entry.noFrame) return;
            entry.status = 'frame-pending';
            entry.el.classList.add('thumb-loading');
            const job = { entry: entry, item: entry.item, preferred: entry.frameTime || 0 };
            if (priority || entry.hovered) frameQueue.unshift(job);
            else frameQueue.push(job);
            pumpFrames();
        }

        async function resolve(el) {
            const entry = entries.get(el);
            if (!entry || entry.status !== 'idle') return;
            if (!enabled()) return;
            entry.status = 'resolving';
            const id = entry.id;
            const cached = mem.get(id) || OR.Store.thumb(id);
            if (cached && cached.src) {
                mem.set(id, cached);
                applySrc(entry, cached.src);
                entry.status = 'image';
                return;
            }
            let item = null;
            if (!failedMeta.has(id)) {
                try { item = await loadMeta(id); } catch (error) { failedMeta.add(id); }
            }
            entry.item = item || null;
            if (!el.isConnected || entry.status !== 'resolving') return;
            if (!item) { entry.status = 'none'; return; }
            const candidates = pickStatic(item);
            for (let i = 0; i < candidates.length; i += 1) {
                const width = await probe(candidates[i].url);
                if (!el.isConnected) return;
                if (width && width >= candidates[i].min) {
                    applySrc(entry, candidates[i].url);
                    mem.set(id, { src: candidates[i].url });
                    OR.Store.setThumb(id, { src: candidates[i].url });
                    entry.status = 'image';
                    return;
                }
            }
            if (item.video && item.video.name) {
                entry.status = 'resting';
                if (entry.wanted || entry.hovered) requestFrame(entry, entry.hovered);
            } else {
                entry.status = 'none';
            }
        }

        function hover(el, on) {
            const entry = entries.get(el);
            if (!entry) return;
            if (on) {
                if (!enabled()) return;
                entry.hovered = true;
                entry.wanted = true;
                if (!observer) return;
                if (entry.status === 'idle') resolve(el);
                else if (entry.status === 'resting') requestFrame(entry, true);
                else if (entry.status === 'frame-pending') requestFrame(entry, true);
                if (entry.video) {
                    clearTimeout(entry.hoverTimer);
                    const video = entry.video;
                    video.muted = true;
                    if (Math.abs((video.currentTime || 0) - (entry.frameTime || 0)) > 2) {
                        try { video.currentTime = entry.frameTime || 0; } catch (error) { /* ignore */ }
                    }
                    const attempt = video.play();
                    if (attempt && attempt.catch) attempt.catch(function () { /* blocked */ });
                    entry.hoverTimer = setTimeout(function () { pauseEntry(entry); }, 7000);
                }
            } else {
                entry.hovered = false;
                clearTimeout(entry.hoverTimer);
                pauseEntry(entry);
            }
        }

        function observe(entry) {
            if (!observer) {
                observer = new IntersectionObserver(function (records) {
                    records.forEach(function (record) {
                        const el = record.target;
                        const item = entries.get(el);
                        if (!item) return;
                        if (record.isIntersecting) {
                            item.wanted = true;
                            if (item.status === 'idle') resolve(el);
                            else if (item.status === 'resting' && item.item && !item.noFrame) requestFrame(item, false);
                        } else {
                            item.wanted = false;
                            pauseEntry(item);
                        }
                    });
                }, { rootMargin: '320px 0px' });
            }
            observer.observe(entry.el);
        }

        function attach(root) {
            if (!root || !root.querySelectorAll) return;
            const nodes = root.querySelectorAll('[data-thumb]');
            Array.prototype.forEach.call(nodes, function (el) {
                if (entries.has(el)) return;
                const img = el.querySelector('[data-thumb-img]');
                const id = el.getAttribute('data-thumb');
                if (!img || !id) return;
                const entry = {
                    el: el, img: img, id: id,
                    status: 'idle', wanted: false, hovered: false,
                    item: null, video: null, frameTime: 0, hoverTimer: null,
                    noFrame: el.getAttribute('data-thumb-kind') === 'audio'
                };
                entries.set(el, entry);
                const cached = mem.get(id);
                if (cached && cached.src) {
                    img.src = cached.src;
                    el.classList.add('hq');
                    entry.status = 'image';
                    return;
                }
                observe(entry);
            });
        }

        function scan() {
            if (scanQueued) return;
            scanQueued = true;
            const run = function () { scanQueued = false; attach(document); };
            if (window.requestAnimationFrame) requestAnimationFrame(run);
            else setTimeout(run, 50);
        }

        function boot() {
            attach(document);
            if (window.MutationObserver) {
                new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
            }
        }

        if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
        else boot();

        return {
            attach: attach,
            hover: hover,
            enabled: enabled,
            /* Best large still for the watch page, known before any probing. */
            fromFiles: function (item) {
                const candidates = pickStatic(item);
                return candidates.length ? candidates[0].url : '';
            }
        };
    })();

    /* Hover playback: the same frame video the card already upgraded to plays
       silently for a few seconds, the way a video site previews a title. */
    if (window.matchMedia && window.matchMedia('(any-hover: hover)').matches) {
        document.addEventListener('pointerover', function (event) {
            const thumb = event.target && event.target.closest ? event.target.closest('[data-thumb]') : null;
            if (!thumb) return;
            if (event.relatedTarget && thumb.contains(event.relatedTarget)) return;
            Thumb.hover(thumb, true);
        });
        document.addEventListener('pointerout', function (event) {
            const thumb = event.target && event.target.closest ? event.target.closest('[data-thumb]') : null;
            if (!thumb) return;
            if (event.relatedTarget && thumb.contains(event.relatedTarget)) return;
            Thumb.hover(thumb, false);
        });
    }

})(window.OR);
