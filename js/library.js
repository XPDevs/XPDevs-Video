/* =====================================================================
   XPDevs Videos — your library
   Everything here lives in localStorage: history with resume points,
   liked films, watch later, playlists and the creators you follow.
   ===================================================================== */
'use strict';

(function (OR) {

    const TABS = [
        { key: 'history', label: 'History', icon: 'history' },
        { key: 'liked', label: 'Liked', icon: 'heart' },
        { key: 'later', label: 'Watch later', icon: 'clock' },
        { key: 'playlists', label: 'Playlists', icon: 'playlist' },
        { key: 'subscriptions', label: 'Subscriptions', icon: 'users' }
    ];

    const TITLES = {
        history: 'History',
        liked: 'Liked films',
        later: 'Watch later',
        playlists: 'Playlists',
        subscriptions: 'Subscriptions'
    };

    function counts() {
        return {
            history: OR.Store.history().length,
            liked: OR.Store.liked().length,
            later: OR.Store.later().length,
            playlists: OR.Store.playlists().length,
            subscriptions: OR.Store.subs().length
        };
    }

    function headHTML(title, subtitle, actions) {
        return '<div class="lib-head">' +
            '<div><span class="eyebrow">Your library</span><h1>' + OR.esc(title) + '</h1><p>' + OR.esc(subtitle) + '</p></div>' +
            (actions ? '<div class="lib-head-actions">' + actions + '</div>' : '') +
        '</div>';
    }

    function rowHTML(video, options) {
        const opts = options || {};
        const percent = OR.progressOf(video);
        const meta = [];
        if (video.creator) meta.push(OR.esc(video.creator));
        if (video.at) meta.push('Watched ' + OR.timeAgo(video.at));
        if (video.pos) meta.push(OR.fmtDur(video.pos) + (video.dur ? ' of ' + OR.fmtDur(video.dur) : ' watched'));
        if (!video.pos && video.year) meta.push(OR.esc(video.year));

        const href = opts.href || OR.watchHref(video.id, video.pos ? { t: Math.floor(video.pos) } : {});
        let remove = '';
        if (opts.forget) {
            remove = '<button class="icon-action" type="button" data-forget="' + OR.esc(video.id) + '" aria-label="Remove from history">' + OR.icon('x', 16) + '</button>';
        } else if (opts.playlist) {
            remove = '<button class="icon-action" type="button" data-pl="' + OR.esc(opts.playlist) + '" data-video="' + OR.esc(video.id) + '" aria-label="Remove from playlist">' + OR.icon('x', 16) + '</button>';
        }

        return '<div class="history-row">' +
            '<a class="history-link" href="' + href + '" style="display:contents">' +
                '<span class="thumb" data-thumb="' + OR.esc(video.id) + '" data-thumb-kind="' + (video.mediatype === 'audio' ? 'audio' : 'video') + '">' +
                    '<img data-thumb-img src="' + OR.esc(video.art || OR.IA.art(video.id)) + '" alt="" loading="lazy" decoding="async" onerror="this.classList.add(\'broken\')">' +
                    (video.dur ? '<span class="badge">' + OR.fmtDur(video.dur) + '</span>' : '') +
                '</span>' +
                '<span>' +
                    '<span class="history-title">' + OR.esc(video.title) + '</span>' +
                    '<span class="history-meta">' + meta.join(' · ') + '</span>' +
                    (percent > 1 ? '<span class="progress"><span style="width:' + percent.toFixed(1) + '%"></span></span>' : '') +
                '</span>' +
            '</a>' +
            remove +
        '</div>';
    }

    function playlistCard(playlist) {
        const first = playlist.items[0];
        const cover = first ? (first.art || OR.IA.art(first.id)) : '';
        return '<a class="playlist-card" href="' + OR.libraryHref('', { playlist: playlist.id }) + '">' +
            '<span class="playlist-cover"' + (first ? ' data-thumb="' + OR.esc(first.id) + '"' : '') + '>' +
                (cover ? '<img data-thumb-img src="' + OR.esc(cover) + '" alt="" loading="lazy" onerror="this.remove()">' : '') +
                '<span class="pc-count">' + OR.icon('playlist', 12) + playlist.items.length + '</span>' +
            '</span>' +
            '<span class="playlist-copy">' +
                '<strong>' + OR.esc(playlist.name) + '</strong>' +
                '<span>' + (playlist.items.length ? playlist.items.length + (playlist.items.length === 1 ? ' film' : ' films') : 'Empty') + ' · ' + OR.timeAgo(playlist.createdAt) + '</span>' +
            '</span>' +
        '</a>';
    }

    function historyView() {
        const items = OR.Store.history();
        if (!items.length) {
            return headHTML('History', 'Films you open are remembered here — in this browser only.', '') +
                OR.emptyState({
                    icon: 'history',
                    title: 'Nothing watched yet',
                    text: 'Every film you play appears here with a resume point. History never leaves this browser.',
                    actionLabel: 'Browse feature films',
                    actionHref: OR.searchHref({ chip: 'films' })
                });
        }
        return headHTML('History', 'Films you open are remembered here — in this browser only.',
                '<button class="btn btn-sm btn-danger" type="button" data-clear-history>Clear history</button>') +
            '<div class="history-list">' + items.map(function (video) {
                return rowHTML(video, { forget: true });
            }).join('') + '</div>';
    }

    function gridView(kind) {
        const items = kind === 'liked' ? OR.Store.liked() : OR.Store.later();
        const title = TITLES[kind];
        const subtitle = kind === 'liked'
            ? 'Films you liked. Stored in this browser only.'
            : 'Saved for later. Nothing is queued on archive.org.';
        if (!items.length) {
            return headHTML(title, subtitle, '') +
                OR.emptyState({
                    icon: kind === 'liked' ? 'heart' : 'clock',
                    title: kind === 'liked' ? 'No liked films yet' : 'Watch later is empty',
                    text: kind === 'liked'
                        ? 'Press Like under any film and it lands here.'
                        : 'Use Watch later on a film to keep it for tonight.',
                    actionLabel: 'Find something to watch',
                    actionHref: OR.searchHref({ chip: 'noir' })
                });
        }
        return headHTML(title, subtitle,
                '<button class="btn btn-sm btn-danger" type="button" data-clear-kind="' + kind + '">Clear all</button>') +
            '<div class="video-grid">' + items.map(function (video) { return OR.videoCard(video); }).join('') + '</div>';
    }

    function playlistsView() {
        const playlists = OR.Store.playlists();
        return headHTML('Playlists', 'Build a reel of your own. Playlists live in this browser.', '') +
            '<div class="new-playlist">' +
                '<input id="newPlInput" type="text" maxlength="60" placeholder="New playlist name" aria-label="New playlist name">' +
                '<button class="btn btn-sm btn-accent" type="button" id="newPlBtn">Create playlist</button>' +
            '</div>' +
            (playlists.length
                ? '<div class="playlist-grid" style="margin-top:18px">' + playlists.map(playlistCard).join('') + '</div>'
                : OR.emptyState({
                    icon: 'playlist',
                    title: 'No playlists yet',
                    text: 'Name a playlist above, then use Save under any film to fill it.',
                    actionLabel: 'Browse the Archive',
                    actionHref: OR.searchHref({})
                }));
    }

    function subscriptionsView() {
        const subs = OR.Store.subs();
        if (!subs.length) {
            return headHTML('Subscriptions', 'Creators you follow. This is a local list, not an account.', '') +
                OR.emptyState({
                    icon: 'users',
                    title: 'No subscriptions yet',
                    text: 'Open a film and press Subscribe under its creator. Followed creators appear here and on your home page.',
                    actionLabel: 'Find creators',
                    actionHref: OR.searchHref({ chip: 'animation' })
                });
        }
        return headHTML('Subscriptions', 'Creators you follow. This is a local list, not an account.', '') +
            '<div class="sub-list">' + subs.map(function (sub) {
                return '<div class="sub-row">' +
                    OR.avatar(sub.creator, 'md') +
                    '<div class="identity">' +
                        '<a href="' + OR.channelHref(sub.creator) + '">' + OR.esc(sub.creator) + '</a>' +
                        '<p>Internet Archive creator · followed ' + OR.timeAgo(sub.at) + '</p>' +
                    '</div>' +
                    '<button class="btn btn-sm" type="button" data-unsub="' + OR.esc(sub.creator) + '">Unsubscribe</button>' +
                '</div>';
            }).join('') + '</div>';
    }

    function playlistView(playlist) {
        const items = playlist.items;
        const first = items[0];
        const cover = first ? (first.art || OR.IA.art(first.id)) : '';
        const head =
            '<div class="detail-head">' +
                '<span class="detail-cover"' + (first ? ' data-thumb="' + OR.esc(first.id) + '"' : '') + '>' + (cover ? '<img data-thumb-img src="' + OR.esc(cover) + '" alt="" loading="lazy">' : '') + '</span>' +
                '<div class="detail-info">' +
                    '<span class="eyebrow">Playlist</span>' +
                    '<h1>' + OR.esc(playlist.name) + '</h1>' +
                    '<p>' + (items.length ? items.length + (items.length === 1 ? ' film' : ' films') : 'No films yet') + ' · Created ' + OR.fmtDate(playlist.createdAt) + '</p>' +
                    '<div class="detail-actions">' +
                        (items.length ? '<a class="btn btn-accent btn-sm" href="' + OR.watchHref(items[0].id, { list: playlist.id, i: 0 }) + '">' + OR.icon('play', 15) + 'Play all</a>' : '') +
                        '<button class="btn btn-sm" type="button" data-rename>Rename</button>' +
                        '<button class="btn btn-sm btn-danger" type="button" data-delete-playlist>Delete</button>' +
                        '<a class="btn btn-sm" href="' + OR.libraryHref('playlists') + '">All playlists</a>' +
                    '</div>' +
                '</div>' +
            '</div>';

        if (!items.length) {
            return head + OR.emptyState({
                icon: 'playlist',
                title: 'This playlist is empty',
                text: 'Open any film and use Save to add it here.',
                actionLabel: 'Browse the Archive',
                actionHref: OR.searchHref({})
            });
        }

        return head + '<div class="history-list">' + items.map(function (video, index) {
            return rowHTML(video, { playlist: playlist.id, href: OR.watchHref(video.id, { list: playlist.id, i: index }) });
        }).join('') + '</div>';
    }

    function shellHTML(tab, playlistId) {
        const all = counts();
        return '<div class="lib">' +
            '<aside class="lib-nav" aria-label="Library sections">' +
                TABS.map(function (item) {
                    const active = playlistId ? item.key === 'playlists' : item.key === tab;
                    return '<a class="lib-tab' + (active ? ' active' : '') + '" href="' + OR.libraryHref(item.key) + '"' + (active ? ' aria-current="page"' : '') + '>' +
                        OR.icon(item.icon, 18) +
                        '<span>' + OR.esc(item.label) + '</span>' +
                        '<span class="n" data-count="' + item.key + '">' + all[item.key] + '</span>' +
                    '</a>';
                }).join('') +
            '</aside>' +
            '<div class="lib-body" id="libBody"></div>' +
        '</div>' + OR.footerHTML();
    }

    function inputSheet(options) {
        const layer = OR.openSheet(
            '<div class="sheet" role="dialog" aria-modal="true" aria-labelledby="inputSheetTitle">' +
                '<div class="sheet-head"><h2 id="inputSheetTitle">' + OR.esc(options.title) + '</h2>' +
                    '<button class="icon-btn" type="button" data-close aria-label="Close">' + OR.icon('x', 18) + '</button></div>' +
                '<p class="sheet-sub">' + OR.esc(options.message || '') + '</p>' +
                '<div class="field"><label for="sheetInput">' + OR.esc(options.label || 'Name') + '</label>' +
                    '<input id="sheetInput" type="text" maxlength="60" value="' + OR.esc(options.value || '') + '"></div>' +
                '<div class="sheet-actions">' +
                    '<button class="btn" type="button" data-close>Cancel</button>' +
                    '<button class="btn btn-accent" type="button" data-save>' + OR.esc(options.action || 'Save') + '</button>' +
                '</div>' +
            '</div>'
        );
        const field = layer.wrap.querySelector('#sheetInput');
        setTimeout(function () { field.focus(); field.select(); }, 40);
        function save() {
            const value = field.value.trim();
            if (!value) { field.focus(); return; }
            layer.close();
            options.onSave(value);
        }
        layer.wrap.querySelector('[data-save]').addEventListener('click', save);
        field.addEventListener('keydown', function (event) {
            if (event.key === 'Enter') { event.preventDefault(); save(); }
        });
    }

    OR.pages.library = function () {
        const params = new URLSearchParams(location.search);
        const tabParam = params.get('tab');
        const tab = TABS.some(function (item) { return item.key === tabParam; }) ? tabParam : 'history';
        const playlistId = (params.get('playlist') || '').trim();
        const active = playlistId || tab === 'playlists' || tab === 'liked' || tab === 'later'
            ? 'library'
            : (tab === 'subscriptions' ? 'subs' : tab);
        const view = OR.Shell.mount(active);
        const playlist = playlistId ? OR.Store.playlist(playlistId) : null;

        document.title = (playlist ? playlist.name : TITLES[tab]) + ' — XPDevs Videos library';
        view.innerHTML = shellHTML(tab, playlistId);

        function refresh() {
            const all = counts();
            Array.prototype.forEach.call(view.querySelectorAll('[data-count]'), function (node) {
                node.textContent = all[node.getAttribute('data-count')] || 0;
            });
            paint();
        }

        function paint() {
            const host = view.querySelector('#libBody');
            if (playlistId) {
                const current = OR.Store.playlist(playlistId);
                if (!current) {
                    host.innerHTML = OR.emptyState({
                        icon: 'playlist',
                        title: 'Playlist not found',
                        text: 'It may have been deleted in this browser.',
                        actionLabel: 'All playlists',
                        actionHref: OR.libraryHref('playlists')
                    });
                    return;
                }
                host.innerHTML = playlistView(current);
            } else if (tab === 'history') {
                host.innerHTML = historyView();
            } else if (tab === 'liked') {
                host.innerHTML = gridView('liked');
            } else if (tab === 'later') {
                host.innerHTML = gridView('later');
            } else if (tab === 'playlists') {
                host.innerHTML = playlistsView();
            } else {
                host.innerHTML = subscriptionsView();
            }
            wire();
        }

        function wire() {
            const host = view.querySelector('#libBody');

            Array.prototype.forEach.call(host.querySelectorAll('[data-forget]'), function (button) {
                button.addEventListener('click', function () {
                    OR.Store.forget(button.getAttribute('data-forget'));
                    refresh();
                    OR.toast('Removed from history');
                });
            });

            Array.prototype.forEach.call(host.querySelectorAll('[data-pl]'), function (button) {
                button.addEventListener('click', function () {
                    OR.Store.removeFromPlaylist(button.getAttribute('data-pl'), button.getAttribute('data-video'));
                    refresh();
                    OR.toast('Removed from playlist');
                });
            });

            const clearHistory = host.querySelector('[data-clear-history]');
            if (clearHistory) clearHistory.addEventListener('click', function () {
                OR.confirmSheet({
                    title: 'Clear history?',
                    message: 'Every saved position and watched film will be removed from this browser.',
                    confirmLabel: 'Clear history',
                    onConfirm: function () { OR.Store.clearHistory(); refresh(); }
                });
            });

            const clearKind = host.querySelector('[data-clear-kind]');
            if (clearKind) clearKind.addEventListener('click', function () {
                const kind = clearKind.getAttribute('data-clear-kind');
                OR.confirmSheet({
                    title: 'Clear all?',
                    message: 'This removes every film from ' + (kind === 'liked' ? 'Liked' : 'Watch later') + ' in this browser.',
                    confirmLabel: 'Clear',
                    onConfirm: function () {
                        OR.Store.set(kind, []);
                        refresh();
                    }
                });
            });

            Array.prototype.forEach.call(host.querySelectorAll('[data-unsub]'), function (button) {
                button.addEventListener('click', function () {
                    const creator = button.getAttribute('data-unsub');
                    OR.Store.toggleSub({ creator: creator });
                    refresh();
                    OR.toast('Unsubscribed from ' + creator);
                });
            });

            const newPlBtn = host.querySelector('#newPlBtn');
            if (newPlBtn) {
                const field = host.querySelector('#newPlInput');
                const create = function () {
                    const name = field.value.trim();
                    if (!name) { field.focus(); return; }
                    OR.Store.createPlaylist(name);
                    refresh();
                    OR.toast('Playlist created');
                };
                newPlBtn.addEventListener('click', create);
                field.addEventListener('keydown', function (event) {
                    if (event.key === 'Enter') { event.preventDefault(); create(); }
                });
            }

            if (playlistId) {
                const rename = host.querySelector('[data-rename]');
                if (rename) rename.addEventListener('click', function () {
                    const current = OR.Store.playlist(playlistId);
                    if (!current) return;
                    inputSheet({
                        title: 'Rename playlist',
                        message: 'The films inside stay where they are.',
                        label: 'Playlist name',
                        value: current.name,
                        action: 'Rename',
                        onSave: function (name) {
                            OR.Store.renamePlaylist(playlistId, name);
                            document.title = name + ' — XPDevs Videos library';
                            refresh();
                        }
                    });
                });

                const remove = host.querySelector('[data-delete-playlist]');
                if (remove) remove.addEventListener('click', function () {
                    OR.confirmSheet({
                        title: 'Delete this playlist?',
                        message: 'The playlist is removed from this browser. The films themselves stay on archive.org.',
                        confirmLabel: 'Delete playlist',
                        onConfirm: function () {
                            OR.Store.deletePlaylist(playlistId);
                            location.href = OR.libraryHref('playlists');
                        }
                    });
                });
            }
        }

        if (!playlist && playlistId) {
            view.querySelector('#libBody').innerHTML = OR.emptyState({
                icon: 'playlist',
                title: 'Playlist not found',
                text: 'It may have been deleted in this browser.',
                actionLabel: 'All playlists',
                actionHref: OR.libraryHref('playlists')
            });
            return;
        }

        paint();
    };

})(window.OR);
