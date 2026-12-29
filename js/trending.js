/* =====================================================================
   XPDevs Videos — trending
   What the Archive is watching today. The Archive exposes a seven-day
   download count for every item, so "This week" is a live popularity
   ranking rather than an editorial list. All time and Top rated sit
   beside it, and every view can be narrowed by collection.
   ===================================================================== */
'use strict';

(function (OR) {

    const TABS = {
        week: { label: 'This week', sort: 'week desc', note: 'Ranked by downloads in the last seven days on archive.org.', min: 300 },
        all: { label: 'All time', sort: 'downloads desc', note: 'Ranked by all-time downloads on archive.org.', min: 200 },
        top: { label: 'Top rated', sort: 'avg_rating desc', note: 'Rated 4.5 stars or more by at least ten Archive reviewers, weighted by how many people reviewed.', min: 30 }
    };

    const PAGE = 24;

    function chipQuery(chip) {
        return chip === 'all' ? OR.POPULAR_Q : OR.chip(chip).q;
    }

    function queryFor(state) {
        const base = chipQuery(state.chip);
        return state.tab === 'top'
            ? base + ' AND avg_rating:[4.5 TO 5] AND num_reviews:[10 TO *]'
            : base;
    }

    function hrefFor(state) {
        return OR.trendingHref({
            tab: state.tab === 'week' ? '' : state.tab,
            chip: state.chip === 'all' ? '' : state.chip
        });
    }

    function paintRanks(grid, start) {
        const cards = grid.querySelectorAll('.card');
        for (let i = start; i < cards.length; i += 1) {
            const thumb = cards[i].querySelector('.thumb');
            if (!thumb) continue;
            const badge = document.createElement('span');
            badge.className = 'rank-badge';
            badge.textContent = String(i + 1);
            thumb.appendChild(badge);
        }
    }

    OR.pages.trending = function () {
        const params = new URLSearchParams(location.search);
        const tabParam = params.get('tab');
        const state = {
            tab: TABS[tabParam] ? tabParam : 'week',
            chip: OR.CHIPS.some(function (chip) { return chip.key === params.get('chip'); }) ? params.get('chip') : 'all'
        };
        const tab = TABS[state.tab];

        document.title = 'Trending — XPDevs Videos';
        const view = OR.Shell.mount('trending');

        view.innerHTML =
            '<div class="chipbar">' +
                OR.chipsHTML(state.chip, function (key) {
                    return hrefFor(Object.assign({}, state, { chip: key }));
                }) +
            '</div>' +
            '<section class="page-hero">' +
                '<span class="eyebrow">' + OR.icon('trending', 14) + ' What the Archive is watching</span>' +
                '<h1 class="display-title">Trending on archive.org</h1>' +
                '<p class="display-sub">' + OR.esc(tab.note) + ' Films, cartoons and series from the Archive’s public film collections. Nothing here is paid for or promoted.</p>' +
            '</section>' +
            '<div class="trend-bar">' +
                '<div class="pill-tabs" role="tablist" aria-label="Time range">' +
                    Object.keys(TABS).map(function (key) {
                        const active = key === state.tab;
                        return '<a class="pill-tab' + (active ? ' active' : '') + '" role="tab" aria-selected="' + active + '" href="' + hrefFor(Object.assign({}, state, { tab: key })) + '">' + OR.esc(TABS[key].label) + '</a>';
                    }).join('') +
                '</div>' +
                '<span class="trend-note" id="trendStats" aria-live="polite">Counting the most watched titles…</span>' +
            '</div>' +
            '<div class="video-grid trend-grid" id="trendGrid" aria-busy="true">' + OR.skeletonsGrid(12) + '</div>' +
            '<div class="empty" id="trendEmpty" hidden></div>' +
            '<div class="load-more-wrap" id="trendMoreWrap" hidden><button class="load-more" id="trendMore" type="button">Show more</button></div>' +
            OR.footerHTML();

        const grid = view.querySelector('#trendGrid');
        const stats = view.querySelector('#trendStats');
        const empty = view.querySelector('#trendEmpty');
        const moreWrap = view.querySelector('#trendMoreWrap');
        const moreBtn = view.querySelector('#trendMore');
        const seen = new Set();
        let page = 0;
        let total = 0;
        let done = false;
        let busy = false;

        async function load() {
            if (busy || done) return;
            busy = true;
            moreBtn.disabled = true;
            moreBtn.textContent = page === 0 ? 'Loading…' : 'Loading more…';
            try {
                page += 1;
                const result = await OR.IA.search({ q: queryFor(state), rows: 36, page: page, sort: tab.sort });
                total = result.total;
                let found = OR.Rec.clean(result.docs, { seen: seen, minDownloads: tab.min });
                if (state.tab === 'top') found = OR.Rank.byQuality(found);
                /* Mark the whole page as seen, including ranks past the cut. */
                found.forEach(function (doc) { seen.add(doc.id); });
                const docs = found.slice(0, PAGE);
                if (page === 1) {
                    grid.innerHTML = '';
                    grid.removeAttribute('aria-busy');
                }
                if (docs.length) {
                    const start = grid.querySelectorAll('.card').length;
                    grid.insertAdjacentHTML('beforeend', docs.map(function (doc) { return OR.videoCard(doc); }).join(''));
                    paintRanks(grid, start);
                }
                stats.innerHTML = '<strong>' + (grid.querySelectorAll('.card').length) + '</strong> ranked titles · ' + (result.ms / 1000).toFixed(2) + ' seconds';
                done = docs.length === 0 || page * 36 >= total || page >= 8;
                moreWrap.hidden = done;
                empty.hidden = grid.querySelectorAll('.card').length > 0;
                if (!empty.hidden) {
                    empty.innerHTML = OR.emptyState({
                        icon: 'trending',
                        title: 'Nothing is trending in this view yet',
                        text: 'Try another time range or collection.',
                        actionLabel: 'All collections',
                        actionHref: OR.trendingHref({ tab: state.tab === 'week' ? '' : state.tab })
                    });
                }
            } catch (error) {
                if (page === 1) {
                    grid.removeAttribute('aria-busy');
                    grid.innerHTML = OR.emptyState({
                        title: 'Could not reach the Archive',
                        text: error && error.message ? error.message : 'Check your connection and try again.',
                        actionLabel: 'Try again',
                        actionHref: hrefFor(state)
                    });
                    stats.textContent = '';
                    moreWrap.hidden = true;
                } else {
                    page -= 1;
                    OR.toast('Could not load more from the Archive');
                }
            } finally {
                busy = false;
                moreBtn.disabled = false;
                moreBtn.textContent = 'Show more';
            }
        }

        moreBtn.addEventListener('click', function () {
            load();
            moreBtn.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        });

        load();
    };

})(window.OR);
