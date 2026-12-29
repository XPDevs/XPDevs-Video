/* =====================================================================
   XPDevs Videos — home
   First visit: the most popular Archive films today, ranked by weekly
   downloads on archive.org. After that: a feed tuned to history, likes,
   subscriptions and searches, built in the browser only.
   The main feed keeps loading as you scroll (spinner at the end), and a
   curated topic shelf slides in between batches.
   ===================================================================== */
'use strict';

(function (OR) {

    const PAGE_SIZE = 24;
    const MAX_BATCHES = 12;
    const SKELETON_COUNT = 12;

    function continueWatching() {
        const history = OR.Rec.clean(
            OR.Store.history().filter(function (entry) { return entry.id; }).slice(0, 12),
            { exactOnly: true }
        );
        if (!history.length) return '';
        return '<section class="shelf" data-shelf="continue">' +
            '<div class="shelf-head"><h2>Continue watching</h2><div class="shelf-nav">' +
                '<a class="shelf-all" href="' + OR.libraryHref('history') + '">History</a>' +
                '<button type="button" data-dir="-1" aria-label="Scroll left">' + OR.icon('left', 17) + '</button>' +
                '<button type="button" data-dir="1" aria-label="Scroll right">' + OR.icon('right', 17) + '</button>' +
            '</div></div>' +
            '<div class="shelf-row">' + history.map(function (entry) {
                return OR.videoCard(entry, { progress: OR.progressOf(entry), meta: entry.pos ? OR.fmtDur(entry.pos) + ' watched' : '' });
            }).join('') + '</div>' +
        '</section>';
    }

    function heroHTML(profile) {
        let eyebrow;
        let title;
        let sub;
        let tags = '';

        if (profile.firstTime) {
            eyebrow = OR.icon('trending', 14) + ' First visit · archive.org this week';
            title = 'Popular today';
            sub = 'The films and shows people are watching most on archive.org this week. Watch one and this page tunes itself to you. No account, no adverts, no tracking.';
        } else {
            eyebrow = OR.icon('sparkles', 14) + ' Tuned to you · in this browser only';
            title = profile.lastWatched
                ? 'More like “' + OR.summarize(profile.lastWatched.title, 40) + '”'
                : 'Picked for you';
            const bits = [];
            if (profile.subjects.length) bits.push(profile.subjects.slice(0, 3).join(', '));
            if (profile.subs.length) bits.push(profile.subs.length + (profile.subs.length === 1 ? ' subscription' : ' subscriptions'));
            if (profile.keywords.length) bits.push('searches for “' + profile.keywords[0] + '”');
            sub = 'Built from your history' + (bits.length ? ': ' + bits.join(' · ') + '.' : '.') + ' Popular Archive films fill in the gaps. The more you watch, the sharper it gets.';

            const chips = [];
            profile.subjects.slice(0, 4).forEach(function (subject) {
                chips.push('<a class="feed-tag" href="' + OR.searchHref({ q: subject }) + '">' + OR.esc(subject) + '</a>');
            });
            profile.subs.slice(0, 3).forEach(function (subItem) {
                chips.push('<a class="feed-tag" href="' + OR.channelHref(subItem.creator) + '">' + OR.esc(subItem.creator) + '</a>');
            });
            if (chips.length) tags = '<div class="feed-tags" aria-label="Your interests">' + chips.join('') + '</div>';
        }

        return '<section class="feed-hero">' +
            '<div class="feed-hero-copy">' +
                '<span class="eyebrow">' + eyebrow + '</span>' +
                '<h1 class="feed-title">' + OR.esc(title) + '</h1>' +
                '<p class="feed-sub">' + OR.esc(sub) + '</p>' +
                tags +
            '</div>' +
            '<form class="archive-open compact" id="archiveOpen" novalidate>' +
                '<div class="ao-copy"><strong>Open an Archive link</strong><span>details, embed, download, metadata or file URL</span></div>' +
                '<div class="ao-field">' +
                    '<input id="archiveUrl" type="text" inputmode="url" autocomplete="off" spellcheck="false" aria-label="Internet Archive item URL" placeholder="https://archive.org/details/…">' +
                    '<button class="btn btn-accent" type="submit">Open</button>' +
                '</div>' +
            '</form>' +
        '</section>';
    }

    OR.pages.home = function () {
        document.title = 'XPDevs Videos — the Internet Archive, on play';
        const view = OR.Shell.mount('home');

        const profile = OR.Feed.taste();
        const plan = OR.Feed.plan(profile);
        /* Shared with the shelves so a shelf adds films the feed has not shown. */
        const seenIds = new Set();
        const loader = OR.Feed.createLoader(plan, {
            seen: seenIds,
            skipWatched: !profile.firstTime,
            minDownloads: profile.firstTime ? 350 : 200,
            rows: 36
        });

        view.innerHTML =
            '<div class="chipbar">' + OR.chipsHTML('all') + '</div>' +
            heroHTML(profile) +
            '<div id="topShelves"></div>' +
            '<div id="feed">' +
                '<div class="video-grid feed-grid" id="feedGrid" aria-busy="true">' + OR.skeletonsGrid(SKELETON_COUNT) + '</div>' +
                '<div class="feed-more" id="feedMore" role="status" aria-live="polite" hidden><span class="spinner spinner-sm" aria-hidden="true"></span><span class="feed-more-text">Loading more for you…</span></div>' +
                '<div class="feed-end" id="feedEnd" hidden></div>' +
            '</div>' +
            OR.footerHTML();

        /* Open an Archive link */
        const openForm = view.querySelector('#archiveOpen');
        if (openForm) {
            const field = view.querySelector('#archiveUrl');
            openForm.addEventListener('submit', function (event) {
                event.preventDefault();
                const value = field.value.trim();
                if (!value) { field.focus(); return; }
                const archiveId = OR.identifierFromUrl(value);
                if (!archiveId) {
                    field.setAttribute('aria-invalid', 'true');
                    field.focus();
                    OR.toast('That does not look like an Archive item link');
                    return;
                }
                OR.Store.addSearch(value);
                location.href = OR.watchHref(archiveId);
            });
            field.addEventListener('input', function () { field.removeAttribute('aria-invalid'); });
        }

        /* Personal rails above the feed */
        const topHost = view.querySelector('#topShelves');
        const subs = OR.Store.subs().slice(0, 8);
        let topMarkup = continueWatching();
        if (subs.length) {
            topMarkup += OR.shelfHTML({ title: 'From your subscriptions', key: 'subs', href: OR.subsHref(), blurb: 'Films from the creators you follow.' });
        }
        topHost.innerHTML = topMarkup;
        Array.prototype.forEach.call(topHost.querySelectorAll('.shelf'), OR.wireShelf);
        if (subs.length) {
            const query = 'mediatype:(movies) AND (' + subs.map(function (item) {
                return 'creator:("' + OR.escapeLucene(item.creator) + '")';
            }).join(' OR ') + ')';
            OR.fillShelf(topHost.querySelector('[data-shelf="subs"]'), query, 'downloads desc', { minDownloads: 0, rows: 10 });
        }

        /* Main feed */
        const feed = view.querySelector('#feed');
        const more = view.querySelector('#feedMore');
        const moreText = more.querySelector('.feed-more-text');
        const end = view.querySelector('#feedEnd');
        const shelfQueue = OR.SHELVES.slice();
        let batch = 0;
        let loading = false;
        let finished = false;
        let failed = false;
        let watcher = null;

        function insertShelf() {
            if (!shelfQueue.length) return;
            const shelf = shelfQueue.shift();
            const wrap = document.createElement('div');
            wrap.innerHTML = OR.shelfHTML({ title: shelf.title, key: 'feed-' + shelf.key, href: OR.shelfHref(shelf), blurb: shelf.blurb });
            const section = wrap.firstElementChild;
            feed.insertBefore(section, more);
            OR.wireShelf(section);
            OR.fillShelf(section, shelf.q, shelf.sort, { minDownloads: shelf.sort === 'week desc' ? 400 : 100, skip: seenIds });
        }

        function finishFeed() {
            finished = true;
            if (watcher) { watcher.disconnect(); watcher = null; }
            more.hidden = true;
            end.hidden = false;
            end.innerHTML = '<span class="feed-end-mark">' + OR.icon('check', 18) + '</span>' +
                '<div><strong>You have reached the end of this feed.</strong> ' +
                'New films arrive on the Archive every day. <a href="' + OR.trendingHref() + '">See what is trending today</a> or ' +
                '<a href="' + OR.searchHref({}) + '">browse every collection</a>.</div>';
        }

        function watchMore() {
            if (watcher) { watcher.disconnect(); watcher = null; }
            if (!batch || finished || !('IntersectionObserver' in window)) return;
            watcher = new IntersectionObserver(function (records) {
                records.forEach(function (record) {
                    if (record.isIntersecting && !loading && !finished && !failed && batch > 0) loadBatch(false);
                });
            }, { rootMargin: '700px 0px' });
            watcher.observe(more);
        }

        function errorState(error) {
            return OR.emptyState({
                title: 'Could not reach the Archive',
                text: error && error.message ? error.message : 'Check your connection and try again.',
                actionLabel: 'Try again',
                actionHref: OR.homeHref()
            });
        }

        async function loadBatch(initial) {
            if (loading || finished) return;
            loading = true;
            failed = false;
            if (!initial) {
                more.hidden = false;
                more.classList.remove('error');
                more.classList.add('loading');
                moreText.textContent = 'Loading more for you…';
            }
            try {
                const started = performance.now();
                const docs = await loader.next(PAGE_SIZE);
                if (!initial) {
                    const wait = 320 - (performance.now() - started);
                    if (wait > 0) await new Promise(function (resolve) { setTimeout(resolve, wait); });
                    if (batch > 0 && docs.length) insertShelf();
                }
                if (docs.length) {
                    const markup = docs.map(function (doc) { return OR.videoCard(doc); }).join('');
                    if (initial) {
                        const first = view.querySelector('#feedGrid');
                        first.removeAttribute('aria-busy');
                        first.innerHTML = markup;
                    } else {
                        const grid = document.createElement('div');
                        grid.className = 'video-grid feed-grid feed-batch';
                        grid.innerHTML = markup;
                        feed.insertBefore(grid, more);
                    }
                    batch += 1;
                }
                if (!docs.length) {
                    if (initial) {
                        const first = view.querySelector('#feedGrid');
                        first.removeAttribute('aria-busy');
                        first.innerHTML = OR.emptyState({
                            title: 'Nothing new just now',
                            text: 'The Archive did not return any more films for this feed. Try Trending or search for a title.',
                            actionLabel: 'Open Trending',
                            actionHref: OR.trendingHref()
                        });
                        more.hidden = true;
                    }
                    finishFeed();
                    return;
                }
                if (batch >= MAX_BATCHES || loader.done()) {
                    finishFeed();
                    return;
                }
            } catch (error) {
                if (initial) {
                    const first = view.querySelector('#feedGrid');
                    first.removeAttribute('aria-busy');
                    first.innerHTML = errorState(error);
                } else {
                    failed = true;
                    more.hidden = false;
                    more.classList.remove('loading');
                    more.classList.add('error');
                    moreText.innerHTML = 'Could not load more films. <button class="link-btn" type="button" data-more-retry>Try again</button>';
                    const retry = more.querySelector('[data-more-retry]');
                    if (retry) retry.addEventListener('click', function () { failed = false; loadBatch(false); });
                }
            } finally {
                loading = false;
                if (!finished && batch > 0) {
                    more.hidden = false;
                    more.classList.remove('loading');
                    if (!failed) moreText.textContent = 'More films load as you scroll';
                    watchMore();
                }
            }
        }

        loadBatch(true);
    };

})(window.OR);
