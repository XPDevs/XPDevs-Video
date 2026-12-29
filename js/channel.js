/* =====================================================================
   XPDevs Videos — channel
   An archive.org creator as a channel: banner, subscribe, sortable grid
   and an about tab. Creators are Archive metadata, not XPDevs Videos accounts.
   ===================================================================== */
'use strict';

(function (OR) {

    function notFound(view, message) {
        view.innerHTML = OR.emptyState({
            icon: 'users',
            title: 'No such creator',
            text: message || 'This page needs a creator name. Open a film and use its channel link, or search for an artist instead.',
            actionLabel: 'Search the Archive',
            actionHref: OR.searchHref({})
        }) + OR.footerHTML();
    }

    function headHTML(creator, docs, total, tab, sort) {
        const art = docs[0] ? (docs[0].art || OR.IA.art(docs[0].id)) : '';
        const subscribed = OR.Store.isSub(creator);
        const tabs = [
            { key: 'videos', label: 'Films' },
            { key: 'about', label: 'About' }
        ];
        return '<section class="channel-head">' +
            '<div class="channel-banner' + (art ? ' has-art' : '') + '" aria-hidden="true"' + (art ? ' style="--banner:url(\'' + OR.esc(art) + '\')"' : '') + '></div>' +
            '<div class="channel-info">' +
                OR.avatar(creator, 'xl', art) +
                '<div class="channel-id">' +
                    '<span class="eyebrow">Internet Archive creator</span>' +
                    '<h1>' + OR.esc(creator) + '</h1>' +
                    '<div class="channel-stats">' +
                        '<span>' + OR.fmtCount(total) + ' films in the Archive</span><span class="dot">·</span>' +
                        '<span>Streamed from archive.org</span>' +
                    '</div>' +
                '</div>' +
                '<div class="channel-actions">' +
                    '<button class="btn btn-sm ' + (subscribed ? '' : 'btn-accent') + '" id="subBtn" type="button">' + (subscribed ? 'Subscribed' : 'Subscribe') + '</button>' +
                    '<a class="btn btn-sm" href="' + OR.searchHref({ creator: creator }) + '">Search this creator</a>' +
                '</div>' +
            '</div>' +
            '<div class="channel-tabs" role="tablist" aria-label="Channel sections">' +
                tabs.map(function (item) {
                    const active = item.key === tab;
                    return '<a class="channel-tab' + (active ? ' active' : '') + '" role="tab" aria-selected="' + active + '" href="' +
                        OR.href('channel/') + OR.qs({ creator: creator, tab: item.key === 'videos' ? '' : item.key, sort: item.key === 'videos' && sort !== 'popular' ? sort : '' }) + '">' +
                        OR.esc(item.label) + '</a>';
                }).join('') +
            '</div>' +
        '</section>';
    }

    function videosHTML(creator, sort) {
        return '<div class="search-top" role="group" aria-label="Sort films">' +
                Object.keys(OR.SORTS).filter(function (key) { return key !== 'relevance'; }).map(function (key) {
                    return '<a class="chip' + (sort === key ? ' active' : '') + '" href="' +
                        OR.href('channel/') + OR.qs({ creator: creator, sort: key === 'popular' ? '' : key }) + '">' +
                        OR.esc(OR.SORTS[key].label) + '</a>';
                }).join('') +
            '</div>';
    }

    function aboutHTML(creator, total, docs) {
        const collections = [];
        docs.forEach(function (doc) {
            (doc.collections || []).forEach(function (name) {
                if (collections.indexOf(name) === -1) collections.push(name);
            });
        });
        const subjects = [];
        docs.forEach(function (doc) {
            (doc.subjects || []).forEach(function (name) {
                if (subjects.indexOf(name) === -1) subjects.push(name);
            });
        });

        return '<div class="channel-about">' +
            '<div>' +
                '<p><strong>' + OR.esc(creator) + '</strong> appears as the creator on ' + OR.fmtCount(total) +
                    ' items in the Internet Archive’s moving image collection. XPDevs Videos reads that public metadata and streams the films; it does not host, upload or own any of them.</p>' +
                '<p>The Archive is a library, not a studio. Items are uploaded by third parties, so titles, dates and credits come from those uploads and may be incomplete. If something looks wrong, the item’s own archive.org page is the place to check or report it.</p>' +
                (subjects.length ? '<p>Recurring subjects: ' + subjects.slice(0, 10).map(function (subject) {
                    return '<a href="' + OR.searchHref({ q: subject }) + '">' + OR.esc(subject) + '</a>';
                }).join(', ') + '.</p>' : '') +
            '</div>' +
            '<aside class="facts">' +
                '<dl>' +
                    '<dt>Creator</dt><dd>' + OR.esc(creator) + '</dd>' +
                    '<dt>Films</dt><dd>' + OR.fmtCount(total) + '</dd>' +
                    (collections.length ? '<dt>Collections</dt><dd>' + OR.esc(collections.slice(0, 5).join(', ')) + '</dd>' : '') +
                    '<dt>Source</dt><dd><a href="https://archive.org/search?query=creator%3A%22' + encodeURIComponent(creator) + '%22" target="_blank" rel="noopener">archive.org search</a></dd>' +
                '</dl>' +
            '</aside>' +
        '</div>';
    }

    function wireSubscribe(view, creator, docs) {
        const button = view.querySelector('#subBtn');
        if (!button) return;
        const sample = docs[0] || { creator: creator, art: '' };
        button.addEventListener('click', function () {
            const on = OR.Store.toggleSub({ creator: creator, art: sample.art || '' });
            button.textContent = on ? 'Subscribed' : 'Subscribe';
            button.className = 'btn btn-sm' + (on ? '' : ' btn-accent');
            OR.toast(on ? 'Subscribed to ' + creator : 'Unsubscribed');
        });
    }

    OR.pages.channel = function () {
        const params = new URLSearchParams(location.search);
        const tab = params.get('tab') === 'about' ? 'about' : 'videos';
        const sortParam = params.get('sort');
        const sort = OR.SORTS[sortParam] && sortParam !== 'relevance' ? sortParam : 'popular';
        let creator = (params.get('creator') || '').trim();
        const view = OR.Shell.mount('channel');

        view.innerHTML = '<div class="skel" style="height:220px;border-radius:24px;background:var(--surface-2);margin-bottom:22px"></div>' +
            '<div class="skel-line" style="width:34%;height:24px"></div>' +
            '<div class="skel-line short"></div>' +
            '<div class="video-grid" style="margin-top:24px">' + OR.skeletonsGrid(6) + '</div>' + OR.footerHTML();

        async function start() {
            if (!creator) {
                const id = (params.get('id') || '').trim();
                if (!id) {
                    notFound(view);
                    return;
                }
                const item = await OR.IA.metadata(id);
                creator = item.creator;
            }

            document.title = creator + ' — XPDevs Videos';
            const query = 'mediatype:(movies) AND creator:("' + OR.escapeLucene(creator) + '")';
            const extra = sort === 'topRated' ? ' AND avg_rating:[4.5 TO 5] AND num_reviews:[10 TO *]' : '';
            const result = await OR.IA.search({ q: query + extra, rows: 30, sort: OR.sortValue(sort) });
            let docs = OR.Rec.clean(result.docs, { minDownloads: 0 });
            if (sort === 'topRated') docs = OR.Rank.byQuality(docs);

            let bodyHTML;
            if (tab === 'about') {
                bodyHTML = aboutHTML(creator, result.total, docs);
            } else {
                bodyHTML = videosHTML(creator, sort) +
                    (docs.length
                        ? '<div class="video-grid" id="channelGrid">' + docs.map(function (doc) { return OR.videoCard(doc); }).join('') + '</div>' +
                          '<div class="load-more-wrap" id="channelMore" hidden><button class="load-more" id="channelMoreBtn" type="button">Show more</button></div>'
                        : OR.emptyState({ title: 'No films for this creator', text: 'The Archive has no moving image items credited to this name.' }));
            }

            view.innerHTML = headHTML(creator, docs, result.total, tab, sort) + bodyHTML + OR.footerHTML();
            wireSubscribe(view, creator, docs);

            if (tab !== 'videos' || !docs.length) return;

            let page = 1;
            let shown = docs.length;
            const seen = new Set(docs.map(function (doc) { return doc.id; }));
            const grid = view.querySelector('#channelGrid');
            const moreWrap = view.querySelector('#channelMore');
            const moreBtn = view.querySelector('#channelMoreBtn');

            moreWrap.hidden = shown >= result.total;

            moreBtn.addEventListener('click', async function () {
                page += 1;
                moreBtn.disabled = true;
                moreBtn.textContent = 'Loading…';
                try {
                    const next = await OR.IA.search({ q: query + extra, rows: 30, page: page, sort: OR.sortValue(sort) });
                    const fresh = OR.Rec.clean(next.docs, { minDownloads: 0 }).filter(function (doc) { return !seen.has(doc.id); });
                    fresh.forEach(function (doc) { seen.add(doc.id); });
                    grid.insertAdjacentHTML('beforeend', fresh.map(function (doc) { return OR.videoCard(doc); }).join(''));
                    shown += fresh.length;
                    moreWrap.hidden = fresh.length === 0 || shown >= result.total;
                } catch (error) {
                    OR.toast('Could not load more from the Archive');
                } finally {
                    moreBtn.disabled = false;
                    moreBtn.textContent = 'Show more';
                }
            });
        }

        start().catch(OR.fatal);
    };

})(window.OR);
