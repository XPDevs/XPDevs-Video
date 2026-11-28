/* =====================================================================
   XPDevs Videos — search and browse
   Chips, archive filters, a measured result count, in-library matches,
   pagination and the empty landing that lists collections.
   ===================================================================== */
'use strict';

(function (OR) {

    function paramsFor(state) {
        return {
            q: state.q,
            chip: state.chip === 'all' ? '' : state.chip,
            collection: state.collection,
            creator: state.creator,
            from: state.from,
            to: state.to,
            sort: state.sort === 'relevance' ? '' : state.sort
        };
    }

    function filterSummary(state) {
        const bits = [];
        if (state.chip !== 'all') bits.push(OR.chip(state.chip).label);
        if (state.collection) bits.push('collection: ' + state.collection);
        if (state.creator) bits.push('creator: ' + state.creator);
        if (state.from || state.to) bits.push((state.from || 'any') + '–' + (state.to || 'any'));
        if (state.sort !== 'relevance') bits.push(OR.SORTS[state.sort].label);
        return bits.join(' · ');
    }

    function libraryMatches(query) {
        if (!query || query.length < 2) return [];
        const lower = query.toLowerCase();
        const pool = OR.Rank.dedupe(OR.Store.history().concat(OR.Store.liked(), OR.Store.later()));
        return pool.filter(function (video) {
            return String(video.title || '').toLowerCase().indexOf(lower) > -1 ||
                String(video.creator || '').toLowerCase().indexOf(lower) > -1;
        }).slice(0, 4);
    }

    function openFilters(state) {
        const layer = OR.openSheet(
            '<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="filterTitle">' +
                '<div class="sheet-head"><h2 id="filterTitle">Filters</h2>' +
                    '<button class="icon-btn" type="button" data-close aria-label="Close">' + OR.icon('x', 18) + '</button></div>' +
                '<p class="sheet-sub">Narrow the search before it is sent to archive.org.</p>' +
                '<div class="sheet-group"><h3>Sort</h3><div class="pill-options" data-sort>' +
                    Object.keys(OR.SORTS).map(function (key) {
                        return '<button type="button" data-value="' + key + '"' + (state.sort === key ? ' class="on"' : '') + '>' + OR.esc(OR.SORTS[key].label) + '</button>';
                    }).join('') +
                '</div></div>' +
                '<div class="sheet-group"><h3>Collection</h3><div class="field">' +
                    '<input id="fCollection" placeholder="feature_films, silent_films, SciFi_Horror…" value="' + OR.esc(state.collection) + '">' +
                '</div></div>' +
                '<div class="sheet-group"><h3>Creator</h3><div class="field">' +
                    '<input id="fCreator" placeholder="Charlie Chaplin" value="' + OR.esc(state.creator) + '">' +
                '</div></div>' +
                '<div class="sheet-group"><h3>Years</h3><div class="field-grid">' +
                    '<div class="field"><label for="fFrom">From</label><input id="fFrom" inputmode="numeric" maxlength="4" placeholder="1900" value="' + OR.esc(state.from) + '"></div>' +
                    '<div class="field"><label for="fTo">To</label><input id="fTo" inputmode="numeric" maxlength="4" placeholder="1999" value="' + OR.esc(state.to) + '"></div>' +
                '</div></div>' +
                '<div class="sheet-actions">' +
                    '<button class="btn" type="button" data-clear>Clear</button>' +
                    '<button class="btn btn-accent" type="button" data-apply>Apply filters</button>' +
                '</div>' +
            '</div>'
        );

        let sort = state.sort;
        const sortRow = layer.wrap.querySelector('[data-sort]');
        Array.prototype.forEach.call(sortRow.querySelectorAll('button'), function (button) {
            button.addEventListener('click', function () {
                sort = button.getAttribute('data-value');
                Array.prototype.forEach.call(sortRow.querySelectorAll('button'), function (other) {
                    other.classList.toggle('on', other === button);
                });
            });
        });

        const collection = layer.wrap.querySelector('#fCollection');
        const creator = layer.wrap.querySelector('#fCreator');
        const from = layer.wrap.querySelector('#fFrom');
        const to = layer.wrap.querySelector('#fTo');

        [from, to].forEach(function (field) {
            field.addEventListener('input', function () {
                field.value = field.value.replace(/\D/g, '').slice(0, 4);
            });
        });

        layer.wrap.querySelector('[data-clear]').addEventListener('click', function () {
            collection.value = '';
            creator.value = '';
            from.value = '';
            to.value = '';
            sort = 'relevance';
            Array.prototype.forEach.call(sortRow.querySelectorAll('button'), function (button) {
                button.classList.toggle('on', button.getAttribute('data-value') === 'relevance');
            });
        });

        layer.wrap.querySelector('[data-apply]').addEventListener('click', function () {
            location.href = OR.searchHref(paramsFor(Object.assign({}, state, {
                collection: collection.value.trim(),
                creator: creator.value.trim(),
                from: from.value,
                to: to.value,
                sort: sort
            })));
        });
    }

    function landing(body) {
        body.innerHTML = '<div id="landing"></div>';

        function paint() {
            const terms = OR.Store.searches();
            const recent = terms.length
                ? '<section class="recent">' +
                    '<div class="section-head"><h2>Recent searches</h2>' +
                        '<button class="link-btn" id="clearSearches" type="button">Clear</button></div>' +
                    terms.map(function (term) {
                        return '<div class="recent-row">' +
                            '<span class="r-ico">' + OR.icon('history', 17) + '</span>' +
                            '<a class="r-text" href="' + OR.searchHref({ q: term }) + '">' + OR.esc(term) + '</a>' +
                            '<button class="r-x" type="button" data-term="' + OR.esc(term) + '" aria-label="Remove ' + OR.esc(term) + '">' + OR.icon('x', 14) + '</button>' +
                        '</div>';
                    }).join('') +
                '</section>'
                : '';

            body.querySelector('#landing').innerHTML = recent +
                '<div class="section-head" style="margin-top:' + (terms.length ? '34' : '22') + 'px"><h2>Browse collections</h2>' +
                    '<span class="count">' + (OR.CHIPS.length - 1) + ' shelves</span></div>' +
                '<div class="browse-grid">' + OR.CHIPS.filter(function (chip) { return chip.key !== 'all'; }).map(OR.browseCard).join('') + '</div>' +
                '<div class="about-card" style="margin-top:28px"><strong>Search tip.</strong> Paste an <code>archive.org/details/…</code>, <code>/embed/…</code>, <code>/download/…</code> or <code>/metadata/…</code> link into the box above and XPDevs Videos opens that item directly. Operators like <code>creator:</code>, <code>collection:</code> and <code>year:</code> work in the filters too.</div>';

            const clear = body.querySelector('#clearSearches');
            if (clear) clear.addEventListener('click', function () {
                OR.Store.clearSearches();
                paint();
            });
            Array.prototype.forEach.call(body.querySelectorAll('[data-term]'), function (button) {
                button.addEventListener('click', function (event) {
                    event.preventDefault();
                    event.stopPropagation();
                    OR.Store.removeSearch(button.getAttribute('data-term'));
                    paint();
                });
            });
        }

        paint();
    }

    async function runSearch(body, state) {
        const grid = !state.q;
        const isMusic = state.chip === 'music';
        const query = OR.IA.buildQuery(state);
        const results = body.querySelector('#results');
        const stats = body.querySelector('#stats');
        const moreWrap = body.querySelector('#moreWrap');
        const moreBtn = body.querySelector('#moreBtn');
        const empty = body.querySelector('#emptyState');
        const matches = libraryMatches(state.q);

        if (matches.length) {
            body.querySelector('#libraryMatches').innerHTML =
                '<div class="section-head"><h2>In your library</h2><span class="count">' + matches.length + '</span></div>' +
                '<div class="video-grid">' + matches.map(function (video) { return OR.videoCard(video); }).join('') + '</div>';
        }

        let page = 1;
        let total = 0;
        let shown = 0;
        let done = false;
        const seen = new Set();

        results.innerHTML = grid ? OR.skeletonsGrid(8) : OR.skeletonsRows(5);
        stats.textContent = 'Searching archive.org…';

        async function fetchPage() {
            moreBtn.disabled = true;
            moreBtn.textContent = page === 1 ? 'Searching…' : 'Loading…';
            try {
                const result = await OR.IA.search({
                    q: query,
                    rows: grid ? 24 : 20,
                    page: page,
                    sort: OR.sortValue(state.sort)
                });
                total = result.total;
                const docs = OR.Rank.dedupe(OR.Rank.ranked(result.docs, state.q)).filter(function (doc) {
                    return !seen.has(doc.id);
                });
                docs.forEach(function (doc) { seen.add(doc.id); });

                if (page === 1) results.innerHTML = '';
                results.insertAdjacentHTML('beforeend', docs.map(function (doc) {
                    return grid ? OR.videoCard(doc) : OR.rowCard(doc);
                }).join(''));

                shown += docs.length;
                done = docs.length === 0 || shown >= total || page >= 20;
                stats.innerHTML = '<strong>' + OR.fmtCount(total) + '</strong> ' + (state.q ? 'titles' : (isMusic ? 'tracks' : 'films')) +
                    ' · ' + (result.ms / 1000).toFixed(2) + ' seconds';
                moreWrap.hidden = done || shown === 0;
                moreBtn.disabled = false;
                moreBtn.textContent = 'Show more';

                if (shown === 0) {
                    empty.innerHTML = OR.emptyState({
                        title: state.q ? 'Nothing found for “' + state.q + '”' : (isMusic ? 'No music matches these filters' : 'No films match these filters'),
                        text: state.q
                            ? 'Try a broader phrase, another spelling, or browse a collection instead.'
                            : 'Try widening the years, clearing the creator, or picking another collection.',
                        actionLabel: isMusic ? 'Browse music' : 'Browse feature films',
                        actionHref: OR.searchHref({ chip: isMusic ? 'music' : 'films' })
                    });
                }
            } catch (error) {
                if (page === 1) results.innerHTML = '';
                results.insertAdjacentHTML('beforeend', OR.errorHTML(error.message));
                OR.bindRetry(results, function () {
                    results.innerHTML = '';
                    stats.textContent = 'Searching archive.org…';
                    fetchPage();
                });
                stats.textContent = '';
                moreWrap.hidden = true;
            }
        }

        moreBtn.addEventListener('click', function () {
            page += 1;
            fetchPage();
            moreBtn.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        });

        await fetchPage();
    }

    OR.pages.search = function () {
        const params = new URLSearchParams(location.search);
        const state = {
            q: (params.get('q') || '').trim(),
            chip: OR.CHIPS.some(function (chip) { return chip.key === params.get('chip'); }) ? params.get('chip') : 'all',
            collection: (params.get('collection') || '').trim(),
            creator: (params.get('creator') || '').trim(),
            from: (params.get('from') || '').trim(),
            to: (params.get('to') || '').trim(),
            sort: OR.SORTS[params.get('sort')] ? params.get('sort') : 'relevance'
        };

        const refinements = [state.collection, state.creator, state.from, state.to].filter(Boolean).length +
            (state.sort !== 'relevance' ? 1 : 0);
        const isLanding = !state.q && state.chip === 'all' && refinements === 0;
        const heading = state.q
            ? 'Results for “' + state.q + '”'
            : (state.chip === 'all' ? 'Browse the Archive' : OR.chip(state.chip).label);

        const archiveId = OR.identifierFromUrl(state.q);
        if (archiveId) {
            location.replace(OR.watchHref(archiveId));
            return;
        }

        document.title = state.q ? state.q + ' — XPDevs Videos search' : heading + ' — XPDevs Videos';
        const view = OR.Shell.mount('search');

        view.innerHTML =
            '<h1 class="sr-only">' + OR.esc(heading) + '</h1>' +
            '<div class="chipbar">' +
                OR.chipsHTML(state.chip, function (key) {
                    return OR.searchHref(paramsFor(Object.assign({}, state, { chip: key })));
                }) +
            '</div>' +
            '<div id="searchBody"></div>' +
            OR.footerHTML();

        const body = view.querySelector('#searchBody');
        if (state.q) OR.Store.addSearch(state.q);

        if (isLanding) {
            landing(body);
            return;
        }

        body.innerHTML =
            '<div class="search-top">' +
                '<button class="filter-btn' + (refinements ? ' on' : '') + '" id="filtersBtn" type="button">' +
                    OR.icon('filter', 15) + ' Filters' + (refinements ? ' · ' + refinements : '') +
                '</button>' +
                '<span class="filter-summary">' + OR.esc(filterSummary(state)) + '</span>' +
                (refinements ? '<button class="link-btn" id="resetFilters" type="button">Reset</button>' : '') +
            '</div>' +
            '<div class="stats" id="stats" aria-live="polite"></div>' +
            '<div id="libraryMatches"></div>' +
            '<div class="' + (state.q ? 'row-list' : 'video-grid') + '" id="results"></div>' +
            '<div class="load-more-wrap" id="moreWrap" hidden><button class="load-more" id="moreBtn" type="button">Show more</button></div>' +
            '<div id="emptyState"></div>';

        body.querySelector('#filtersBtn').addEventListener('click', function () { openFilters(state); });
        const reset = body.querySelector('#resetFilters');
        if (reset) reset.addEventListener('click', function () {
            location.href = OR.searchHref({ q: state.q, chip: state.chip === 'all' ? '' : state.chip });
        });

        runSearch(body, state).catch(OR.fatal);
    };

})(window.OR);
