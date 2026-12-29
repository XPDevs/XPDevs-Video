/* =====================================================================
   XPDevs Videos — application shell
   Sticky masthead, collapsible rail, mobile drawer and search mode,
   the settings dialog and the page router.
   ===================================================================== */
'use strict';

(function (OR) {

    OR.pages = OR.pages || {};

    const PRIMARY = [
        { key: 'home', label: 'Home', icon: 'home', href: function () { return OR.homeHref(); } },
        { key: 'trending', label: 'Trending', icon: 'trending', href: function () { return OR.trendingHref(); } },
        { key: 'subs', label: 'Subscriptions', icon: 'users', href: function () { return OR.subsHref(); } },
        { key: 'library', label: 'You', icon: 'library', keys: ['library', 'history'], href: function () { return OR.libraryHref('history'); } }
    ];

    const YOU = [
        { key: 'history', label: 'History', icon: 'history', href: function () { return OR.libraryHref('history'); } },
        { key: 'playlists', label: 'Playlists', icon: 'playlist', href: function () { return OR.libraryHref('playlists'); } },
        { key: 'later', label: 'Watch later', icon: 'clock', href: function () { return OR.libraryHref('later'); } },
        { key: 'liked', label: 'Liked videos', icon: 'heart', href: function () { return OR.libraryHref('liked'); } }
    ];

    const TABS = [
        { key: 'home', label: 'Home', icon: 'home', href: function () { return OR.homeHref(); } },
        { key: 'trending', label: 'Trending', icon: 'trending', href: function () { return OR.trendingHref(); } },
        { key: 'subs', label: 'Subscriptions', icon: 'users', href: function () { return OR.subsHref(); } },
        { key: 'library', label: 'You', icon: 'library', keys: ['library', 'history'], href: function () { return OR.libraryHref('history'); } }
    ];

    const CHIP_ICONS = {
        films: 'film', noir: 'moon', scifi: 'reel', animation: 'play', silent: 'volumeLow', comedy: 'film',
        documentary: 'info', western: 'compass', horror: 'eyeOff', shorts: 'clock', tv: 'tv', music: 'music'
    };

    function navHTML(items, active, className, size) {
        return items.map(function (item) {
            const isActive = item.keys ? item.keys.indexOf(active) > -1 : item.key === active;
            return '<a class="' + className + (isActive ? ' active' : '') + '" href="' + item.href() + '"' +
                (isActive ? ' aria-current="page"' : '') + '>' +
                OR.icon(item.icon, size || 20) +
                '<span class="ri-label">' + OR.esc(item.label) + '</span>' +
            '</a>';
        }).join('');
    }

    function exploreItems() {
        return OR.CHIPS.filter(function (chip) { return chip.key !== 'all'; }).map(function (chip) {
            return {
                key: chip.key,
                label: chip.label,
                icon: CHIP_ICONS[chip.key] || 'film',
                href: function () { return OR.searchHref({ chip: chip.key }); }
            };
        });
    }

    function logoHTML() {
        return '<a class="logo" href="' + OR.homeHref() + '" aria-label="XPDevs Videos home">' +
            '<span class="logo-mark" aria-hidden="true">XP</span>' +
            '<span class="logo-text">XPDevs<span class="logo-sub">Videos</span></span>' +
        '</a>';
    }

    /* ---------------------------------------------------------- theme */
    OR.applyTheme = function () {
        const pref = OR.Store.pref('theme');
        const dark = pref === 'dark' || (pref === 'system' && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
        document.documentElement.classList.toggle('dark', dark);
        const meta = document.querySelector('meta[name="theme-color"]');
        if (meta) meta.setAttribute('content', dark ? '#0f0f0f' : '#ffffff');
    };

    try {
        const media = window.matchMedia('(prefers-color-scheme: dark)');
        const onChange = function () { if (OR.Store.pref('theme') === 'system') OR.applyTheme(); };
        if (media.addEventListener) media.addEventListener('change', onChange);
        else if (media.addListener) media.addListener(onChange);
    } catch (error) { /* older browser */ }

    /* ---------------------------------------------------------- rail state */
    function railIsFull() {
        const pref = OR.Store.pref('rail');
        if (pref === 'full') return true;
        if (pref === 'mini') return false;
        return window.innerWidth >= 1313;
    }

    function applyRail(full) {
        OR.Store.pref('rail', full ? 'full' : 'mini');
        document.body.classList.toggle('rail-full', !!full);
    }

    if (railIsFull()) document.body.classList.add('rail-full');

    /* ---------------------------------------------------------- drawer */
    function openDrawer() {
        const drawer = document.getElementById('drawer');
        const scrim = document.getElementById('scrim');
        if (!drawer) return;
        drawer.classList.add('open');
        if (scrim) scrim.classList.add('show');
        drawer.setAttribute('aria-hidden', 'false');
        document.body.style.overflow = 'hidden';
    }

    function closeDrawer() {
        const drawer = document.getElementById('drawer');
        const scrim = document.getElementById('scrim');
        if (!drawer) return;
        drawer.classList.remove('open');
        if (scrim) scrim.classList.remove('show');
        drawer.setAttribute('aria-hidden', 'true');
        if (!document.querySelector('.overlay.show, .sheet-overlay.show')) document.body.style.overflow = '';
    }

    function drawerOpen() {
        const drawer = document.getElementById('drawer');
        return !!drawer && drawer.classList.contains('open');
    }

    /* ---------------------------------------------------------- mobile search */
    function openMobileSearch() {
        const header = document.getElementById('masthead');
        const input = document.getElementById('searchInput');
        if (!header) return;
        header.classList.add('searching');
        if (input) {
            input.focus();
            input.select();
        }
    }

    function closeMobileSearch() {
        const header = document.getElementById('masthead');
        const input = document.getElementById('searchInput');
        if (header) header.classList.remove('searching');
        if (input) input.blur();
        const panel = document.getElementById('suggest');
        if (panel) panel.classList.remove('show');
    }

    /* ---------------------------------------------------------- shared keys */
    document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape') {
            if (drawerOpen()) { closeDrawer(); return; }
            if (document.querySelector('.overlay.show, .sheet-overlay.show')) { OR.closeLayers(); return; }
            const header = document.getElementById('masthead');
            if (header && header.classList.contains('searching')) { closeMobileSearch(); return; }
            return;
        }
        if (event.key !== '/' || event.metaKey || event.ctrlKey || event.altKey) return;
        const tag = (event.target.tagName || '').toLowerCase();
        if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
        const input = document.getElementById('searchInput');
        if (input) {
            event.preventDefault();
            if (window.matchMedia('(max-width: 791px)').matches) openMobileSearch();
            input.focus();
            input.select();
        }
    });

    /* ---------------------------------------------------------- shell */
    const Shell = OR.Shell = {
        mount: function (active) {
            const page = document.body.getAttribute('data-page') || 'home';
            const params = new URLSearchParams(location.search);
            const initialQuery = page === 'search' ? (params.get('q') || '') : '';
            const app = document.getElementById('app');

            app.innerHTML =
                '<header class="masthead" id="masthead">' +
                    '<div class="mh-left">' +
                        '<button class="icon-btn" id="menuBtn" type="button" aria-label="Menu" aria-controls="drawer" title="Menu">' + OR.icon('menu', 21) + '</button>' +
                        logoHTML() +
                    '</div>' +
                    '<div class="mh-center">' +
                        '<form class="search-form" id="topbarSearch" role="search" action="' + OR.href('search/') + '" method="get">' +
                            '<button class="icon-btn search-back" id="searchBack" type="button" aria-label="Back">' + OR.icon('back', 20) + '</button>' +
                            '<div class="search-field">' +
                                '<span class="sf-icon">' + OR.icon('search', 18) + '</span>' +
                                '<input id="searchInput" name="q" type="search" placeholder="Search, or paste an archive.org link" autocomplete="off" spellcheck="false" aria-label="Search the Internet Archive" value="' + OR.esc(initialQuery) + '">' +
                                '<button class="search-clear" id="searchClear" type="button" aria-label="Clear search">' + OR.icon('x', 16) + '</button>' +
                            '</div>' +
                            '<button class="search-submit" type="submit" aria-label="Search">' + OR.icon('search', 20) + '</button>' +
                            '<div class="suggest" id="suggest" role="listbox" aria-label="Search suggestions"></div>' +
                        '</form>' +
                    '</div>' +
                    '<div class="mh-right">' +
                        '<button class="top-pill" id="randomBtn" type="button" aria-label="Pick a random film" title="Feeling lucky? Play a random Archive film">' + OR.icon('shuffle', 18) + '<span>Random film</span></button>' +
                        '<button class="icon-btn mobile-search-btn" id="mobileSearchBtn" type="button" aria-label="Search">' + OR.icon('search', 21) + '</button>' +
                        '<a class="icon-btn desktop-only" href="' + OR.libraryHref('history') + '" aria-label="Your library" title="Your library">' + OR.icon('library', 21) + '</a>' +
                        '<button class="icon-btn" id="settingsBtn" type="button" aria-label="Settings" title="Settings">' + OR.icon('settings', 21) + '</button>' +
                    '</div>' +
                '</header>' +
                '<div class="shell">' +
                    '<aside class="rail" id="rail" aria-label="Browse">' +
                        '<nav class="rail-nav">' + navHTML(PRIMARY, active, 'rail-item', 21) + '</nav>' +
                        '<div class="rail-full-only">' +
                            '<div class="rail-sep"></div>' +
                            '<section class="rail-section">' +
                                '<a class="rail-section-head" href="' + OR.libraryHref('history') + '">You' + OR.icon('right', 14) + '</a>' +
                                '<nav class="rail-nav">' + navHTML(YOU, active, 'rail-item', 21) + '</nav>' +
                            '</section>' +
                            '<div class="rail-sep"></div>' +
                            '<section class="rail-section">' +
                                '<a class="rail-section-head" href="' + OR.libraryHref('subscriptions') + '">Subscriptions' + OR.icon('right', 14) + '</a>' +
                                '<div class="rail-sub-list" id="railSubList"></div>' +
                                '<button class="rail-more" id="railSubMore" type="button" aria-expanded="false">Show more</button>' +
                            '</section>' +
                            '<div class="rail-sep"></div>' +
                            '<section class="rail-section">' +
                                '<a class="rail-section-head" href="' + OR.searchHref({}) + '">Explore' + OR.icon('right', 14) + '</a>' +
                                '<nav class="rail-nav">' + navHTML(exploreItems(), active, 'rail-item', 21) + '</nav>' +
                            '</section>' +
                            '<div class="rail-sep"></div>' +
                            '<footer class="rail-footer">' +
                                '<a href="' + OR.aboutHref() + '">About</a>' +
                                '<a href="' + OR.trendingHref() + '">Trending</a>' +
                                '<a href="https://github.com/XPDevs" target="_blank" rel="noopener">XPDevs</a>' +
                                '<a href="https://archive.org" target="_blank" rel="noopener">archive.org</a>' +
                                '<span class="rail-copy">© 2026 XPDevs · Films and music from archive.org</span>' +
                            '</footer>' +
                        '</div>' +
                    '</aside>' +
                    '<main class="view" id="view" tabindex="-1"></main>' +
                '</div>' +
                '<nav class="bottom-nav" aria-label="Main">' + navHTML(TABS, active, 'bottom-item', 22) + '</nav>' +
                '<div class="scrim" id="scrim"></div>' +
                '<aside class="drawer" id="drawer" aria-hidden="true" aria-label="Browse">' +
                    '<div class="drawer-head">' +
                        '<button class="icon-btn" id="drawerClose" type="button" aria-label="Close menu">' + OR.icon('menu', 21) + '</button>' +
                        logoHTML() +
                    '</div>' +
                    '<nav class="drawer-nav">' + navHTML(PRIMARY, active, 'rail-item', 21) + '</nav>' +
                    '<div class="drawer-sep"></div>' +
                    '<section class="rail-section">' +
                        '<a class="rail-section-head" href="' + OR.libraryHref('history') + '">You' + OR.icon('right', 14) + '</a>' +
                        '<nav class="drawer-nav">' + navHTML(YOU, active, 'rail-item', 21) + '</nav>' +
                    '</section>' +
                    '<div class="drawer-sep"></div>' +
                    '<section class="rail-section">' +
                        '<a class="rail-section-head" href="' + OR.libraryHref('subscriptions') + '">Subscriptions' + OR.icon('right', 14) + '</a>' +
                        '<div class="rail-sub-list" id="drawerSubList"></div>' +
                        '<button class="rail-more" id="drawerSubMore" type="button" aria-expanded="false">Show more</button>' +
                    '</section>' +
                    '<div class="drawer-sep"></div>' +
                    '<section class="rail-section">' +
                        '<a class="rail-section-head" href="' + OR.searchHref({}) + '">Explore' + OR.icon('right', 14) + '</a>' +
                        '<nav class="drawer-nav">' + navHTML(exploreItems(), active, 'rail-item', 21) + '</nav>' +
                    '</section>' +
                    '<div class="drawer-sep"></div>' +
                    '<nav class="drawer-nav">' +
                        '<a class="rail-item" href="' + OR.aboutHref() + '">' + OR.icon('info', 21) + '<span class="ri-label">About XPDevs Videos</span></a>' +
                        '<button class="rail-item" type="button" id="drawerSettings">' + OR.icon('settings', 21) + '<span class="ri-label">Settings</span></button>' +
                    '</nav>' +
                '</aside>' +
                '<div id="overlayRoot"></div>' +
                '<div id="sheetRoot"></div>' +
                '<div class="toast" id="toast" role="status" aria-live="polite"></div>';

            document.getElementById('settingsBtn').addEventListener('click', openSettings);
            document.getElementById('menuBtn').addEventListener('click', function () {
                if (window.matchMedia('(max-width: 1312px)').matches) openDrawer();
                else applyRail(!railIsFull());
            });
            document.getElementById('drawerClose').addEventListener('click', closeDrawer);
            document.getElementById('scrim').addEventListener('click', closeDrawer);
            document.getElementById('drawerSettings').addEventListener('click', function () {
                closeDrawer();
                openSettings();
            });
            const mobileSearch = document.getElementById('mobileSearchBtn');
            if (mobileSearch) mobileSearch.addEventListener('click', openMobileSearch);
            const back = document.getElementById('searchBack');
            if (back) back.addEventListener('click', function () {
                const input = document.getElementById('searchInput');
                if (input && input.value) {
                    input.value = '';
                    input.dispatchEvent(new Event('input'));
                    input.focus();
                    return;
                }
                closeMobileSearch();
            });

            const randomBtn = document.getElementById('randomBtn');
            if (randomBtn) randomBtn.addEventListener('click', function () { randomFilm(randomBtn); });

            /* subscriptions, listed like channels in the rail and drawer */
            const subs = OR.Store.subs();
            const subsOpen = { rail: false, drawer: false };

            function paintSubs(hostId, moreId, key) {
                const host = document.getElementById(hostId);
                const more = document.getElementById(moreId);
                if (!host) return;
                if (!subs.length) {
                    host.innerHTML = '<p class="rail-sub-empty">Subscribe to a creator and they appear here.</p>';
                    if (more) more.hidden = true;
                    return;
                }
                const expanded = subsOpen[key];
                host.innerHTML = subs.slice(0, expanded ? subs.length : 6).map(function (sub) {
                    return '<a class="rail-sub" href="' + OR.channelHref(sub.creator) + '">' +
                        OR.avatar(sub.creator, 'xs', sub.art) +
                        '<span class="rail-sub-label">' + OR.esc(sub.creator) + '</span>' +
                    '</a>';
                }).join('');
                if (more) {
                    more.hidden = subs.length <= 6;
                    more.textContent = expanded ? 'Show less' : 'Show more';
                    more.setAttribute('aria-expanded', String(expanded));
                }
            }

            paintSubs('railSubList', 'railSubMore', 'rail');
            paintSubs('drawerSubList', 'drawerSubMore', 'drawer');

            [['railSubMore', 'rail'], ['drawerSubMore', 'drawer']].forEach(function (pair) {
                const button = document.getElementById(pair[0]);
                if (!button) return;
                button.addEventListener('click', function () {
                    subsOpen[pair[1]] = !subsOpen[pair[1]];
                    paintSubs(pair[1] === 'rail' ? 'railSubList' : 'drawerSubList',
                        pair[1] === 'rail' ? 'railSubMore' : 'drawerSubMore', pair[1]);
                });
            });

            wireSearch();
            OR.applyTheme();
            return document.getElementById('view');
        }
    };

    /* ---------------------------------------------------------- random film */
    function randomFilm(button) {
        if (!button || button.disabled) return;
        button.disabled = true;
        const label = button.querySelector('span');
        const original = label ? label.textContent : '';
        if (label) label.textContent = 'Picking…';
        const page = 1 + Math.floor(Math.random() * 3);
        OR.IA.search({ q: 'mediatype:(movies) AND collection:(feature_films)', rows: 30, page: page, sort: 'downloads desc' })
            .then(function (result) {
                const docs = OR.Rec.clean(result.docs);
                if (!docs.length) throw new Error('No films');
                const pick = docs[Math.floor(Math.random() * docs.length)];
                location.href = OR.watchHref(pick.id);
            })
            .catch(function () {
                button.disabled = false;
                if (label) label.textContent = original;
                OR.toast('Could not pick a film just now — try again');
            });
    }

    /* ---------------------------------------------------------- search */
    function goSearch(text) {
        const query = String(text || '').trim();
        if (!query) return;
        const archiveId = OR.identifierFromUrl(query);
        if (archiveId) {
            OR.Store.addSearch(query);
            location.href = OR.watchHref(archiveId);
            return;
        }
        OR.Store.addSearch(query);
        location.href = OR.searchHref({ q: query });
    }

    /* Live suggestions: local history and categories appear at once, then
       matching Archive titles arrive a moment later. */
    const remoteSuggest = { cache: new Map(), seq: 0, timer: null };

    function remoteDocs(text) {
        const key = text.toLowerCase();
        if (remoteSuggest.cache.has(key)) return Promise.resolve(remoteSuggest.cache.get(key));
        const clean = OR.escapeLucene(text);
        if (!clean) return Promise.resolve([]);
        /* Trailing wildcard: typing "pop" also finds Popeye, "chapl" finds Chaplin. */
        const prefix = clean.indexOf(' ') === -1 && clean.length >= 3 ? ' OR title:(' + clean + '*)' : '';
        const query = '(mediatype:movies OR mediatype:audio) AND (title:(' + clean + ')' + prefix + ' OR creator:(' + clean + '))';
        return OR.IA.search({ q: query, rows: 20, sort: 'downloads desc' }).then(function (result) {
            const ranked = OR.Rank.ranked(OR.Rank.dedupe(result.docs), text);
            /* Mix films and music so one kind cannot fill every row. */
            const films = ranked.filter(function (doc) { return doc.mediatype !== 'audio'; });
            const music = ranked.filter(function (doc) { return doc.mediatype === 'audio'; });
            const docs = [];
            for (let i = 0; docs.length < 5 && (i < films.length || i < music.length); i += 1) {
                if (films[i]) docs.push(films[i]);
                if (docs.length < 5 && music[i]) docs.push(music[i]);
            }
            remoteSuggest.cache.set(key, docs);
            if (remoteSuggest.cache.size > 40) remoteSuggest.cache.delete(remoteSuggest.cache.keys().next().value);
            return docs;
        }).catch(function () { return []; });
    }

    function suggestionsFor(value, remote) {
        const text = String(value || '').trim();
        const lower = text.toLowerCase();
        const out = [];
        const archiveId = OR.identifierFromUrl(text);
        if (archiveId) {
            out.push({ kind: 'Archive item', label: archiveId, icon: 'film', run: function () { OR.Store.addSearch(text); location.href = OR.watchHref(archiveId); } });
        }
        /* Filter here, not when caching, so switching the adult filter updates suggestions at once. */
        OR.Safe.filter(remote || []).forEach(function (doc) {
            out.push({
                kind: doc.mediatype === 'audio' ? 'Music' : 'Film',
                label: doc.title,
                sub: [
                    doc.creator && doc.creator !== 'Internet Archive' ? OR.summarize(doc.creator, 34) : '',
                    doc.year || '',
                    doc.downloads ? OR.fmtCount(doc.downloads) + ' views' : ''
                ].filter(Boolean).join(' · '),
                icon: doc.mediatype === 'audio' ? 'music' : 'film',
                run: function () { OR.Store.addSearch(text); location.href = OR.watchHref(doc.id); }
            });
        });
        OR.Store.searches().filter(function (term) {
            return !lower || term.toLowerCase().indexOf(lower) > -1;
        }).slice(0, 3).forEach(function (term) {
            out.push({ kind: 'Recent', label: term, icon: 'history', run: function () { goSearch(term); } });
        });
        OR.CHIPS.filter(function (chip) {
            return chip.key !== 'all' && (!lower || chip.label.toLowerCase().indexOf(lower) > -1);
        }).slice(0, 2).forEach(function (chip) {
            out.push({ kind: 'Browse', label: chip.label, icon: 'film', run: function () { location.href = OR.searchHref({ chip: chip.key }); } });
        });
        if (text) {
            out.push({ kind: 'Search', label: 'Search for “' + text + '”', icon: 'search', run: function () { goSearch(text); } });
        }
        const seen = new Set();
        return out.filter(function (item) {
            const key = item.kind + '|' + item.label;
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
        }).slice(0, 9);
    }

    function wireSearch() {
        const form = document.getElementById('topbarSearch');
        const input = document.getElementById('searchInput');
        const clear = document.getElementById('searchClear');
        const panel = document.getElementById('suggest');
        if (!form || !input || !panel) return;

        let items = [];
        let index = -1;
        let typing = false;

        function cancelRemote() {
            remoteSuggest.seq += 1;
            clearTimeout(remoteSuggest.timer);
            remoteSuggest.timer = null;
        }

        function hide() {
            cancelRemote();
            typing = false;
            panel.classList.remove('show');
            panel.innerHTML = '';
            index = -1;
        }

        function paint() {
            if (!items.length && !typing) { hide(); return; }
            panel.innerHTML = items.map(function (item, i) {
                return '<button type="button" class="suggest-item' + (i === index ? ' highlighted' : '') + '" role="option" aria-selected="' + (i === index) + '" data-i="' + i + '">' +
                    '<span class="s-ico">' + OR.icon(item.icon, 17) + '</span>' +
                    '<span class="s-text"><span class="s-label">' + OR.esc(item.label) + '</span>' +
                        (item.sub ? '<span class="s-sub">' + OR.esc(item.sub) + '</span>' : '') +
                    '</span>' +
                    '<span class="s-kind">' + OR.esc(item.kind) + '</span>' +
                '</button>';
            }).join('') + (typing ? '<div class="suggest-note"><span class="spinner spinner-xs"></span>Searching archive.org…</div>' : '');
            panel.classList.add('show');
        }

        function refresh() {
            const text = input.value.trim();
            cancelRemote();
            index = -1;
            const cached = remoteSuggest.cache.get(text.toLowerCase()) || [];
            items = suggestionsFor(text, cached);
            typing = text.length >= 2 && !OR.identifierFromUrl(text) && !remoteSuggest.cache.has(text.toLowerCase());
            paint();
            if (!typing) return;
            const seq = remoteSuggest.seq;
            remoteSuggest.timer = setTimeout(function () {
                remoteDocs(text).then(function (docs) {
                    if (seq !== remoteSuggest.seq) return;
                    typing = false;
                    if (document.activeElement !== input) return;
                    items = suggestionsFor(input.value, docs);
                    index = -1;
                    paint();
                });
            }, 180);
        }

        function echo() {
            if (clear) clear.classList.toggle('visible', input.value.length > 0);
        }

        form.addEventListener('submit', function (event) {
            event.preventDefault();
            const query = input.value.trim();
            if (!query) { input.focus(); return; }
            hide();
            goSearch(query);
        });
        input.addEventListener('input', function () {
            echo();
            refresh();
        });
        input.addEventListener('focus', function () {
            refresh();
        });
        if (clear) clear.addEventListener('click', function () {
            input.value = '';
            echo();
            refresh();
            input.focus();
        });
        echo();

        panel.addEventListener('click', function (event) {
            const button = event.target.closest('[data-i]');
            if (!button) return;
            const item = items[Number(button.getAttribute('data-i'))];
            if (item) { hide(); item.run(); }
        });

        input.addEventListener('keydown', function (event) {
            if (!panel.classList.contains('show') || !items.length) {
                if (event.key === 'Escape') closeMobileSearch();
                return;
            }
            if (event.key === 'ArrowDown') {
                event.preventDefault();
                index = (index + 1) % items.length;
                paint();
            } else if (event.key === 'ArrowUp') {
                event.preventDefault();
                index = index <= 0 ? items.length - 1 : index - 1;
                paint();
            } else if (event.key === 'Enter' && index > -1) {
                event.preventDefault();
                const item = items[index];
                hide();
                item.run();
            } else if (event.key === 'Escape') {
                hide();
                const header = document.getElementById('masthead');
                if (header && header.classList.contains('searching')) closeMobileSearch();
            }
        });

        document.addEventListener('click', function (event) {
            if (!form.contains(event.target)) hide();
        });

        const q = new URLSearchParams(location.search).get('q');
        if (q && document.body.getAttribute('data-page') === 'search') input.value = q;
    }

    /* ---------------------------------------------------------- settings */
    function settingsHTML(prefs) {
        const hidden = OR.Store.dismissed().length;
        return '<div class="modal" role="dialog" aria-modal="true" aria-labelledby="settingsTitle">' +
            '<div class="modal-head">' +
                '<h2 id="settingsTitle">Settings</h2>' +
                '<button class="icon-btn" type="button" data-close aria-label="Close">' + OR.icon('x', 18) + '</button>' +
            '</div>' +
            '<div class="modal-body">' +
                '<div class="modal-row">' +
                    '<div><div class="mr-label">Appearance</div><p class="mr-hint">System follows your device.</p></div>' +
                    '<div class="seg" id="themeSeg" role="group" aria-label="Appearance">' +
                        '<button type="button" data-theme="system">System</button>' +
                        '<button type="button" data-theme="light">Light</button>' +
                        '<button type="button" data-theme="dark">Dark</button>' +
                    '</div>' +
                '</div>' +
                '<div class="modal-sep"></div>' +
                '<div class="modal-row">' +
                    '<div><div class="mr-label">Autoplay next</div><p class="mr-hint">Start the next related film when one ends.</p></div>' +
                    '<label class="switch"><input type="checkbox" data-pref="autoplay" aria-label="Autoplay next"><span></span></label>' +
                '</div>' +
                '<div class="modal-row">' +
                    '<div><div class="mr-label">Resume where you left off</div><p class="mr-hint">Continue from your saved position.</p></div>' +
                    '<label class="switch"><input type="checkbox" data-pref="resume" aria-label="Resume playback"><span></span></label>' +
                '</div>' +
                '<div class="modal-row">' +
                    '<div><div class="mr-label">Expanded sidebar</div><p class="mr-hint">Show labels in the left rail on wide screens.</p></div>' +
                    '<label class="switch"><input type="checkbox" id="railPref" aria-label="Expanded sidebar"><span></span></label>' +
                '</div>' +
                '<div class="modal-row">' +
                    '<div><div class="mr-label">High-quality thumbnails</div><p class="mr-hint">Upgrade Archive posters to sharper stills and film frames. Off automatically on data saver.</p></div>' +
                    '<label class="switch"><input type="checkbox" id="hqPref" aria-label="High-quality thumbnails"><span></span></label>' +
                '</div>' +
                '<div class="modal-row">' +
                    '<div><div class="mr-label">Adult content filter</div><p class="mr-hint">Hide films that look like sex, nudity or porn from feeds, search, shelves, suggestions and related videos. Checked in this browser against a local word list.</p></div>' +
                    '<label class="switch"><input type="checkbox" id="adultPref" aria-label="Adult content filter"><span></span></label>' +
                '</div>' +
                '<div class="modal-sep"></div>' +
                '<div class="modal-row">' +
                    '<div><div class="mr-label">Recommendations</div><p class="mr-hint" id="recsHint">' +
                        (hidden ? hidden + (hidden === 1 ? ' film' : ' films') + ' hidden from your feed. ' : 'No films hidden. ') +
                        'The “don’t recommend” filter is local, transparent and never leaves this browser.</p></div>' +
                    '<button class="btn btn-sm" type="button" data-reset-recs' + (hidden ? '' : ' disabled') + '>Reset</button>' +
                '</div>' +
                '<div class="modal-sep"></div>' +
                '<div class="modal-row">' +
                    '<div><div class="mr-label">Your data</div><p class="mr-hint">History, likes, playlists and subscriptions live in this browser only.</p></div>' +
                '</div>' +
                '<div class="modal-row">' +
                    '<button class="btn btn-sm" type="button" data-export>Export library</button>' +
                    '<button class="btn btn-sm btn-danger" type="button" data-clear>Clear everything</button>' +
                '</div>' +
                '<div class="modal-sep"></div>' +
                '<div class="modal-row">' +
                    '<a class="btn btn-sm" href="' + OR.aboutHref() + '">About XPDevs Videos</a>' +
                    '<span class="modal-note" style="text-align:right">An XPDevs product.<br>Films from archive.org.</span>' +
                '</div>' +
            '</div>' +
        '</div>';
    }

    function openSettings() {
        const prefs = OR.Store.prefs();
        const layer = OR.openOverlay(settingsHTML(prefs));

        const seg = layer.wrap.querySelector('#themeSeg');
        Array.prototype.forEach.call(seg.querySelectorAll('[data-theme]'), function (button) {
            const theme = button.getAttribute('data-theme');
            button.classList.toggle('active', prefs.theme === theme);
            button.setAttribute('aria-pressed', String(prefs.theme === theme));
            button.addEventListener('click', function () {
                OR.Store.pref('theme', theme);
                OR.applyTheme();
                Array.prototype.forEach.call(seg.querySelectorAll('[data-theme]'), function (other) {
                    const on = other === button;
                    other.classList.toggle('active', on);
                    other.setAttribute('aria-pressed', String(on));
                });
            });
        });

        ['autoplay', 'resume'].forEach(function (name) {
            const field = layer.wrap.querySelector('[data-pref="' + name + '"]');
            field.checked = !!prefs[name];
            field.addEventListener('change', function () {
                OR.Store.pref(name, field.checked);
                OR.toast(name === 'autoplay'
                    ? (field.checked ? 'Autoplay is on' : 'Autoplay is off')
                    : (field.checked ? 'Playback will resume' : 'Playback will start from the beginning'));
            });
        });

        const railPref = layer.wrap.querySelector('#railPref');
        railPref.checked = railIsFull();
        railPref.addEventListener('change', function () { applyRail(railPref.checked); });

        const hqPref = layer.wrap.querySelector('#hqPref');
        hqPref.checked = prefs.hqThumbs !== false;
        hqPref.addEventListener('change', function () {
            OR.Store.pref('hqThumbs', hqPref.checked);
            OR.toast(hqPref.checked ? 'High-quality thumbnails are on' : 'High-quality thumbnails are off');
        });

        /* The adult filter changes what is already on screen, so save the choice
           and reload. That drops hidden films at once and brings them back when
           the filter is switched off. */
        const adultPref = layer.wrap.querySelector('#adultPref');
        adultPref.checked = prefs.adultFilter !== false;
        adultPref.addEventListener('change', function () {
            OR.Store.pref('adultFilter', adultPref.checked);
            location.reload();
        });

        const resetRecs = layer.wrap.querySelector('[data-reset-recs]');
        resetRecs.addEventListener('click', function () {
            if (!OR.Store.dismissed().length) return;
            OR.Store.set('dismissed', []);
            resetRecs.disabled = true;
            const hint = layer.wrap.querySelector('#recsHint');
            if (hint) hint.textContent = 'No films hidden. The “don’t recommend” filter is local, transparent and never leaves this browser.';
            OR.toast('Recommendations reset');
        });

        layer.wrap.querySelector('[data-export]').addEventListener('click', function () {
            try {
                const blob = new Blob([JSON.stringify(OR.Store.exportAll(), null, 2)], { type: 'application/json' });
                const url = URL.createObjectURL(blob);
                const anchor = document.createElement('a');
                anchor.href = url;
                anchor.download = 'xpdevs-videos-library.json';
                document.body.appendChild(anchor);
                anchor.click();
                anchor.remove();
                setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
                OR.toast('Library exported');
            } catch (error) {
                OR.toast('Could not export in this browser');
            }
        });

        layer.wrap.querySelector('[data-clear]').addEventListener('click', function () {
            OR.confirmSheet({
                title: 'Clear everything?',
                message: 'Your history, likes, playlists, subscriptions and recommendation choices will be removed from this browser. This cannot be undone.',
                confirmLabel: 'Clear all data',
                onConfirm: function () {
                    OR.Store.clearAll();
                    OR.applyTheme();
                    location.href = OR.homeHref();
                }
            });
        });
    }

    /* ---------------------------------------------------------- boot */
    OR.fatal = function (error) {
        const message = error && error.message ? error.message : 'Something went wrong while loading this page.';
        const view = document.getElementById('view');
        if (view) {
            view.innerHTML = OR.errorHTML(message);
            OR.bindRetry(view, function () { location.reload(); });
        } else {
            const app = document.getElementById('app');
            if (app) app.innerHTML = '<div style="max-width:640px;margin:40px auto;padding:0 16px">' + OR.errorHTML(message) + '</div>';
        }
    };

    function boot() {
        OR.applyTheme();
        const page = (document.body && document.body.getAttribute('data-page')) || 'home';
        const start = OR.pages[page];
        if (typeof start !== 'function') {
            OR.fatal(new Error('This page is not wired up.'));
            return;
        }
        Promise.resolve().then(start).catch(OR.fatal);
    }

    if (document.readyState === 'complete') setTimeout(boot, 0);
    else document.addEventListener('DOMContentLoaded', boot, { once: true });

})(window.OR);
