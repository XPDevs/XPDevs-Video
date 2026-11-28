/* =====================================================================
   XPDevs Videos — home
   A YouTube-shaped feed: category chips, a dense grid of popular films,
   then horizontal shelves and whatever you were watching.
   ===================================================================== */
'use strict';

(function (OR) {

    const FEED = {
        q: 'mediatype:(movies) AND (collection:(feature_films) OR collection:(silent_films) OR collection:(animationandcartoons) OR collection:(SciFi_Horror) OR collection:(classic_tv) OR collection:(short_films))',
        sort: 'downloads desc'
    };

    function shelfHTML(title, key, viewAllHref) {
        return '<section class="shelf" data-shelf="' + key + '">' +
            '<div class="shelf-head">' +
                '<h2>' + OR.esc(title) + '</h2>' +
                '<div class="shelf-nav">' +
                    (viewAllHref ? '<a class="shelf-all" href="' + viewAllHref + '">View all</a>' : '') +
                    '<button type="button" data-dir="-1" aria-label="Scroll left">' + OR.icon('left', 17) + '</button>' +
                    '<button type="button" data-dir="1" aria-label="Scroll right">' + OR.icon('right', 17) + '</button>' +
                '</div>' +
            '</div>' +
            '<div class="shelf-row">' + OR.skeletonsGrid(4) + '</div>' +
        '</section>';
    }

    function wireRow(section) {
        const row = section.querySelector('.shelf-row');
        if (!row) return;
        Array.prototype.forEach.call(section.querySelectorAll('[data-dir]'), function (button) {
            button.addEventListener('click', function () {
                row.scrollBy({ left: row.clientWidth * 0.85 * Number(button.getAttribute('data-dir')), behavior: 'smooth' });
            });
        });
    }

    async function fillShelf(section, query, sort) {
        const row = section.querySelector('.shelf-row');
        try {
            const result = await OR.IA.search({ q: query, rows: 14, sort: sort || 'downloads desc' });
            const docs = OR.Rec.filter(OR.Rank.dedupe(result.docs));
            if (!docs.length) {
                section.remove();
                return;
            }
            row.innerHTML = docs.map(function (doc) { return OR.videoCard(doc); }).join('');
        } catch (error) {
            row.innerHTML = '<div class="shelf-note">Could not reach the Archive. <button class="link-btn" type="button" data-lane-retry>Retry</button></div>';
            row.querySelector('[data-lane-retry]').addEventListener('click', function () {
                row.innerHTML = OR.skeletonsGrid(4);
                fillShelf(section, query, sort);
            });
        }
    }

    function continueWatching() {
        const history = OR.Rec.filter(
            OR.Store.history().filter(function (entry) { return entry.id; }).slice(0, 12),
            { exactOnly: true }
        );
        if (!history.length) return '';
        return '<section class="shelf">' +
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

    async function fillFeed(host) {
        try {
            const result = await OR.IA.search({ q: FEED.q, rows: 28, sort: FEED.sort });
            const docs = OR.Rec.filter(OR.Rank.dedupe(result.docs));
            const hidden = OR.Store.dismissed().length;
            host.innerHTML = docs.length
                ? docs.map(function (doc) { return OR.videoCard(doc); }).join('')
                : OR.emptyState({
                    title: hidden ? 'Your feed is tuned' : 'The feed is empty',
                    text: hidden
                        ? 'Everything fetched here was hidden by your “don’t recommend” choices. Reset recommendations in Settings to bring films back.'
                        : 'The Archive did not return any feature films just now.',
                    actionLabel: 'Search the Archive',
                    actionHref: OR.searchHref({})
                });
        } catch (error) {
            host.innerHTML = OR.emptyState({
                title: 'Could not reach the Archive',
                text: error && error.message ? error.message : 'Check your connection and try again.',
                actionLabel: 'Browse anyway',
                actionHref: OR.searchHref({})
            });
        }
    }

    OR.pages.home = function () {
        document.title = 'XPDevs Videos — the Internet Archive, on play';
        const view = OR.Shell.mount('home');

        view.innerHTML =
            '<div class="chipbar">' + OR.chipsHTML('all') + '</div>' +
            '<form class="archive-open" id="archiveOpen" novalidate>' +
                '<div class="ao-copy"><strong>Open an Archive link</strong><span>Paste a details, embed, download, metadata or file-server URL.</span></div>' +
                '<div class="ao-field">' +
                    '<input id="archiveUrl" type="text" inputmode="url" autocomplete="off" spellcheck="false" aria-label="Internet Archive item URL" placeholder="https://archive.org/details/…">' +
                    '<button class="btn btn-accent" type="submit">Open item</button>' +
                '</div>' +
            '</form>' +
            '<div class="video-grid" id="homeGrid">' + OR.skeletonsGrid(12) + '</div>' +
            '<div id="shelves"></div>' +
            OR.footerHTML();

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

        const grid = view.querySelector('#homeGrid');
        fillFeed(grid);

        const host = view.querySelector('#shelves');
        const subscriptions = OR.Store.subs().slice(0, 8);
        let markup = continueWatching();

        if (subscriptions.length) {
            markup += shelfHTML('From your subscriptions', 'subs', OR.libraryHref('subscriptions'));
        }

        markup += OR.SHELVES.map(function (shelf) {
            return shelfHTML(shelf.title, shelf.key, OR.searchHref({ chip: shelf.chip }));
        }).join('');

        host.innerHTML = markup;

        Array.prototype.forEach.call(host.querySelectorAll('.shelf'), function (section) {
            wireRow(section);
        });

        /* Shelves load eagerly but staggered: the first two start straight away
           so the feed never depends on IntersectionObserver firing, and the
           rest follow a fraction of a second apart so archive.org is not hit
           by nine searches in the same tick. */
        const jobs = [];
        const subsSection = host.querySelector('[data-shelf="subs"]');
        if (subsSection) {
            const query = 'mediatype:(movies) AND (' + subscriptions.map(function (item) {
                return 'creator:("' + OR.escapeLucene(item.creator) + '")';
            }).join(' OR ') + ')';
            jobs.push(function () { fillShelf(subsSection, query, 'downloads desc'); });
        }

        OR.SHELVES.forEach(function (shelf) {
            const section = host.querySelector('[data-shelf="' + shelf.key + '"]');
            if (!section) return;
            jobs.push(function () { fillShelf(section, shelf.q, shelf.sort); });
        });

        jobs.forEach(function (job, index) {
            if (index < 2) job();
            else setTimeout(job, 150 * (index - 1));
        });
    };

})(window.OR);
