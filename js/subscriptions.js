/* =====================================================================
   XPDevs Videos — subscriptions
   A real feed for the creators you follow. Subscriptions are a local
   list in this browser, not an account. The feed asks the Archive for
   the most watched and recently popular films from those creators and
   keeps loading as you scroll.
   ===================================================================== */
'use strict';

(function (OR) {

    const PAGE = 24;
    const MAX_BATCHES = 8;

    function channelsHTML(subs) {
        return '<section class="subs-strip" aria-label="Creators you follow">' +
            '<div class="subs-strip-head">' +
                '<h2>Creators you follow</h2>' +
                '<a class="shelf-all" href="' + OR.libraryHref('subscriptions') + '">Manage</a>' +
            '</div>' +
            '<div class="subs-channels">' + subs.map(function (sub) {
                return '<a class="subs-channel" href="' + OR.channelHref(sub.creator) + '">' +
                    OR.avatar(sub.creator, 'md', sub.art) +
                    '<span class="subs-channel-name">' + OR.esc(sub.creator) + '</span>' +
                '</a>';
            }).join('') + '</div>' +
        '</section>';
    }

    OR.pages.subscriptions = function () {
        document.title = 'Subscriptions — XPDevs Videos';
        const view = OR.Shell.mount('subs');
        const subs = OR.Store.subs();

        if (!subs.length) {
            view.innerHTML =
                '<section class="page-hero">' +
                    '<span class="eyebrow">' + OR.icon('users', 14) + ' Your subscriptions</span>' +
                    '<h1 class="display-title">Follow the creators you like</h1>' +
                    '<p class="display-sub">Subscribe on any film or channel and their films collect here. Subscriptions live in this browser only: no account, no email, no sharing.</p>' +
                '</section>' +
                OR.emptyState({
                    icon: 'users',
                    title: 'No subscriptions yet',
                    text: 'Open a film, press Subscribe beside its creator, and their films will appear here.',
                    actionLabel: 'Find films to watch',
                    actionHref: OR.searchHref({ chip: 'films' })
                }) +
                OR.footerHTML();
            return;
        }

        const and = subs.slice(0, 12);
        const clause = '(' + and.map(function (sub) {
            return 'creator:("' + OR.escapeLucene(sub.creator) + '")';
        }).join(' OR ') + ')';
        const query = '(mediatype:movies OR mediatype:audio) AND ' + clause;

        const loader = OR.Feed.createLoader([
            { q: query, sort: 'week desc', label: 'Popular this week from your creators' },
            { q: query, sort: 'downloads desc', label: 'Most watched from your creators' }
        ], { rows: 36, minDownloads: 0 });

        view.innerHTML =
            '<section class="page-hero">' +
                '<span class="eyebrow">' + OR.icon('users', 14) + ' Your subscriptions</span>' +
                '<h1 class="display-title">From creators you follow</h1>' +
                '<p class="display-sub">The most watched and recently popular titles from the ' + subs.length + (subs.length === 1 ? ' creator' : ' creators') + ' you follow.' +
                    (subs.length > 12 ? ' The feed queries your 12 most recent subscriptions; manage the rest in your library.' : '') +
                    ' This list is local to your browser.</p>' +
            '</section>' +
            channelsHTML(subs) +
            '<div class="section-head"><h2>From your subscriptions</h2></div>' +
            '<div id="subsFeed">' +
                '<div class="video-grid feed-grid" id="subsGrid" aria-busy="true">' + OR.skeletonsGrid(12) + '</div>' +
                '<div class="feed-more" id="subsMore" role="status" aria-live="polite" hidden><span class="spinner spinner-sm" aria-hidden="true"></span><span class="feed-more-text">Loading more…</span></div>' +
                '<div class="feed-end" id="subsEnd" hidden></div>' +
            '</div>' +
            OR.footerHTML();

        const feed = view.querySelector('#subsFeed');
        const more = view.querySelector('#subsMore');
        const moreText = more.querySelector('.feed-more-text');
        const end = view.querySelector('#subsEnd');
        let batch = 0;
        let loading = false;
        let finished = false;
        let failed = false;
        let watcher = null;

        function finish() {
            finished = true;
            if (watcher) { watcher.disconnect(); watcher = null; }
            more.hidden = true;
            end.hidden = false;
            end.innerHTML = '<span class="feed-end-mark">' + OR.icon('check', 18) + '</span>' +
                '<div><strong>That is everything from your creators right now.</strong> ' +
                'Check <a href="' + OR.trendingHref() + '">Trending</a> or <a href="' + OR.searchHref({}) + '">browse the Archive</a> in the meantime.</div>';
        }

        function watch() {
            if (watcher) { watcher.disconnect(); watcher = null; }
            if (!batch || finished || !('IntersectionObserver' in window)) return;
            watcher = new IntersectionObserver(function (records) {
                records.forEach(function (record) {
                    if (record.isIntersecting && !loading && !finished && !failed && batch > 0) load(false);
                });
            }, { rootMargin: '700px 0px' });
            watcher.observe(more);
        }

        async function load(initial) {
            if (loading || finished) return;
            loading = true;
            failed = false;
            if (!initial) {
                more.hidden = false;
                more.classList.remove('error');
                more.classList.add('loading');
                moreText.textContent = 'Loading more…';
            }
            try {
                const docs = await loader.next(PAGE);
                if (docs.length) {
                    const markup = docs.map(function (doc) { return OR.videoCard(doc); }).join('');
                    if (initial) {
                        const first = view.querySelector('#subsGrid');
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
                        const first = view.querySelector('#subsGrid');
                        first.removeAttribute('aria-busy');
                        first.innerHTML = OR.emptyState({
                            icon: 'users',
                            title: 'No films came back',
                            text: 'The Archive has no moving-image items credited to these creators right now. Search this creator from their channel page instead.',
                            actionLabel: 'Browse feature films',
                            actionHref: OR.searchHref({ chip: 'films' })
                        });
                        more.hidden = true;
                        return;
                    }
                    finish();
                    return;
                }
                if (batch >= MAX_BATCHES || loader.done()) { finish(); return; }
            } catch (error) {
                if (initial) {
                    const first = view.querySelector('#subsGrid');
                    first.removeAttribute('aria-busy');
                    first.innerHTML = OR.emptyState({
                        title: 'Could not reach the Archive',
                        text: error && error.message ? error.message : 'Check your connection and try again.',
                        actionLabel: 'Try again',
                        actionHref: OR.subsHref()
                    });
                } else {
                    failed = true;
                    more.hidden = false;
                    more.classList.remove('loading');
                    more.classList.add('error');
                    moreText.innerHTML = 'Could not load more films. <button class="link-btn" type="button" data-subs-retry>Try again</button>';
                    const retry = more.querySelector('[data-subs-retry]');
                    if (retry) retry.addEventListener('click', function () { failed = false; load(false); });
                }
            } finally {
                loading = false;
                if (!finished && batch > 0) {
                    more.hidden = false;
                    more.classList.remove('loading');
                    if (!failed) moreText.textContent = 'More films load as you scroll';
                    watch();
                }
            }
        }

        load(true);
    };

})(window.OR);
