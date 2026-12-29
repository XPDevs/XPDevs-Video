/* =====================================================================
       XPDevs Videos — watch
    Archive video or audio inside the custom XPDevs player, with
   resume, likes, watch later, playlists, subscriptions, queue and related.
   ===================================================================== */
'use strict';

(function (OR) {

    let ctx = { item: null, related: [], queue: [], index: 0, listId: '', player: null };

    function skeleton() {
        return '<div class="watch">' +
            '<div class="watch-main">' +
                '<div class="player-shell" style="display:flex;align-items:center;justify-content:center"><div class="spinner"></div></div>' +
                '<div class="skel-line" style="width:70%;height:26px;margin-top:22px"></div>' +
                '<div class="skel-line mid" style="height:14px"></div>' +
                '<div class="skel-line short" style="height:14px"></div>' +
            '</div>' +
            '<aside class="watch-side"><div class="side-head"><h2>Up next</h2></div><div class="side-list">' + OR.skeletonSide(4) + '</div></aside>' +
        '</div>' + OR.footerHTML();
    }

    function missing(view, message) {
        view.innerHTML = OR.emptyState({
            icon: 'film',
            title: 'This item is not available',
            text: (message || 'The Archive did not return this item.') + ' It may have been removed, or the link may be wrong.',
            actionLabel: 'Back to the Archive',
            actionHref: OR.homeHref()
        }) + OR.footerHTML();
    }

    function queueHTML(item) {
        if (!ctx.queue.length) return '';
        const playlist = OR.Store.playlist(ctx.listId);
        return '<div class="queue">' +
            '<div class="queue-head"><strong>' + OR.esc(playlist ? playlist.name : 'Queue') + '</strong>' +
                '<span>' + (ctx.index + 1) + ' / ' + ctx.queue.length + '</span></div>' +
            '<div class="queue-list">' + ctx.queue.map(function (video, index) {
                return OR.queueRow(video, index, video.id === item.id, ctx.listId);
            }).join('') + '</div>' +
        '</div>';
    }

    function factsHTML(item) {
        const facts = [];
        if (item.date) facts.push(['Uploaded', OR.esc(OR.fmtDate(item.date))]);
        if (item.collections.length) facts.push(['Collections', OR.esc(item.collections.slice(0, 4).join(', '))]);
        if (item.subjects.length) facts.push(['Subjects', OR.esc(item.subjects.slice(0, 8).join(', '))]);
        if (item.license) {
            facts.push(['Licence', '<a href="' + OR.esc(item.license) + '" target="_blank" rel="noopener">' + OR.esc(item.license) + '</a>']);
        }
        facts.push(['Source', '<a href="' + OR.esc(OR.IA.detailsURL(item.id)) + '" target="_blank" rel="noopener">archive.org/details/' + OR.esc(item.id) + '</a>']);
        return '<dl>' + facts.map(function (pair) {
            return '<dt>' + pair[0] + '</dt><dd>' + pair[1] + '</dd>';
        }).join('') + '</dl>';
    }

    function metaHTML(item, doc) {
        const bits = [];
        if (doc && doc.downloads) bits.push(OR.fmtCount(doc.downloads) + ' views');
        if (doc && doc.week) bits.push(OR.fmtCount(doc.week) + ' this week');
        if (item.date) bits.push('Uploaded ' + OR.esc(OR.fmtDate(item.date)));
        if (item.collections.length) bits.push(OR.esc(item.collections[0].replace(/_/g, ' ')));
        if (doc && doc.rating >= 3.5 && doc.ratingCount >= 3) {
            bits.push('<span class="watch-rating" title="' + OR.esc(doc.rating.toFixed(1) + ' out of 5 from ' + doc.ratingCount + ' Archive reviews') + '">' + OR.icon('star', 13) + doc.rating.toFixed(1) + '</span>');
        }
        if (item.reviews && item.reviews.length) {
            bits.push('<a href="#archiveReviews">' + item.reviews.length + (item.reviews.length === 1 ? ' review' : ' reviews') + '</a>');
        }
        return bits.join('<span class="dot">·</span>');
    }

    function reviewStars(value) {
        const stars = Math.max(0, Math.min(5, parseInt(value, 10) || 0));
        if (!stars) return '<span class="review-stars muted">Unrated</span>';
        return '<span class="review-stars" aria-label="' + stars + ' out of 5">' +
            '★'.repeat(stars) + '☆'.repeat(5 - stars) + '</span>';
    }

    function reviewsHTML(item) {
        const reviews = (Array.isArray(item.reviews) ? item.reviews : []).slice().sort(function (left, right) {
            const a = new Date(left.reviewdate || left.createdate || 0).getTime() || 0;
            const b = new Date(right.reviewdate || right.createdate || 0).getTime() || 0;
            return b - a;
        });
        if (!reviews.length) return '';

        const rated = reviews.map(function (review) {
            return Math.max(0, Math.min(5, parseInt(review.stars, 10) || 0));
        }).filter(function (stars) { return stars > 0; });
        const average = rated.length
            ? (rated.reduce(function (sum, stars) { return sum + stars; }, 0) / rated.length).toFixed(1)
            : '';

        const cards = reviews.map(function (review) {
            const title = OR.esc(review.reviewtitle || 'Archive review');
            const body = OR.esc(review.reviewbody || 'No review text was provided.').replace(/\r\n/g, '\n').replace(/\n/g, '<br>');
            const long = body.length > 420;
            const date = review.reviewdate || review.createdate;
            const handle = String(review.reviewer_itemname || '');
            const reviewer = OR.esc(review.reviewer || 'Archive user');
            const who = /^@[A-Za-z0-9._-]+$/.test(handle)
                ? '<a href="https://archive.org/details/' + OR.esc(handle) + '" target="_blank" rel="noopener">' + reviewer + '</a>'
                : reviewer;
            return '<article class="review-card">' +
                '<div class="review-top"><div class="review-title">' + title + '</div>' +
                    '<div class="review-meta">' + reviewStars(review.stars) + '<span>' + who + '</span>' +
                        (date ? '<span class="dot">·</span><span>' + OR.esc(OR.fmtDate(date)) + '</span>' : '') +
                    '</div>' +
                '</div>' +
                '<p class="review-body' + (long ? ' clamped' : '') + '">' + body + '</p>' +
                (long ? '<button class="link-btn review-more" type="button" data-review-expand>Read full review</button>' : '') +
            '</article>';
        }).join('');

        const summary = average
            ? '<div class="reviews-summary"><span class="reviews-average">' + average + '</span>' +
                reviewStars(Math.round(Number(average))) + '<span>' + reviews.length + (reviews.length === 1 ? ' review' : ' reviews') + '</span></div>'
            : '<div class="reviews-summary"><span>' + reviews.length + (reviews.length === 1 ? ' review' : ' reviews') + '</span></div>';

        return '<section class="reviews-section" id="archiveReviews">' +
            '<div class="reviews-head"><div><span class="eyebrow">Internet Archive</span><h2>Reviews</h2></div>' + summary + '</div>' +
            '<p class="reviews-source">Public reviews from this item’s archive.org page. Read-only here.</p>' +
            '<div class="reviews-list">' + cards + '</div>' +
            '<div class="reviews-foot">' +
                (reviews.length > 5 ? '<button class="link-btn" type="button" data-reviews-toggle data-total="' + reviews.length + '">Show all ' + reviews.length + ' reviews</button>' : '<span></span>') +
                '<a class="link-btn" href="' + OR.esc(OR.IA.detailsURL(item.id) + '#reviews') + '" target="_blank" rel="noopener">Read on archive.org</a>' +
            '</div>' +
        '</section>';
    }

    function wireReviews(view) {
        Array.prototype.forEach.call(view.querySelectorAll('[data-review-expand]'), function (button) {
            button.addEventListener('click', function () {
                const card = button.closest('.review-card');
                const body = card ? card.querySelector('.review-body') : null;
                if (body) body.classList.remove('clamped');
                button.remove();
            });
        });
        const toggle = view.querySelector('[data-reviews-toggle]');
        if (!toggle) return;
        toggle.addEventListener('click', function () {
            const section = toggle.closest('.reviews-section');
            if (!section) return;
            const expanded = section.classList.toggle('expanded');
            const total = toggle.getAttribute('data-total') || '';
            toggle.textContent = expanded ? 'Show fewer reviews' : 'Show all ' + total + ' reviews';
        });
    }

    function playerStart(item) {
        const paramT = Number(new URLSearchParams(location.search).get('t') || 0);
        if (paramT > 0) return paramT;
        if (!OR.Store.pref('resume')) return 0;
        const saved = OR.Store.remembered(item.id);
        return saved ? saved.pos : 0;
    }

    function mountPlayer(item, snapshot) {
        const shell = document.getElementById('playerShell');
        if (!shell) return;
        const media = item.video || item.audio;
        if (!media) {
            shell.innerHTML = '<iframe src="' + OR.esc(item.embed) + '" title="' + OR.esc(item.title) + '" allow="fullscreen" allowfullscreen loading="lazy"></iframe>';
            return;
        }

        const poster = OR.Thumb.fromFiles(item) || item.art;
        ctx.player = OR.Player.create(shell, {
            item: item,
            kind: item.video ? 'video' : 'audio',
            source: OR.IA.fileURL(item.id, media.name),
            poster: poster,
            startAt: playerStart(item),
            autoplay: true,
            hasQueue: ctx.queue.length > 1,
            onTime: function (pos, duration) {
                OR.Store.remember(snapshot, pos, duration || item.runtime);
            },
            onEnded: function () {
                const duration = item.runtime || 0;
                OR.Store.remember(snapshot, duration, duration);
                if (OR.Store.pref('autoplay')) playNext();
            },
            onPrev: function () { goQueue(ctx.index - 1); },
            onNext: function () { goQueue(ctx.index + 1); },
            onTheatre: function () { /* body class handled in the player */ },
            onFallback: function () {
                shell.innerHTML = '<iframe src="' + OR.esc(item.embed) + '" title="' + OR.esc(item.title) + '" allow="fullscreen" allowfullscreen></iframe>';
                OR.toast('Using the Archive player');
            }
        });
        ctx.player.setQueue(ctx.index, ctx.queue.length);

        window.addEventListener('pagehide', function () {
            if (ctx.player) ctx.player.destroy();
        });
    }

    function render(view, item, doc) {
        const isAudio = !!(item.audio && !item.video);
        const relatedHeading = isAudio ? 'More music' : 'Up next';
        const liked = OR.Store.isLiked(item.id);
        const later = OR.Store.isLater(item.id);
        const subbed = OR.Store.isSub(item.creator);
        const snapshot = Object.assign(OR.Store.snapshot(item), {
            downloads: doc ? doc.downloads : 0,
            subjects: item.subjects,
            collections: item.collections,
            mediatype: item.kind === 'audio' ? 'audio' : 'movies'
        });
        const queueButtons = ctx.queue.length > 1
            ? '<button class="pill-btn" id="prevBtn" type="button"' + (ctx.index <= 0 ? ' disabled' : '') + '>' + OR.icon('skipBack', 15) + ' Prev</button>' +
              '<button class="pill-btn" id="nextBtn" type="button"' + (ctx.index >= ctx.queue.length - 1 ? ' disabled' : '') + '>Next ' + OR.icon('skipForward', 15) + '</button>'
            : '';

        view.innerHTML =
            '<div class="watch">' +
                '<div class="watch-main">' +
                    '<div class="player-shell" id="playerShell"></div>' +
                    '<p class="player-note">' + (item.video
                        ? 'Streaming archive.org’s ' + OR.esc(item.video.format || 'MP4') + ' derivative. Custom controls: press K to play, J/L to skip, F for fullscreen.'
                        : (item.audio
                            ? 'Streaming archive.org’s ' + OR.esc(item.audio.format || 'MP3') + ' audio with the XPDevs player. Press K to play, J/L to skip, F for fullscreen.'
                            : 'This item has no browser-playable derivative, so it is playing through the Internet Archive’s own player.')) + '</p>' +
                    '<h1 class="watch-title">' + OR.esc(item.title) + '</h1>' +
                    '<div class="watch-meta">' + metaHTML(item, doc) + '</div>' +
                    '<div class="watch-bar">' +
                        '<div class="watch-channel">' +
                            '<a href="' + OR.channelHref(item.creator) + '" aria-label="More from ' + OR.esc(item.creator) + '">' + OR.avatar(item.creator, 'md') + '</a>' +
                            '<div class="wc-text">' +
                                '<a class="channel-name" href="' + OR.channelHref(item.creator) + '">' + OR.esc(item.creator) + '</a>' +
                                '<p class="channel-sub">Archive contributor</p>' +
                            '</div>' +
                            '<button class="' + (subbed ? 'pill-btn' : 'pill-btn accent') + '" id="subBtn" type="button">' + (subbed ? 'Subscribed' : 'Subscribe') + '</button>' +
                        '</div>' +
                        '<div class="watch-actions">' +
                            '<button class="pill-btn' + (liked ? ' on' : '') + '" id="likeBtn" type="button" aria-pressed="' + liked + '">' + OR.icon('heart', 17) + '<span>' + (liked ? 'Liked' : 'Like') + '</span></button>' +
                            '<button class="pill-btn' + (later ? ' on' : '') + '" id="laterBtn" type="button" aria-pressed="' + later + '">' + OR.icon('clock', 17) + '<span>' + (later ? 'Saved' : 'Watch later') + '</span></button>' +
                            '<button class="pill-btn" id="saveBtn" type="button">' + OR.icon('playlist', 17) + 'Save</button>' +
                            '<button class="pill-btn" id="shareBtn" type="button">' + OR.icon('share', 17) + 'Share</button>' +
                            queueButtons +
                            '<a class="pill-btn" href="' + OR.esc(OR.IA.detailsURL(item.id)) + '" target="_blank" rel="noopener">' + OR.icon('external', 16) + 'Archive</a>' +
                        '</div>' +
                    '</div>' +
                    '<details class="desc"' + (item.desc.length < 380 ? ' open' : '') + '>' +
                        '<summary>' + (doc && doc.downloads ? OR.fmtCount(doc.downloads) + ' views · ' : '') + (item.year ? OR.esc(item.year) + ' · ' : '') + 'Description</summary>' +
                        '<div class="desc-body">' + (OR.esc(item.desc) || 'This item has no description on archive.org.') + '</div>' +
                        factsHTML(item) +
                    '</details>' +
                    reviewsHTML(item) +
                    (item.subjects.length ? '<div class="watch-tags">' + item.subjects.slice(0, 6).map(function (subject) {
                        return '<a href="' + OR.searchHref({ q: subject }) + '">#' + OR.esc(subject.replace(/\s+/g, '')) + '</a>';
                    }).join('') + '</div>' : '') +
                '</div>' +
                '<aside class="watch-side">' +
                    queueHTML(item) +
                    '<div class="side-head"><h2>' + relatedHeading + '</h2>' +
                        '<label class="side-toggle"><span>Autoplay</span><span class="switch"><input type="checkbox" id="autoplayToggle" aria-label="Autoplay"><span></span></span></label>' +
                    '</div>' +
                    '<div class="side-list" id="related">' + OR.skeletonSide(5) + '</div>' +
                '</aside>' +
            '</div>' + OR.footerHTML();

        wire(view, item, snapshot);
        mountPlayer(item, snapshot);
        document.title = item.title + ' — XPDevs Videos';
    }

    function wire(view, item, snapshot) {
        const subBtn = view.querySelector('#subBtn');
        function paintSub() {
            const on = OR.Store.isSub(item.creator);
            subBtn.textContent = on ? 'Subscribed' : 'Subscribe';
            subBtn.className = on ? 'pill-btn' : 'pill-btn accent';
        }
        subBtn.addEventListener('click', function () {
            const on = OR.Store.toggleSub(snapshot);
            paintSub();
            OR.toast(on ? 'Subscribed to ' + item.creator : 'Unsubscribed');
        });

        const likeBtn = view.querySelector('#likeBtn');
        likeBtn.addEventListener('click', function () {
            const on = OR.Store.toggleLike(snapshot);
            likeBtn.classList.toggle('on', on);
            likeBtn.setAttribute('aria-pressed', String(on));
            likeBtn.querySelector('span').textContent = on ? 'Liked' : 'Like';
            OR.toast(on ? 'Added to Liked' : 'Removed from Liked');
        });

        const laterBtn = view.querySelector('#laterBtn');
        laterBtn.addEventListener('click', function () {
            const on = OR.Store.toggleLater(snapshot);
            laterBtn.classList.toggle('on', on);
            laterBtn.setAttribute('aria-pressed', String(on));
            laterBtn.querySelector('span').textContent = on ? 'Saved' : 'Watch later';
            OR.toast(on ? 'Added to Watch later' : 'Removed from Watch later');
        });

        view.querySelector('#saveBtn').addEventListener('click', function () { OR.saveSheet(item); });

        view.querySelector('#shareBtn').addEventListener('click', function () {
            const url = location.href;
            if (navigator.share) {
                navigator.share({ title: item.title, url: url }).catch(function () { /* dismissed */ });
                return;
            }
            OR.copyText(url).then(function () { OR.toast('Link copied'); });
        });

        const autoplay = view.querySelector('#autoplayToggle');
        autoplay.checked = !!OR.Store.pref('autoplay');
        autoplay.addEventListener('change', function () {
            OR.Store.pref('autoplay', autoplay.checked);
            OR.toast(autoplay.checked ? 'Autoplay is on' : 'Autoplay is off');
        });

        wireReviews(view);

        const prev = view.querySelector('#prevBtn');
        if (prev) prev.addEventListener('click', function () { goQueue(ctx.index - 1); });
        const next = view.querySelector('#nextBtn');
        if (next) next.addEventListener('click', function () { goQueue(ctx.index + 1); });
    }

    function goQueue(index) {
        const video = ctx.queue[index];
        if (!video) return;
        if (ctx.player) ctx.player.destroy();
        location.href = OR.watchHref(video.id, { list: ctx.listId, i: index });
    }

    function playNext() {
        if (ctx.queue.length && ctx.index + 1 < ctx.queue.length) {
            goQueue(ctx.index + 1);
            return;
        }
        if (ctx.related.length) {
            if (ctx.player) ctx.player.destroy();
            location.href = OR.watchHref(ctx.related[0].id);
        }
    }

    function loadRelated(view, item) {
        const host = view.querySelector('#related');
        if (!host) return;
        const isAudio = !!(item.audio && !item.video);
        const mediaType = isAudio ? 'audio' : 'movies';
        const format = isAudio ? ' AND collection:(audio_music) AND format:(MP3)' : '';
        const subjects = item.subjects.filter(function (subject) { return subject.length > 2 && subject.length < 60; }).slice(0, 2);
        let query;
        if (subjects.length) {
            query = 'mediatype:(' + mediaType + ')' + format + ' AND (' + subjects.map(function (subject) {
                return 'subject:("' + OR.escapeLucene(subject) + '")';
            }).join(' OR ') + ') AND -identifier:("' + OR.escapeLucene(item.id) + '")';
        } else if (item.collections.length) {
            query = 'mediatype:(' + mediaType + ')' + format + ' AND collection:(' + OR.escapeLucene(item.collections[0]) + ') AND -identifier:("' + OR.escapeLucene(item.id) + '")';
        } else {
            query = 'mediatype:(' + mediaType + ')' + format + ' AND -identifier:("' + OR.escapeLucene(item.id) + '")';
        }

        async function attempt() {
            try {
                const seen = new Set([item.id]);
                const options = { seen: seen, minDownloads: 100, rows: 20 };
                let result = await OR.IA.search({ q: query, rows: 20, sort: 'downloads desc' });
                let docs = OR.Rec.clean(result.docs, options).slice(0, 12);
                if (docs.length < 6) {
                    result = await OR.IA.search({
                        q: isAudio ? 'mediatype:(audio) AND collection:(audio_music) AND format:(MP3)' : OR.POPULAR_Q,
                        rows: 20,
                        sort: 'week desc'
                    });
                    const extra = OR.Rec.clean(result.docs, options);
                    docs = docs.concat(extra.filter(function (doc) {
                        return !docs.some(function (kept) { return kept.id === doc.id; });
                    })).slice(0, 12);
                    docs.forEach(function (doc) { seen.add(doc.id); });
                }
                ctx.related = docs;
                host.innerHTML = docs.length
                    ? docs.slice(0, 12).map(function (doc) { return OR.sideCard(doc); }).join('')
                    : '<p class="shelf-note">Nothing related right now.</p>';
            } catch (error) {
                host.innerHTML = '<div class="shelf-note">Could not load related films. <button class="link-btn" type="button" id="relatedRetry">Retry</button></div>';
                host.querySelector('#relatedRetry').addEventListener('click', function () {
                    host.innerHTML = OR.skeletonSide(4);
                    attempt();
                });
            }
        }

        attempt();
    }

    OR.pages.watch = function () {
        const params = new URLSearchParams(location.search);
        const rawId = (params.get('id') || '').trim();
        const id = OR.identifierFromUrl(rawId) || rawId;
        const listId = (params.get('list') || '').trim();
        const index = Math.max(0, Number(params.get('i') || 0) || 0);
        const view = OR.Shell.mount('');

        ctx = { item: null, related: [], queue: [], index: index, listId: listId, player: null };
        const playlist = listId ? OR.Store.playlist(listId) : null;
        if (playlist && playlist.items.length) ctx.queue = playlist.items;

        if (!id) {
            missing(view, 'No film was requested.');
            return;
        }

        view.innerHTML = skeleton();
        document.title = 'Watch — XPDevs Videos';

        OR.IA.metadata(id).then(function (item) {
            ctx.item = item;
            return OR.IA.lookup(id).then(function (doc) {
                render(view, item, doc);
                loadRelated(view, item);
            });
        }).catch(function (error) {
            missing(view, error && error.message);
        });
    };

})(window.OR);
