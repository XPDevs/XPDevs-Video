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
        const shelves = OR.SHELVES.slice(0, 4);
        body.innerHTML =
            '<div id="recentHost"></div>' +
            '<div class="section-head" id="browseHead"><h2>Browse collections</h2>' +
                '<span class="count">' + (OR.CHIPS.length - 1) + ' shelves</span></div>' +
            '<div class="browse-grid">' + OR.CHIPS.filter(function (chip) { return chip.key !== 'all'; }).map(OR.browseCard).join('') + '</div>' +
            '<div class="landing-shelves" id="landingShelves">' +
                shelves.map(function (shelf) {
                    return OR.shelfHTML({ title: shelf.title, key: 'landing-' + shelf.key, href: OR.shelfHref(shelf), blurb: shelf.blurb });
                }).join('') +
            '</div>' +
            '<div class="about-card" style="margin-top:28px"><strong>Search tip.</strong> Paste an <code>archive.org/details/…</code>, <code>/embed/…</code>, <code>/download/…</code> or <code>/metadata/…</code> link into the box above and XPDevs Videos opens that item directly. Press <span class="kbd">/</span> anywhere to jump to search, and use the filters for collection, creator, years, sort order and more.</div>';

        const shelfHost = body.querySelector('#landingShelves');
        Array.prototype.forEach.call(shelfHost.querySelectorAll('.shelf'), OR.wireShelf);
        shelves.forEach(function (shelf, index) {
            const section = shelfHost.querySelector('[data-shelf="landing-' + shelf.key + '"]');
            if (!section) return;
            setTimeout(function () {
                OR.fillShelf(section, shelf.q, shelf.sort, {
                    minDownloads: shelf.sort === 'week desc' ? 400 : (shelf.key === 'toprated' ? 30 : 100)
                });
            }, 120 * index);
        });

        function paintRecent() {
            const terms = OR.Store.searches();
            const host = body.querySelector('#recentHost');
            host.innerHTML = terms.length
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
            const head = body.querySelector('#browseHead');
            if (head) head.style.marginTop = terms.length ? '30px' : '20px';

            const clear = host.querySelector('#clearSearches');
            if (clear) clear.addEventListener('click', function () {
                OR.Store.clearSearches();
                paintRecent();
            });
            Array.prototype.forEach.call(host.querySelectorAll('[data-term]'), function (button) {
                button.addEventListener('click', function (event) {
                    event.preventDefault();
                    event.stopPropagation();
                    OR.Store.removeSearch(button.getAttribute('data-term'));
                    paintRecent();
                });
            });
        }

        paintRecent();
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
        let hiddenByFilter = null;
        const seen = new Set();
        const noteHost = body.querySelector('#adultNote');

        results.innerHTML = grid ? OR.skeletonsGrid(8) : OR.skeletonsRows(5);
        stats.textContent = 'Searching archive.org…';

        function turnOffFilter() {
            OR.Store.pref('adultFilter', false);
            location.reload();
        }

        /* When the adult filter removes most of the top matches (a search for
           "porn" or "sex", say), say so and offer the switch instead of showing
           a near empty page that looks like the Archive has nothing. */
        function renderAdultNote() {
            if (!noteHost) return;
            if (!hiddenByFilter || hiddenByFilter.shown === 0) { noteHost.innerHTML = ''; return; }
            const top = hiddenByFilter.removed + hiddenByFilter.shown;
            noteHost.innerHTML = '<div class="filter-note" role="status">' + OR.icon('eyeOff', 16) +
                '<span>The adult content filter hid <strong>' + OR.fmtCount(hiddenByFilter.removed) + '</strong> of the top ' + top +
                ' matches for “' + OR.esc(state.q) + '” because they look like sex, nudity or porn.</span>' +
                '<button class="btn btn-sm" type="button" data-adult-off>Turn off the filter</button>' +
            '</div>';
            const button = noteHost.querySelector('[data-adult-off]');
            if (button) button.addEventListener('click', turnOffFilter);
        }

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
                let candidates = result.docs;
                /* Archive relevance alone can open with tiny uploads that happen to
                   match the words. For the first page, ask for the most watched
                   matches as well and let the local ranker merge both lists. */
                if (page === 1 && state.q && state.sort === 'relevance') {
                    try {
                        const popular = await OR.IA.search({ q: query, rows: grid ? 24 : 30, sort: 'downloads desc' });
                        candidates = candidates.concat(popular.docs);
                    } catch (error) { /* keep the relevance page */ }
                }
                /* Re-rank only for Best match. An explicit sort keeps the order
                   the Archive returned, with Top rated weighted by review count. */
                const deduped = OR.Rank.dedupe(candidates);
                let docs = state.sort === 'relevance'
                    ? OR.Rank.ranked(deduped, state.q)
                    : deduped;
                if (state.sort === 'topRated') docs = OR.Rank.byQuality(docs);
                const beforeSafe = docs.length;
                docs = OR.Safe.filter(docs);
                const removedHere = beforeSafe - docs.length;
                if (page === 1 && removedHere >= 8 && docs.length < beforeSafe * 0.5) {
                    hiddenByFilter = { removed: removedHere, shown: docs.length };
                }
                docs = docs.filter(function (doc) { return !seen.has(doc.id); }).slice(0, 24);
                docs.forEach(function (doc) { seen.add(doc.id); });

                if (page === 1) results.innerHTML = '';
                results.insertAdjacentHTML('beforeend', docs.map(function (doc) {
                    return grid ? OR.videoCard(doc) : OR.rowCard(doc);
                }).join(''));

                shown += docs.length;
                done = docs.length === 0 || shown >= total || page >= 20;
                const noun = state.q ? (total === 1 ? 'title' : 'titles') : (isMusic ? (total === 1 ? 'track' : 'tracks') : (total === 1 ? 'film' : 'films'));
                stats.innerHTML = '<strong>' + OR.fmtCount(total) + '</strong> ' + noun +
                    ' · ' + (result.ms / 1000).toFixed(2) + ' seconds' +
                    (state.q || isMusic ? '' : ' · curated film collections') +
                    (OR.Safe.enabled() ? ' · adult filter on' : '');
                moreWrap.hidden = done || shown === 0;
                moreBtn.disabled = false;
                moreBtn.textContent = 'Show more';

                if (shown === 0) {
                    if (hiddenByFilter) {
                        empty.innerHTML = '<div class="empty">' +
                            '<div class="empty-mark">' + OR.icon('eyeOff', 24) + '</div>' +
                            '<h3>The adult content filter hid every top match</h3>' +
                            '<p>All ' + hiddenByFilter.removed + ' top matches for “' + OR.esc(state.q) + '” look like sex, nudity or porn. Turn the filter off to search them, or try another phrase.</p>' +
                            '<button class="btn btn-accent" type="button" data-adult-off>Turn off the filter and search again</button>' +
                        '</div>';
                        const off = empty.querySelector('[data-adult-off]');
                        if (off) off.addEventListener('click', turnOffFilter);
                    } else {
                        empty.innerHTML = OR.emptyState({
                            title: state.q ? 'Nothing found for “' + state.q + '”' : (isMusic ? 'No music matches these filters' : 'No films match these filters'),
                            text: state.q
                                ? 'Try a broader phrase, another spelling, or browse a collection instead.'
                                : 'Try widening the years, clearing the creator, or picking another collection.',
                            actionLabel: isMusic ? 'Browse music' : 'Browse feature films',
                            actionHref: OR.searchHref({ chip: isMusic ? 'music' : 'films' })
                        });
                    }
                }
                renderAdultNote();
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

        const sortKeys = ['relevance', 'popular', 'trending', 'topRated', 'newest', 'oldest', 'az'];
        body.innerHTML =
            '<div class="search-top">' +
                '<button class="filter-btn' + (refinements ? ' on' : '') + '" id="filtersBtn" type="button">' +
                    OR.icon('filter', 15) + ' Filters' + (refinements ? ' · ' + refinements : '') +
                '</button>' +
                '<div class="sort-pills" role="group" aria-label="Sort results">' +
                    sortKeys.map(function (key) {
                        const on = state.sort === key;
                        return '<a class="sort-pill' + (on ? ' active' : '') + '" href="' + OR.searchHref(paramsFor(Object.assign({}, state, { sort: key }))) + '"' + (on ? ' aria-current="true"' : '') + '>' + OR.esc(OR.SORTS[key].label) + '</a>';
                    }).join('') +
                '</div>' +
                (refinements ? '<button class="link-btn search-reset" id="resetFilters" type="button">Reset</button>' : '') +
            '</div>' +
            '<div class="stats" id="stats" aria-live="polite"></div>' +
            '<div id="adultNote"></div>' +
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
