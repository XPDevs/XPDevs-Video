/* =====================================================================
   XPDevs Videos — not found
   Served by static hosts for a missing path. Uses root-absolute assets
   so it works from any depth.
   ===================================================================== */
'use strict';

(function (OR) {

    OR.pages.notfound = function () {
        document.title = 'Page not found — XPDevs Videos';
        const view = OR.Shell.mount('');
        view.innerHTML =
            '<section class="page-hero notfound-hero">' +
                '<span class="eyebrow">404 · Nothing at this address</span>' +
                '<h1 class="display-title">This reel is missing</h1>' +
                '<p class="display-sub">The page may have moved, or the link may have a typo. Every page on XPDevs Videos lives at a clean path: no <code>.html</code> endings. Try one of these instead.</p>' +
                '<div class="hero-actions">' +
                    '<a class="btn btn-accent" href="' + OR.homeHref() + '">Go home</a>' +
                    '<a class="btn" href="' + OR.trendingHref() + '">See what is trending</a>' +
                    '<a class="btn" href="' + OR.searchHref({}) + '">Browse the Archive</a>' +
                '</div>' +
            '</section>' +
            '<div id="nfShelves"></div>' +
            OR.footerHTML();

        const host = view.querySelector('#nfShelves');
        const shelves = OR.SHELVES.slice(0, 2);
        host.innerHTML = shelves.map(function (shelf) {
            return OR.shelfHTML({ title: shelf.title, key: 'nf-' + shelf.key, href: shelf.key === 'trending' ? OR.trendingHref() : OR.searchHref({ chip: shelf.chip }), blurb: shelf.blurb });
        }).join('');
        Array.prototype.forEach.call(host.querySelectorAll('.shelf'), OR.wireShelf);
        shelves.forEach(function (shelf, index) {
            setTimeout(function () {
                OR.fillShelf(host.querySelector('[data-shelf="nf-' + shelf.key + '"]'), shelf.q, shelf.sort, { minDownloads: 200 });
            }, 100 * index);
        });
    };

})(window.OR);
