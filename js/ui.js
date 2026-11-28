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
        music: '<path d="M9 18V5l10-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="16" cy="16" r="3"/>'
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
            '<div class="thumb">' +
                '<img src="' + OR.esc(video.art || OR.IA.art(video.id)) + '" alt="" loading="lazy" decoding="async" onerror="this.classList.add(\'broken\')">' +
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
            '<a class="row-thumb" href="' + href + '" aria-label="' + OR.esc(video.title) + '">' +
                '<img src="' + OR.esc(video.art || OR.IA.art(video.id)) + '" alt="" loading="lazy" decoding="async" onerror="this.classList.add(\'broken\')">' +
                (video.mediatype === 'audio' ? '<span class="kind-badge">' + OR.icon('music', 11) + 'Music</span>' : '') +
                (video.runtime ? '<span class="badge">' + OR.fmtDur(video.runtime) + '</span>' : '') +
            '</a>' +
            '<div class="row-body">' +
                '<div class="row-head">' +
                    '<a class="row-title" href="' + href + '">' + OR.esc(video.title) + '</a>' +
                    '<button class="card-more" type="button" data-card-more="' + OR.esc(video.id) + '" aria-label="More actions for ' + OR.esc(video.title) + '">' + OR.icon('dots', 18) + '</button>' +
                '</div>' +
                '<p class="row-meta">' + meta.join(' <span class="dot">·</span> ') + '</p>' +
                '<a class="row-channel" href="' + channelHref + '">' + OR.avatar(creator, 'sm') + OR.esc(creator) + '</a>' +
                (video.desc ? '<p class="row-desc">' + OR.esc(OR.summarize(video.desc, 220)) + '</p>' : '') +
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
            '<span class="thumb">' +
                '<img src="' + OR.esc(video.art || OR.IA.art(video.id)) + '" alt="" loading="lazy" decoding="async" onerror="this.classList.add(\'broken\')">' +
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
            '<span class="thumb"><img src="' + OR.esc(video.art || OR.IA.art(video.id)) + '" alt="" loading="lazy" onerror="this.classList.add(\'broken\')"></span>' +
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
                '<a href="' + OR.href('about/index.html') + '">About</a>' +
                '<a href="' + OR.href('about/index.html') + '#privacy">Privacy</a>' +
                '<a href="' + OR.href('about/index.html') + '#sources">Sources</a>' +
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
                            '<span class="save-thumb">' + (cover ? '<img src="' + OR.esc(cover) + '" alt="" loading="lazy" onerror="this.remove()">' : '') + '</span>' +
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
                    '<span class="menu-thumb"><img src="' + OR.esc(video.art || OR.IA.art(video.id)) + '" alt="" loading="lazy" onerror="this.remove()"></span>' +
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
            document.querySelectorAll('#homeGrid .card[data-id], #shelves .card[data-id], #related .side-card[data-id]'),
            function (card) {
                const candidate = OR.cardById(card.getAttribute('data-id'));
                if (candidate && OR.Rec.isBlocked(candidate)) card.remove();
            }
        );
        Array.prototype.forEach.call(document.querySelectorAll('#shelves .shelf'), function (section) {
            const row = section.querySelector('.shelf-row');
            if (row && !row.children.length) section.remove();
        });
    }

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

    /* ---------------------------------------------------------- hover frames */
    /* A card's poster is whatever archive.org supplies. On hover, resolve the
       item's actual video derivative, seek a little way in and paint that frame
       over the thumbnail. Only the card under the pointer is touched, so the
       home feed never downloads a video per card. */
    let frameTimer = null;
    let hoverFrame = null;

    function dropHoverFrame() {
        if (frameTimer) {
            clearTimeout(frameTimer.timer);
            frameTimer = null;
        }
        if (!hoverFrame) return;
        const current = hoverFrame;
        hoverFrame = null;
        if (current.video) {
            try {
                current.video.pause();
                current.video.removeAttribute('src');
                current.video.load();
            } catch (error) { /* already gone */ }
            current.video.remove();
        }
    }

    function beginHoverFrame(thumb) {
        const card = thumb.closest('[data-id]');
        if (!card) return;
        const id = card.getAttribute('data-id');
        if (!id) return;

        hoverFrame = { thumb: thumb, id: id, video: null };
        OR.IA.metadata(id).then(function (item) {
            if (!hoverFrame || hoverFrame.thumb !== thumb || !thumb.isConnected) return;
            if (!item.video || !item.video.name) return;

            const video = document.createElement('video');
            video.className = 'thumb-frame';
            video.muted = true;
            video.playsInline = true;
            video.preload = 'auto';
            video.setAttribute('aria-hidden', 'true');
            video.src = OR.IA.fileURL(item.id, item.video.name);

            let revealed = false;
            function reveal() {
                if (revealed || !video.videoWidth) return;
                revealed = true;
                video.classList.add('show');
            }

            hoverFrame.video = video;
            thumb.appendChild(video);

            video.addEventListener('loadeddata', function () {
                const duration = video.duration || item.video.length || 0;
                const target = duration > 1 ? Math.min(Math.max(duration * 0.1, 2), 25) : 0;
                if (!target) {
                    reveal();
                    return;
                }
                try { video.currentTime = target; } catch (error) { reveal(); }
                setTimeout(reveal, 900);
            });
            video.addEventListener('seeked', reveal);
            video.addEventListener('error', function () {
                if (hoverFrame && hoverFrame.thumb === thumb) dropHoverFrame();
            });
            video.load();
        }).catch(function () {
            /* No derivative or no network: the poster stays as-is. */
        });
    }

    function frameThumbFor(target) {
        if (!target || !target.closest) return null;
        return target.closest('.card .thumb, .row-card .row-thumb, .side-card .thumb');
    }

    if (window.matchMedia && window.matchMedia('(any-hover: hover)').matches) {
        document.addEventListener('pointerover', function (event) {
            const thumb = frameThumbFor(event.target);
            if (!thumb) return;
            if (hoverFrame && hoverFrame.thumb === thumb) return;
            if (frameTimer && frameTimer.thumb === thumb) return;
            dropHoverFrame();

            const card = thumb.closest('[data-id]');
            const video = card ? OR.cardById(card.getAttribute('data-id')) : null;
            if (video && video.mediatype === 'audio') return;

            frameTimer = {
                thumb: thumb,
                timer: setTimeout(function () {
                    frameTimer = null;
                    beginHoverFrame(thumb);
                }, 350)
            };
        });

        document.addEventListener('pointerout', function (event) {
            const thumb = frameThumbFor(event.target);
            if (!thumb) return;
            if (event.relatedTarget && thumb.contains(event.relatedTarget)) return;
            if ((hoverFrame && hoverFrame.thumb === thumb) || (frameTimer && frameTimer.thumb === thumb)) {
                dropHoverFrame();
            }
        });
    }

})(window.OR);
