/* =====================================================================
   XPDevs Videos — core
   Paths, formatting, local storage, the archive.org client and the
   client-side rerank ported from XPDevs Music's search.
   ===================================================================== */
'use strict';

window.OR = window.OR || {};

(function (OR) {

    /* ---------------------------------------------------------- paths */
    /* An empty data-root means the site is at the domain root (404.html),
       so links must start with "/" instead of "./". */
    const rootAttr = document.body ? document.body.getAttribute('data-root') : null;
    const root = rootAttr === null ? '.' : rootAttr;

    /* Clean URLs: every page is a directory, so links never end in .html. */
    OR.href = function (path) { return root + '/' + (path || ''); };
    OR.homeHref = function () { return OR.href(''); };

    OR.qs = function (params) {
        const search = new URLSearchParams();
        Object.keys(params || {}).forEach(function (key) {
            const value = params[key];
            if (value !== undefined && value !== null && value !== '') search.set(key, value);
        });
        const text = search.toString();
        return text ? '?' + text : '';
    };

    OR.searchHref = function (params) { return OR.href('search/') + OR.qs(params); };
    OR.watchHref = function (id, extra) {
        return OR.href('watch/') + OR.qs(Object.assign({ id: id }, extra || {}));
    };
    OR.channelHref = function (creator) {
        return OR.href('channel/') + OR.qs({ creator: creator });
    };
    OR.libraryHref = function (tab, extra) {
        return OR.href('library/') + OR.qs(Object.assign({ tab: tab }, extra || {}));
    };
    OR.trendingHref = function (params) { return OR.href('trending/') + OR.qs(params); };
    OR.subsHref = function () { return OR.href('subscriptions/'); };
    OR.aboutHref = function (hash) { return OR.href('about/') + (hash ? '#' + hash : ''); };

    /* ---------------------------------------------------------- catalog */
    OR.CHIPS = [
        { key: 'all', label: 'All', tint: '#6b3b1f', blurb: 'Everything on the Archive', q: 'mediatype:(movies)' },
        { key: 'films', label: 'Feature films', tint: '#7a2f22', blurb: 'Full-length features', q: 'mediatype:(movies) AND collection:(feature_films)' },
        { key: 'noir', label: 'Film noir', tint: '#2b2f3a', blurb: 'Shadows and smoke', q: 'mediatype:(movies) AND subject:("film noir")' },
        { key: 'scifi', label: 'Sci-fi & horror', tint: '#2f3b56', blurb: 'Space, monsters, futures', q: 'mediatype:(movies) AND collection:(SciFi_Horror)' },
        { key: 'animation', label: 'Animation', tint: '#4a6b2f', blurb: 'Cartoons and animation', q: 'mediatype:(movies) AND collection:(animationandcartoons)' },
        { key: 'silent', label: 'Silent films', tint: '#4a4038', blurb: 'Before sound', q: 'mediatype:(movies) AND collection:(silent_films)' },
        { key: 'comedy', label: 'Comedy', tint: '#7a5a1f', blurb: 'Bring on the laughs', q: 'mediatype:(movies) AND subject:(comedy)' },
        { key: 'documentary', label: 'Documentary', tint: '#2f5a52', blurb: 'True stories and the Prelinger archives', q: 'mediatype:(movies) AND (subject:(documentary) OR collection:(prelinger))' },
        { key: 'western', label: 'Westerns', tint: '#6b4a2a', blurb: 'Frontier tales', q: 'mediatype:(movies) AND subject:(western)' },
        { key: 'horror', label: 'Horror', tint: '#3a1f2a', blurb: 'Lights off', q: 'mediatype:(movies) AND subject:(horror)' },
        { key: 'shorts', label: 'Short films', tint: '#5a2f4a', blurb: 'Short and sharp', q: 'mediatype:(movies) AND collection:(short_films)' },
        { key: 'tv', label: 'Classic TV', tint: '#3b3b5a', blurb: 'Episodes from the vault', q: 'mediatype:(movies) AND collection:(classic_tv)' },
        { key: 'music', label: 'Music', tint: '#5a3b6b', blurb: 'Songs, albums and live sets', q: 'mediatype:(audio) AND collection:(audio_music) AND format:(MP3)' }
    ];

    /* The curated moving-image pool: every personalised query is built on top
       of this list so recommendations stay inside the Archive's film shelves. */
    OR.POPULAR_Q = 'mediatype:(movies) AND (collection:(feature_films) OR collection:(silent_films) OR collection:(SciFi_Horror) OR collection:(animationandcartoons) OR collection:(classic_tv) OR collection:(short_films))';
    OR.TOP_RATED_Q = OR.POPULAR_Q + ' AND avg_rating:[4.5 TO 5] AND num_reviews:[10 TO *]';

    OR.SHELVES = [
        { key: 'trending', title: 'Trending this week', q: OR.POPULAR_Q, sort: 'week desc', chip: 'all', blurb: 'Most watched films and shows on archive.org in the last seven days.' },
        { key: 'toprated', title: 'Top rated by viewers', q: OR.TOP_RATED_Q, sort: 'avg_rating desc', chip: 'all', blurb: 'Films rated 4.5 stars or more by at least ten Archive reviewers.' },
        { key: 'feature', title: 'Feature films', q: 'mediatype:(movies) AND collection:(feature_films)', sort: 'downloads desc', chip: 'films' },
        { key: 'noir', title: 'Film noir', q: 'mediatype:(movies) AND subject:("film noir")', sort: 'downloads desc', chip: 'noir' },
        { key: 'scifi', title: 'Sci-fi & horror', q: 'mediatype:(movies) AND collection:(SciFi_Horror)', sort: 'downloads desc', chip: 'scifi' },
        { key: 'animation', title: 'Animation & cartoons', q: 'mediatype:(movies) AND collection:(animationandcartoons)', sort: 'downloads desc', chip: 'animation' },
        { key: 'silent', title: 'Silent films', q: 'mediatype:(movies) AND collection:(silent_films)', sort: 'downloads desc', chip: 'silent' },
        { key: 'comedy', title: 'Comedy classics', q: 'mediatype:(movies) AND subject:(comedy)', sort: 'downloads desc', chip: 'comedy' },
        { key: 'western', title: 'Westerns', q: 'mediatype:(movies) AND subject:(western)', sort: 'downloads desc', chip: 'western' },
        { key: 'documentary', title: 'Documentary & Prelinger', q: 'mediatype:(movies) AND (subject:(documentary) OR collection:(prelinger))', sort: 'downloads desc', chip: 'documentary' },
        { key: 'shorts', title: 'Short films', q: 'mediatype:(movies) AND collection:(short_films)', sort: 'downloads desc', chip: 'shorts' },
        { key: 'tv', title: 'Classic television', q: 'mediatype:(movies) AND collection:(classic_tv)', sort: 'downloads desc', chip: 'tv' },
        { key: 'music', title: 'Music & audio', q: 'mediatype:(audio) AND collection:(audio_music) AND format:(MP3)', sort: 'downloads desc', chip: 'music' }
    ];

    OR.SORTS = {
        relevance: { label: 'Best match', value: '' },
        popular: { label: 'Most viewed', value: 'downloads desc' },
        trending: { label: 'Trending', value: 'week desc' },
        topRated: { label: 'Top rated', value: 'avg_rating desc' },
        newest: { label: 'Newest', value: 'date desc' },
        oldest: { label: 'Oldest', value: 'date asc' },
        az: { label: 'A–Z', value: 'titleSorter asc' }
    };

    OR.chip = function (key) {
        return OR.CHIPS.filter(function (c) { return c.key === key; })[0] || OR.CHIPS[0];
    };

    OR.sortValue = function (key) {
        return (OR.SORTS[key] || OR.SORTS.relevance).value;
    };

    /* ---------------------------------------------------------- text */
    OR.esc = function (value) {
        return String(value === undefined || value === null ? '' : value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    };

    OR.cleanHTML = function (value) {
        let text = String(value === undefined || value === null ? '' : value)
            .replace(/<br\s*\/?>/gi, '\n')
            .replace(/<\/(p|div|li|h\d)>/gi, '\n')
            .replace(/<[^>]*>/g, ' ')
            .replace(/&nbsp;/gi, ' ')
            .replace(/&amp;/gi, '&')
            .replace(/&quot;/gi, '"')
            .replace(/&#39;|&apos;/gi, "'")
            .replace(/&lt;/gi, '<')
            .replace(/&gt;/gi, '>')
            .replace(/&#(\d+);/g, function (m, code) { return String.fromCharCode(Number(code)); });
        return text.replace(/\r/g, '').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
    };

    OR.summarize = function (value, limit) {
        const text = OR.cleanHTML(value).replace(/\s+/g, ' ');
        const max = limit || 180;
        return text.length > max ? text.slice(0, max).replace(/\s+\S*$/, '') + '…' : text;
    };

    OR.fmtCount = function (value) {
        const n = Number(value) || 0;
        const trim = function (s) { return s.replace(/\.0$/, ''); };
        if (n >= 1e9) return trim((n / 1e9).toFixed(1)) + 'B';
        if (n >= 1e6) return trim((n / 1e6).toFixed(1)) + 'M';
        if (n >= 1e3) return trim((n / 1e3).toFixed(1)) + 'K';
        return String(n);
    };

    OR.fmtDur = function (seconds) {
        const total = Math.max(0, Math.round(Number(seconds) || 0));
        if (!total) return '';
        const h = Math.floor(total / 3600);
        const m = Math.floor((total % 3600) / 60);
        const s = total % 60;
        if (h > 0) return h + ':' + String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0');
        return m + ':' + String(s).padStart(2, '0');
    };

    OR.fmtDate = function (value) {
        if (!value) return '';
        const date = new Date(Array.isArray(value) ? value[0] : value);
        if (isNaN(date.getTime())) return String(value).slice(0, 10);
        return date.toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
    };

    OR.timeAgo = function (stamp) {
        const diff = Math.max(0, Date.now() - Number(stamp || 0));
        const minutes = Math.floor(diff / 60000);
        if (minutes < 1) return 'just now';
        if (minutes < 60) return minutes + ' min ago';
        const hours = Math.floor(minutes / 60);
        if (hours < 24) return hours + (hours === 1 ? ' hour ago' : ' hours ago');
        const days = Math.floor(hours / 24);
        if (days < 30) return days + (days === 1 ? ' day ago' : ' days ago');
        return new Date(Number(stamp)).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
    };

    OR.hue = function (name) {
        let hash = 0;
        String(name || '').split('').forEach(function (ch) { hash = (hash * 31 + ch.charCodeAt(0)) % 360; });
        return hash;
    };

    OR.initial = function (name) {
        return (String(name || '?').trim().charAt(0) || '?').toUpperCase();
    };

    OR.escapeLucene = function (value) {
        return String(value || '').replace(/["'()\[\]{}:]/g, ' ').replace(/\s+/g, ' ').trim();
    };

    OR.identifierFromUrl = function (value) {
        const text = String(value || '').trim();
        if (!text) return null;

        let url;
        try {
            url = new URL(/^https?:\/\//i.test(text) ? text : 'https://' + text);
        } catch (error) {
            return null;
        }

        const host = url.hostname.toLowerCase();
        if (host !== 'archive.org' && !host.endsWith('.archive.org')) return null;

        let path;
        try {
            path = decodeURIComponent(url.pathname).replace(/\/+/, '/');
        } catch (error) {
            path = url.pathname;
        }

        let id = '';
        const image = path.match(/^\/services\/img\/([^/]+)/i);
        const item = path.match(/(?:^|\/)(?:\d+\/)?items\/([^/]+)/i);
        const direct = path.match(/^\/(?:details|download|embed|metadata|stream)\/([^/]+)/i);
        if (image) id = image[1];
        else if (item) id = item[1];
        else if (direct) id = direct[1];
        else {
            id = url.searchParams.get('identifier') || url.searchParams.get('id') || '';
        }

        id = String(id || '').trim();
        if (!id || id.length > 120) return null;
        if (!/^[A-Za-z0-9._-]+$/.test(id)) return null;
        return id;
    };

    OR.parseLength = function (raw) {
        if (raw === undefined || raw === null || raw === '') return 0;
        const text = String(raw).trim();
        if (text.indexOf(':') > -1) {
            let total = 0;
            const parts = text.split(':');
            for (let i = 0; i < parts.length; i += 1) {
                const n = parseFloat(parts[i]);
                if (!isFinite(n)) return 0;
                total = total * 60 + n;
            }
            return Math.round(total);
        }
        const seconds = parseFloat(text);
        return isFinite(seconds) ? Math.round(seconds) : 0;
    };

    OR.toList = function (value) {
        if (Array.isArray(value)) return value.map(function (v) { return String(v).trim(); }).filter(Boolean);
        if (value === undefined || value === null) return [];
        return String(value).split(',').map(function (v) { return v.trim(); }).filter(Boolean);
    };

    /* Archive subjects often arrive as one entry such as "Comedy;Drama". */
    OR.splitSubjects = function (value) {
        return OR.toList(value).reduce(function (out, entry) {
            String(entry).split(';').forEach(function (part) {
                const clean = part.trim();
                if (clean) out.push(clean);
            });
            return out;
        }, []);
    };

    OR.first = function (value) {
        if (Array.isArray(value)) return value.filter(Boolean).join(', ');
        return value === undefined || value === null ? '' : String(value);
    };

    OR.yearOf = function (value) {
        const text = Array.isArray(value) ? value.join(' ') : String(value || '');
        const match = text.match(/\b(1[5-9]\d{2}|20\d{2})\b/);
        return match ? match[1] : '';
    };

    /* ---------------------------------------------------------- store */
    const Store = OR.Store = {
        get: function (name, fallback) {
            try {
                const raw = localStorage.getItem('or-' + name);
                if (raw === null) return fallback;
                const parsed = JSON.parse(raw);
                return parsed === null || parsed === undefined ? fallback : parsed;
            } catch (error) {
                return fallback;
            }
        },
        set: function (name, value) {
            try { localStorage.setItem('or-' + name, JSON.stringify(value)); } catch (error) { /* private mode */ }
        },
        remove: function (name) {
            try { localStorage.removeItem('or-' + name); } catch (error) { /* ignore */ }
        },
        prefs: function () {
            return Object.assign({ theme: 'system', autoplay: true, resume: true, hqThumbs: true, adultFilter: true }, this.get('prefs', {}));
        },
        pref: function (name, value) {
            if (value === undefined) return this.prefs()[name];
            const prefs = this.prefs();
            prefs[name] = value;
            this.set('prefs', prefs);
        },

        searches: function () { return this.get('searches', []); },
        addSearch: function (term) {
            const text = String(term || '').trim();
            if (!text) return;
            const list = this.searches().filter(function (item) { return item.toLowerCase() !== text.toLowerCase(); });
            list.unshift(text);
            this.set('searches', list.slice(0, 12));
        },
        removeSearch: function (term) {
            this.set('searches', this.searches().filter(function (item) { return item !== term; }));
        },
        clearSearches: function () { this.set('searches', []); },

        history: function () { return this.get('history', []); },
        remembered: function (id) {
            return this.history().filter(function (item) { return item.id === id; })[0] || null;
        },
        remember: function (video, position, duration) {
            if (!video || !video.id) return;
            const list = this.history().filter(function (item) { return item.id !== video.id; });
            const entry = this.snapshot(video);
            entry.at = Date.now();
            entry.pos = Math.max(0, Number(position) || 0);
            entry.dur = Math.max(0, Number(duration) || Number(video.dur) || 0);
            list.unshift(entry);
            this.set('history', list.slice(0, 200));
        },
        forget: function (id) {
            this.set('history', this.history().filter(function (item) { return item.id !== id; }));
        },
        clearHistory: function () { this.set('history', []); },

        liked: function () { return this.get('liked', []); },
        isLiked: function (id) {
            return this.liked().some(function (item) { return item.id === id; });
        },
        toggleLike: function (video) {
            const exists = this.isLiked(video.id);
            if (exists) {
                this.set('liked', this.liked().filter(function (item) { return item.id !== video.id; }));
                return false;
            }
            const list = this.liked();
            list.unshift(Object.assign(this.snapshot(video), { at: Date.now() }));
            this.set('liked', list.slice(0, 500));
            return true;
        },

        later: function () { return this.get('later', []); },
        isLater: function (id) {
            return this.later().some(function (item) { return item.id === id; });
        },
        toggleLater: function (video) {
            const exists = this.isLater(video.id);
            if (exists) {
                this.set('later', this.later().filter(function (item) { return item.id !== video.id; }));
                return false;
            }
            const list = this.later();
            list.unshift(Object.assign(this.snapshot(video), { at: Date.now() }));
            this.set('later', list.slice(0, 500));
            return true;
        },

        playlists: function () { return this.get('playlists', []); },
        playlist: function (id) {
            return this.playlists().filter(function (list) { return list.id === id; })[0] || null;
        },
        createPlaylist: function (name) {
            const title = String(name || '').trim() || 'New playlist';
            const playlist = { id: 'pl_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5), name: title, createdAt: Date.now(), items: [] };
            const all = this.playlists();
            all.unshift(playlist);
            this.set('playlists', all);
            return playlist;
        },
        renamePlaylist: function (id, name) {
            const title = String(name || '').trim();
            if (!title) return;
            this.set('playlists', this.playlists().map(function (list) {
                return list.id === id ? Object.assign({}, list, { name: title }) : list;
            }));
        },
        deletePlaylist: function (id) {
            this.set('playlists', this.playlists().filter(function (list) { return list.id !== id; }));
        },
        inPlaylist: function (id, videoId) {
            const playlist = this.playlist(id);
            return !!playlist && playlist.items.some(function (item) { return item.id === videoId; });
        },
        toggleInPlaylist: function (id, video) {
            const playlist = this.playlist(id);
            if (!playlist) return false;
            let has = false;
            const items = playlist.items.filter(function (item) {
                if (item.id === video.id) { has = true; return false; }
                return true;
            });
            if (!has) items.push(this.snapshot(video));
            this.set('playlists', this.playlists().map(function (list) {
                return list.id === id ? Object.assign({}, list, { items: items }) : list;
            }));
            return !has;
        },
        removeFromPlaylist: function (id, videoId) {
            this.set('playlists', this.playlists().map(function (list) {
                if (list.id !== id) return list;
                return Object.assign({}, list, { items: list.items.filter(function (item) { return item.id !== videoId; }) });
            }));
        },

        subs: function () { return this.get('subs', []); },
        isSub: function (creator) {
            const name = String(creator || '').toLowerCase();
            return this.subs().some(function (item) { return item.creator.toLowerCase() === name; });
        },
        toggleSub: function (video) {
            const name = String(video.creator || '').trim();
            if (!name) return false;
            if (this.isSub(name)) {
                this.set('subs', this.subs().filter(function (item) { return item.creator.toLowerCase() !== name.toLowerCase(); }));
                return false;
            }
            const list = this.subs();
            list.unshift({ creator: name, art: video.art || '', at: Date.now() });
            this.set('subs', list);
            return true;
        },

        dismissed: function () { return this.get('dismissed', []); },
        isDismissed: function (id) {
            return this.dismissed().some(function (entry) { return entry.id === id; });
        },
        dismiss: function (video) {
            const id = String((video && video.id) || '');
            if (!id) return null;
            const entry = {
                id: id,
                title: video.title || id,
                creator: video.creator || 'Internet Archive',
                subjects: (Array.isArray(video.subjects) ? video.subjects : []).slice(0, 12),
                collections: (Array.isArray(video.collections) ? video.collections : []).slice(0, 6),
                at: Date.now()
            };
            const list = this.dismissed().filter(function (item) { return item.id !== id; });
            list.unshift(entry);
            this.set('dismissed', list.slice(0, 60));
            return entry;
        },
        undismiss: function (id) {
            this.set('dismissed', this.dismissed().filter(function (item) { return item.id !== id; }));
        },

        snapshot: function (video) {
            return {
                id: video.id,
                title: video.title || video.id,
                creator: video.creator || 'Internet Archive',
                art: video.art || '',
                dur: Number(video.dur || video.runtime) || 0,
                year: video.year || '',
                downloads: Number(video.downloads) || 0,
                subjects: (Array.isArray(video.subjects) ? video.subjects : []).slice(0, 8),
                collections: (Array.isArray(video.collections) ? video.collections : []).slice(0, 4),
                mediatype: video.mediatype || ''
            };
        },

        /* Resolved high-quality thumbnail sources, keyed by identifier.
           A missing entry means "ask the Archive again". */
        thumb: function (id) {
            const map = this.get('thumbs', {});
            const entry = map[id];
            if (!entry) return null;
            if (Date.now() - (Number(entry.at) || 0) > 7 * 24 * 60 * 60 * 1000) return null;
            return entry;
        },
        setThumb: function (id, entry) {
            const map = this.get('thumbs', {});
            map[id] = Object.assign({ at: Date.now() }, entry);
            const keys = Object.keys(map);
            if (keys.length > 600) {
                keys.sort(function (a, b) { return (Number(map[a].at) || 0) - (Number(map[b].at) || 0); });
                keys.slice(0, keys.length - 450).forEach(function (key) { delete map[key]; });
            }
            this.set('thumbs', map);
        },

        exportAll: function () {
            return {
                app: 'XPDevs Videos',
                version: 1,
                exportedAt: new Date().toISOString(),
                prefs: this.prefs(),
                searches: this.searches(),
                history: this.history(),
                liked: this.liked(),
                later: this.later(),
                playlists: this.playlists(),
                subscriptions: this.subs(),
                dismissed: this.dismissed()
            };
        },
        clearAll: function () {
            try {
                Object.keys(localStorage).forEach(function (key) {
                    if (key.indexOf('or-') === 0) localStorage.removeItem(key);
                });
            } catch (error) { /* ignore */ }
        }
    };

    /* ---------------------------------------------------------- adult filter */
    /* Optional local filter for sex, nudity and porn. It reads only metadata the
       Archive already returns (title, subjects, collections, description and
       creator). User favourite collections (fav-*) are ignored because anyone
       can name them. The word lists live in this file and nothing is sent
       anywhere. It is a heuristic: it can hide an innocent title that uses one
       of these words, and it can miss an item whose metadata says nothing. */
    const Safe = OR.Safe = (function () {
        function pad(value) {
            return ' ' + String(value || '').toLowerCase().normalize('NFKD')
                .replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim() + ' ';
        }

        function tokens(value) {
            const text = pad(value).trim();
            return text ? text.split(' ') : [];
        }

        /* Words that mean adult content or strong profanity wherever they appear. */
        const STRONG = new Set([
            'porn', 'porno', 'pornos', 'pornography', 'pornographic', 'pornhub', 'xvideos', 'xnxx', 'xhamster', 'brazzers', 'onlyfans',
            'xxx', 'xxxx', 'hentai', 'nsfw', 'blowjob', 'blowjobs', 'handjob', 'handjobs', 'cumshot', 'cumshots', 'creampie', 'creampies',
            'gangbang', 'gangbangs', 'threesome', 'threesomes', 'foursome', 'foursomes', 'milf', 'milfs', 'dildo', 'dildos', 'bdsm',
            'upskirt', 'upskirts', 'pornstar', 'pornstars', 'camgirl', 'camgirls', 'fuck', 'fucks', 'fucked', 'fucker', 'fuckers', 'fucking',
            'motherfucker', 'motherfuckers', 'motherfucking', 'cunt', 'cunts', 'pussy', 'pussies', 'whore', 'whores', 'slut', 'sluts',
            'twat', 'twats', 'wank', 'wanks', 'wanking', 'jackoff', 'shemale', 'shemales', 'orgy', 'orgies', 'masturbation',
            'masturbating', 'masturbate', 'masturbates', 'orgasm', 'orgasms', 'squirting', 'gangrape'
        ]);

        const STRONG_PHRASES = [
            'sex tape', 'sex tapes', 'sex video', 'sex videos', 'sex clip', 'sex clips', 'sex party', 'sex toy', 'sex toys', 'sex doll',
            'sex dolls', 'sex show', 'sex scene', 'sex scenes', 'nude girls', 'naked girls', 'nude women', 'naked women', 'nude beach',
            'naked beach', 'nude scene', 'nude scenes', 'strip club', 'strip clubs', 'strip tease', 'striptease', 'lap dance', 'lap dances',
            'peep show', 'peep shows', 'adult film', 'adult films', 'adult movie', 'adult movies', 'adult video', 'adult videos',
            'adult content', 'adult entertainment', 'adults only', 'adult only', 'hardcore porn', 'soft porn', 'softcore porn', 'gay porn',
            'lesbian porn', 'teen porn', 'porn film', 'porn films', 'porn video', 'porn videos', 'porn movie', 'porn movies',
            'porn collection', 'porn star', 'porn stars', 'blue film', 'blue movies', 'skin flick', 'skin flicks', 'jerk off', 'jack off',
            'cum shot', 'cum shots', 'golden shower', 'gang bang', 'dirty movie', 'dirty movies'
        ];

        /* Sex and nudity words. Clear enough to block in a title, subject or
           collection, and two of them in one description count as a clue. */
        const TOPIC = new Set([
            'sex', 'sexual', 'sexuality', 'sexually', 'sexy', 'sexo', 'sexe', 'sexploitation', 'sexploition', 'sexploit', 'sexting',
            'sexuell', 'sexuelle', 'sexuel', 'erotic', 'erotica', 'erotically', 'erotik', 'erotique', 'eroticism', 'erotisch', 'erotische',
            'nude', 'nudes', 'nudity', 'nudist', 'nudists', 'nudism', 'nudie', 'nudies', 'naturist', 'naturists', 'naturism', 'naturisme',
            'naturiste', 'nudiste', 'nudistes', 'nackt', 'nackte', 'desnuda', 'desnudo', 'desnudas', 'topless', 'lingerie', 'stripper',
            'strippers', 'stripping', 'striptease', 'fetish', 'fetishes', 'fetishism', 'bondage', 'sadism', 'masochism',
            'sadomasochism', 'swinger', 'swingers', 'playboy', 'playmate', 'playmates', 'peepshow', 'peeping', 'voyeur', 'voyeurism',
            'exhibitionism', 'camgirl', 'camgirls'
        ]);

        /* Words that signal adult content in a subject or collection, but are
           too common in ordinary titles (Young Adult, Swinging on a Star). */
        const SUBJECT_ONLY = new Set([
            'adult', 'adults', 'adultfilm', 'adultfilms', 'adultvhs', 'adultcdrom', 'adultcdroms', 'adultvideo', 'adultvideos',
            'adultdvd', 'adultdvds', 'adultcontent', 'explicit', 'mature', 'swinging', 'callgirl', 'callgirls', 'burlesque',
            'nudefilms', 'nudistfilm', 'nudistfilms'
        ]);

        /* Extra words that make "naked" in a title adult (Naked Girls, Naked Yoga)
           while classic titles such as Naked City and The Naked Spur stay. */
        const COMPANION = new Set([
            'girl', 'girls', 'woman', 'women', 'teen', 'teens', 'hot', 'hottest', 'wild', 'party', 'partying', 'beach', 'wife', 'wives',
            'couple', 'couples', 'lesbian', 'lesbians', 'gay', 'amateur', 'amateurs', 'college', 'babe', 'babes', 'virgin', 'virgins',
            'exercise', 'workout', 'aerobics', 'yoga', 'massage', 'shower', 'pool', 'dance', 'dancing', 'dorm', 'sorority', 'housewife',
            'housewives', 'dancer', 'dancers', 'attraction', 'news'
        ]);

        const GUARDED = new Set(['naked']);

        function hasAny(set, list) {
            for (let i = 0; i < list.length; i += 1) if (set.has(list[i])) return true;
            return false;
        }

        function hasPhrase(padded, phrases) {
            for (let i = 0; i < phrases.length; i += 1) if (padded.indexOf(' ' + phrases[i] + ' ') > -1) return true;
            return false;
        }

        function topicWords(list) {
            return new Set(list.filter(function (word) { return TOPIC.has(word) || SUBJECT_ONLY.has(word); }));
        }

        function isAdult(item) {
            if (!item) return false;
            const rawSubjects = (Array.isArray(item.subjects) ? item.subjects : []).join(' ; ');
            /* fav-* collections are user favourites with arbitrary names like fav-fuck. */
            const rawCollections = (Array.isArray(item.collections) ? item.collections : []).filter(function (name) {
                return !/^fav-/i.test(String(name || '').trim());
            }).join(' ');
            const rawDesc = String(item.desc || '').slice(0, 800);
            const rawCreator = String(item.creator || '');

            const titleText = pad(item.title);
            const subjectText = pad(rawSubjects);
            const collectionText = pad(rawCollections);
            const descText = pad(rawDesc);
            const title = tokens(item.title);
            const subject = tokens(rawSubjects);
            const collection = tokens(rawCollections);
            const desc = tokens(rawDesc);
            const creator = tokens(rawCreator);

            const fields = [titleText, subjectText, collectionText, descText, pad(rawCreator)];
            for (let i = 0; i < fields.length; i += 1) {
                if (hasPhrase(fields[i], STRONG_PHRASES)) return true;
            }
            if (hasAny(STRONG, title) || hasAny(STRONG, subject) || hasAny(STRONG, collection) || hasAny(STRONG, desc) || hasAny(STRONG, creator)) return true;

            /* Subjects and collections are the most reliable signal. */
            if (hasAny(TOPIC, subject) || hasAny(SUBJECT_ONLY, subject) || hasAny(TOPIC, collection) || hasAny(SUBJECT_ONLY, collection)) return true;

            /* Titles: topic words block on their own; "naked" needs another clue. */
            if (hasAny(TOPIC, title)) return true;
            if (title.some(function (word) { return GUARDED.has(word); }) && hasAny(COMPANION, title)) return true;

            /* Descriptions: two different topic words in one description is a
               strong hint; a single one can be innocent plot text. */
            return topicWords(desc).size >= 2;
        }

        function enabled() {
            return Store.prefs().adultFilter !== false;
        }

        function filter(list) {
            const source = Array.isArray(list) ? list : [];
            if (!enabled()) return source.slice();
            return source.filter(function (item) { return !isAdult(item); });
        }

        return { isAdult: isAdult, enabled: enabled, filter: filter };
    })();

    /* ---------------------------------------------------------- archive */
    const IA = OR.IA = (function () {
        const BASE = 'https://archive.org';
        const FIELDS = ['identifier', 'title', 'creator', 'year', 'date', 'downloads', 'week', 'avg_rating', 'num_reviews', 'subject', 'collection', 'description', 'runtime', 'item_size', 'licenseurl', 'mediatype'];
        const cache = new Map();
        const inflight = new Map();
        const WINDOW = 5 * 60 * 1000;

        const sleep = function (ms) { return new Promise(function (resolve) { setTimeout(resolve, ms); }); };

        async function getJSON(url) {
            const hit = cache.get(url);
            if (hit && Date.now() - hit.at < WINDOW) return hit.data;
            if (inflight.has(url)) return inflight.get(url);

            const task = (async function () {
                let lastError = null;
                for (let attempt = 0; attempt < 3; attempt += 1) {
                    const controller = new AbortController();
                    const timer = setTimeout(function () { controller.abort(); }, 20000);
                    try {
                        const response = await fetch(url, { signal: controller.signal, headers: { Accept: 'application/json' } });
                        clearTimeout(timer);
                        if (!response.ok) throw new Error('The Archive answered HTTP ' + response.status);
                        const data = await response.json();
                        if (cache.size > 160) cache.clear();
                        cache.set(url, { at: Date.now(), data: data });
                        return data;
                    } catch (error) {
                        clearTimeout(timer);
                        lastError = error;
                        if (attempt < 2) await sleep(450 * (attempt + 1));
                    }
                }
                throw lastError || new Error('The Archive did not answer');
            })();

            inflight.set(url, task);
            try { return await task; } finally { inflight.delete(url); }
        }

        function normalize(doc) {
            const id = String(doc.identifier || '');
            const collections = OR.toList(doc.collection);
            const subjects = OR.splitSubjects(doc.subject);
            const creator = OR.first(doc.creator).trim() || 'Internet Archive';
            return {
                id: id,
                title: OR.cleanHTML(OR.first(doc.title)) || id,
                creator: creator,
                year: OR.yearOf(doc.year) || OR.yearOf(doc.date),
                date: OR.first(doc.date),
                downloads: Number(doc.downloads) || 0,
                week: Number(doc.week) || 0,
                rating: Number(doc.avg_rating) || 0,
                ratingCount: Number(doc.num_reviews) || 0,
                art: art(id),
                desc: OR.cleanHTML(OR.first(doc.description)),
                subjects: subjects,
                collections: collections,
                runtime: OR.parseLength(doc.runtime),
                mediatype: OR.first(doc.mediatype)
            };
        }

        async function search(options) {
            const opts = options || {};
            const params = new URLSearchParams();
            params.set('q', opts.q || 'mediatype:(movies)');
            params.set('rows', String(opts.rows || 20));
            params.set('page', String(opts.page || 1));
            params.set('output', 'json');
            FIELDS.forEach(function (field) { params.append('fl[]', field); });
            if (opts.sort) params.append('sort[]', opts.sort);

            const started = performance.now();
            const data = await getJSON(BASE + '/advancedsearch.php?' + params.toString());
            const response = (data && data.response) || {};
            return {
                docs: (response.docs || []).map(normalize).filter(function (item) { return item.id; }),
                total: Number(response.numFound) || 0,
                ms: performance.now() - started
            };
        }

        function pickAudio(files) {
            const score = function (format) {
                const f = String(format || '').toLowerCase();
                if (f.indexOf('vbr mp3') > -1) return 0;
                if (f === 'mp3') return 1;
                if (f.indexOf('mp3') > -1) return 2;
                if (f.indexOf('ogg') > -1) return 3;
                if (f.indexOf('m4a') > -1 || f.indexOf('aac') > -1) return 4;
                if (f.indexOf('wav') > -1) return 5;
                return 9;
            };
            return (files || []).filter(function (file) {
                return file && file.name && /\.(mp3|m4a|aac|ogg|oga|opus|wav)$/i.test(file.name);
            }).map(function (file) {
                return {
                    name: file.name,
                    format: file.format || '',
                    size: Number(file.size) || 0,
                    length: OR.parseLength(file.length),
                    score: score(file.format)
                };
            }).sort(function (a, b) {
                return a.score - b.score || b.size - a.size;
            })[0] || null;
        }

        function pickVideo(files) {
            const score = function (format) {
                const f = String(format || '').toLowerCase();
                if (f.indexOf('h.264 ia') > -1) return 0;
                if (f === 'h.264') return 1;
                if (f === 'mpeg4') return 2;
                if (f.indexOf('512kb mpeg4') > -1) return 3;
                if (f.indexOf('256kb mpeg4') > -1) return 4;
                if (f.indexOf('webm') > -1) return 5;
                return 8;
            };
            return (files || []).filter(function (file) {
                return file && file.name && /\.(mp4|m4v|webm)$/i.test(file.name);
            }).map(function (file) {
                return {
                    name: file.name,
                    format: file.format || '',
                    size: Number(file.size) || 0,
                    height: parseInt(file.height, 10) || 0,
                    length: OR.parseLength(file.length),
                    score: score(file.format)
                };
            }).sort(function (a, b) {
                return a.score - b.score || b.height - a.height || b.size - a.size;
            })[0] || null;
        }

        async function metadata(id) {
            const data = await getJSON(BASE + '/metadata/' + encodeURIComponent(id));
            const meta = (data && data.metadata) || {};
            const files = (data && data.files) || [];
            if (!data || (!data.metadata && !files.length)) throw new Error('This item is not in the Archive any more.');

            const video = pickVideo(files);
            const audio = pickAudio(files);
            const media = video || audio;
            const identifier = String(meta.identifier || id);
            return {
                id: identifier,
                title: OR.cleanHTML(OR.first(meta.title)) || identifier,
                creator: OR.first(meta.creator).trim() || 'Internet Archive',
                year: OR.yearOf(meta.year) || OR.yearOf(meta.date),
                date: OR.first(meta.publicdate) || OR.first(meta.date),
                desc: OR.cleanHTML(OR.first(meta.description)),
                subjects: OR.splitSubjects(meta.subject),
                collections: OR.toList(meta.collection),
                license: OR.first(meta.licenseurl),
                runtime: media ? media.length : 0,
                video: video,
                audio: audio,
                kind: video ? 'video' : (audio ? 'audio' : 'embed'),
                reviews: Array.isArray(data.reviews) ? data.reviews : [],
                files: files,
                fileCount: files.length,
                embed: BASE + '/embed/' + encodeURIComponent(identifier),
                art: art(identifier),
            };
        }

        async function lookup(id) {
            const escaped = OR.escapeLucene(id);
            if (!escaped) return null;
            try {
                const result = await search({ q: 'identifier:("' + escaped + '")', rows: 1 });
                return result.docs[0] || null;
            } catch (error) {
                return null;
            }
        }

        function art(id) {
            return BASE + '/services/img/' + encodeURIComponent(id);
        }

        function fileURL(id, name) {
            const item = String(id).split('/').map(encodeURIComponent).join('/');
            const file = String(name).split('/').map(encodeURIComponent).join('/');
            return BASE + '/download/' + item + '/' + file;
        }

        function detailsURL(id) {
            return BASE + '/details/' + encodeURIComponent(id);
        }

        function buildQuery(state) {
            const chip = OR.chip(state.chip || 'all');
            const parts = [chip.q];
            const text = OR.escapeLucene(state.q);
            if (text) parts.push('(title:(' + text + ') OR creator:(' + text + ') OR subject:(' + text + '))');
            if (state.collection) parts.push('collection:(' + OR.escapeLucene(state.collection) + ')');
            if (state.creator) parts.push('creator:(' + OR.escapeLucene(state.creator) + ')');

            const from = String(state.from || '').replace(/\D/g, '').slice(0, 4);
            const to = String(state.to || '').replace(/\D/g, '').slice(0, 4);
            if (from && to) parts.push('year:[' + from + ' TO ' + to + ']');
            else if (from) parts.push('year:[' + from + ' TO 2100]');
            else if (to) parts.push('year:[1000 TO ' + to + ']');
            if (state.sort === 'topRated') parts.push('avg_rating:[4.5 TO 5] AND num_reviews:[10 TO *]');
            return parts.join(' AND ');
        }

        return {
            BASE: BASE,
            search: search,
            metadata: metadata,
            lookup: lookup,
            art: art,
            fileURL: fileURL,
            detailsURL: detailsURL,
            buildQuery: buildQuery
        };
    })();

    /* ---------------------------------------------------------- ranking */
    const STOP = ['the', 'a', 'an', 'of', 'and', 'or', 'to', 'in', 'on', 'for', 'with', 'at', 'by', 'from', 'is', 'it', 'this', 'that'];

    function tokens(value) {
        return String(value || '').toLowerCase().normalize('NFKD')
            .replace(/[\u0300-\u036f]/g, '')
            .split(/[^a-z0-9]+/)
            .filter(function (token) {
                if (!token) return false;
                if (/^\d+$/.test(token)) return true;
                return token.length > 1 && STOP.indexOf(token) === -1;
            });
    }

    function oneEdit(a, b) {
        if (a === b) return true;
        if (a.length < 4 || b.length < 4) return false;
        if (Math.abs(a.length - b.length) > 1) return false;
        if (a.length === b.length) {
            let diff = 0;
            for (let i = 0; i < a.length; i += 1) {
                if (a[i] !== b[i]) {
                    diff += 1;
                    if (diff > 1) return false;
                }
            }
            return true;
        }
        const shorter = a.length < b.length ? a : b;
        const longer = a.length < b.length ? b : a;
        let i = 0;
        let j = 0;
        let skipped = false;
        while (i < shorter.length && j < longer.length) {
            if (shorter[i] === longer[j]) { i += 1; j += 1; continue; }
            if (skipped) return false;
            skipped = true;
            j += 1;
        }
        return true;
    }

    const Rank = OR.Rank = {
        terms: tokens,
        close: oneEdit,

        score: function (item, terms) {
            if (!terms.length) return 0;
            const title = tokens(item.title);
            const creator = tokens(item.creator);
            const subjects = tokens((item.subjects || []).join(' '));
            let score = 0;
            terms.forEach(function (term) {
                if (title.indexOf(term) > -1) score += 42;
                else if (title.some(function (token) { return token.indexOf(term) === 0; })) score += 34;
                else if (title.some(function (token) { return oneEdit(token, term); })) score += 18;
                else if (creator.indexOf(term) > -1) score += 42;
                else if (creator.some(function (token) { return token.indexOf(term) === 0; })) score += 30;
                else if (creator.some(function (token) { return oneEdit(token, term); })) score += 12;
                else if (subjects.indexOf(term) > -1) score += 8;
            });
            if (terms.length > 1 && title.join(' ').indexOf(terms.join(' ')) > -1) score += 30;
            /* Well-known, well-liked items settle ties and keep low-view uploads
               from jumping ahead of a classic that matches the same words. */
            const downloads = Number(item.downloads) || 0;
            const week = Number(item.week) || 0;
            score += Math.min(36, Math.log10(downloads + 1) * 11);
            score += Math.min(8, Math.log10(week + 1) * 2.5);
            if ((Number(item.ratingCount) || 0) >= 3) {
                score += Math.max(-8, Math.min(10, ((Number(item.rating) || 0) - 3) * 5));
            }
            return score;
        },

        ranked: function (list, query) {
            const terms = tokens(query);
            if (!terms.length || list.length < 2) return list;
            const scored = list.map(function (item) { return { item: item, score: Rank.score(item, terms) }; });
            if (!scored.some(function (entry) { return entry.score > 0; })) return list;
            return scored.sort(function (a, b) {
                return b.score - a.score || (b.item.downloads || 0) - (a.item.downloads || 0);
            }).map(function (entry) { return entry.item; });
        },

        /* Weighted rating: a film with 400 reviews at 4.8 beats a 5.0 with ten. */
        qualityScore: function (item) {
            const rating = Number(item.rating) || 0;
            const reviews = Number(item.ratingCount) || 0;
            if (rating <= 0 || reviews < 3) return 0;
            const weighted = (rating * reviews + 3.6 * 6) / (reviews + 6);
            return weighted + Math.min(0.35, Math.log10((Number(item.downloads) || 0) + 1) * 0.05);
        },

        byQuality: function (list) {
            return list.slice().sort(function (a, b) {
                return (Rank.qualityScore(b) - Rank.qualityScore(a)) || ((b.downloads || 0) - (a.downloads || 0));
            });
        },

        dedupe: function (list) {
            const seen = new Set();
            const keys = new Map();
            const out = [];
            list.forEach(function (item) {
                if (!item || !item.id || seen.has(item.id)) return;
                seen.add(item.id);
                const key = String(item.title || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().slice(0, 90) +
                    '|' + String(item.creator || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
                const previous = keys.get(key);
                if (!previous) {
                    keys.set(key, item);
                    out.push(item);
                    return;
                }
                if ((item.downloads || 0) > (previous.downloads || 0)) {
                    const index = out.indexOf(previous);
                    if (index > -1) out[index] = item;
                    keys.set(key, item);
                }
            });
            return out;
        }
    };

    /* ---------------------------------------------------------- recommendations */
    /* Transparent negative feedback, no model and no server:
       - the dismissed id is always hidden;
       - close matches share a creator plus a subject, two subjects,
         two title words, or one distinctive title/subject word. */
    const Rec = OR.Rec = (function () {
        const GENERIC = {
            movie: 1, movies: 1, film: 1, films: 1, video: 1, videos: 1,
            'feature film': 1, 'feature films': 1, 'short film': 1, 'short films': 1,
            archive: 1, 'internet archive': 1, 'public domain': 1, television: 1, tv: 1
        };
        const GENERIC_CREATORS = { 'internet archive': 1, archive: 1, unknown: 1 };

        function normalize(value) {
            return String(value || '').toLowerCase().normalize('NFKD')
                .replace(/[\u0300-\u036f]/g, '')
                .replace(/[^a-z0-9]+/g, ' ')
                .trim();
        }

        function specific(value) {
            const key = normalize(value);
            return key.length >= 3 && key.length <= 60 && !GENERIC[key];
        }

        function subjectsOf(video) {
            return new Set(OR.splitSubjects(video.subjects).map(normalize).filter(specific));
        }

        function titlesOf(video) {
            return new Set(Rank.terms(video.title).filter(function (token) {
                return token.length >= 3 && !/^\d+$/.test(token);
            }));
        }

        function overlap(left, right) {
            let count = 0;
            left.forEach(function (value) { if (right.has(value)) count += 1; });
            return count;
        }

        function mentions(title, term) {
            return normalize(title).replace(/ /g, '').indexOf(term) > -1;
        }

        function isBlocked(video, dismissed) {
            if (!video || !video.id) return false;
            const entries = dismissed || Store.dismissed();
            if (!entries.length) return false;
            const id = String(video.id);
            if (entries.some(function (entry) { return entry.id === id; })) return true;

            const creator = normalize(video.creator);
            const subjects = subjectsOf(video);
            const titles = titlesOf(video);

            return entries.some(function (entry) {
                const entrySubjects = new Set((Array.isArray(entry.subjects) ? entry.subjects : []).map(normalize).filter(specific));
                const entryTitles = new Set(Rank.terms(entry.title).filter(function (token) {
                    return token.length >= 3 && !/^\d+$/.test(token);
                }));
                const sharedSubjects = [...subjects].filter(function (value) { return entrySubjects.has(value); });
                const sharedTitles = [...titles].filter(function (value) { return entryTitles.has(value); });
                const sameCreator = !!creator && !GENERIC_CREATORS[creator] && creator === normalize(entry.creator);

                if (sharedTitles.length >= 2) return true;
                if (sharedTitles.some(function (value) { return value.length >= 6; })) return true;
                if (sameCreator && sharedSubjects.length >= 1) return true;
                if (sharedSubjects.length >= 2) return true;
                return sharedSubjects.some(function (value) {
                    return value.length >= 6 && (mentions(video.title, value) || mentions(entry.title, value));
                });
            });
        }

        function filter(list, options) {
            const opts = options || {};
            const entries = Store.dismissed();
            const source = list || [];
            if (!entries.length) return source.slice();
            if (opts.exactOnly) {
                return source.filter(function (item) {
                    return item && item.id && !entries.some(function (entry) { return entry.id === item.id; });
                });
            }
            return source.filter(function (item) { return !isBlocked(item, entries); });
        }

        /* Filter a raw Archive result into feed-ready picks: no duplicates,
           no dismissed items, no films already watched when asked, no duds,
           and no adult content while the adult content filter is on. */
        function clean(list, options) {
            const opts = options || {};
            const seen = opts.seen || new Set();
            const min = Number(opts.minDownloads) || 0;
            const watched = opts.skipWatched ? new Set(Store.history().map(function (entry) { return entry.id; })) : null;
            let out = Rank.dedupe(list || []).filter(function (item) {
                if (!item || !item.id) return false;
                if (seen.has(item.id)) return false;
                if (watched && watched.has(item.id)) return false;
                if ((Number(item.downloads) || 0) < min) return false;
                return true;
            });
            out = Safe.filter(out);
            if (!opts.exactOnly) out = filter(out);
            else out = filter(out, { exactOnly: true });
            return opts.limit ? out.slice(0, opts.limit) : out;
        }

        return {
            normalize: normalize,
            subjects: subjectsOf,
            titles: titlesOf,
            isBlocked: isBlocked,
            filter: filter,
            clean: clean
        };
    })();

    /* ---------------------------------------------------------- feed */
    /* Turns local signals (history, likes, subscriptions, recent searches)
       into a plain list of Archive queries. Nothing here leaves the browser,
       and every query is still limited to the curated Archive film shelves. */
    const Feed = OR.Feed = (function () {
        const SKIP_SUBJECT = {
            movie: 1, movies: 1, film: 1, films: 1, video: 1, videos: 1, 'feature films': 1,
            'short films': 1, 'public domain': 1, 'internet archive': 1, tv: 1, television: 1,
            entertainment: 1, classic: 1, 'full movie': 1, color: 1, 'black and white': 1, sound: 1
        };

        function bump(map, key, by) {
            if (!key) return;
            map.set(key, (map.get(key) || 0) + (by || 1));
        }

        function top(map, count) {
            return Array.from(map.keys()).sort(function (a, b) {
                return (map.get(b) || 0) - (map.get(a) || 0);
            }).slice(0, count);
        }

        function taste() {
            /* With the adult filter on, adult items and search terms already in
               local history must not shape the feed, the hero line or the tags. */
            const history = Safe.filter(Store.history());
            const liked = Safe.filter(Store.liked());
            const subs = Store.subs();
            const searches = Safe.enabled()
                ? Store.searches().filter(function (term) { return !Safe.isAdult({ title: term }); })
                : Store.searches();
            const sources = history.slice(0, 30).concat(liked.slice(0, 20));
            const subjectCount = new Map();
            const creatorCount = new Map();
            const collectionCount = new Map();

            sources.forEach(function (video) {
                OR.splitSubjects(video.subjects).forEach(function (subject) {
                    const key = subject.trim();
                    const norm = Rec.normalize(key);
                    if (norm.length < 3 || norm.length > 46 || SKIP_SUBJECT[norm]) return;
                    bump(subjectCount, key, 1);
                });
                (Array.isArray(video.collections) ? video.collections : []).forEach(function (name) {
                    const key = String(name || '').trim();
                    if (!key || key.length > 36 || /^(fav-|moviesandfilms$|feature_films_unsorted$)/i.test(key)) return;
                    bump(collectionCount, key, 1);
                });
                const creator = String(video.creator || '').trim();
                if (creator && !/^internet archive$/i.test(creator)) bump(creatorCount, creator, 1);
            });
            subs.forEach(function (sub) {
                if (sub && sub.creator) bump(creatorCount, String(sub.creator).trim(), 3);
            });

            const keywords = searches.map(function (term) {
                return OR.escapeLucene(term);
            }).filter(function (term) {
                return term.length >= 3 && term.length <= 40;
            }).slice(0, 4);

            const firstTime = !history.length && !liked.length && !subs.length && !searches.length;
            return {
                firstTime: firstTime,
                subjects: top(subjectCount, 6),
                creators: top(creatorCount, 5),
                collections: top(collectionCount, 4).filter(function (name) { return /^[A-Za-z0-9_]+$/.test(name); }),
                keywords: keywords,
                history: history,
                liked: liked,
                subs: subs,
                lastWatched: history[0] || null
            };
        }

        function orClause(field, values, quoted) {
            return '(' + values.map(function (value) {
                return field + ':' + (quoted === false ? OR.escapeLucene(value) : '"' + OR.escapeLucene(value) + '"');
            }).join(' OR ') + ')';
        }

        /* An ordered plan of queries; the feed cycles through the list so each
           batch mixes personal picks with popular Archive content. */
        function plan(profile) {
            if (!profile || profile.firstTime) {
                return [
                    { q: OR.POPULAR_Q, sort: 'week desc', label: 'Popular today' },
                    { q: OR.POPULAR_Q, sort: 'downloads desc', label: 'Most watched' }
                ];
            }
            const out = [];
            if (profile.subjects.length) {
                const clause = orClause('subject', profile.subjects.slice(0, 4));
                out.push({ q: OR.POPULAR_Q + ' AND ' + clause, sort: 'downloads desc', label: 'More like ' + profile.subjects[0] });
                out.push({ q: OR.POPULAR_Q + ' AND ' + clause, sort: 'week desc', label: 'Trending in ' + profile.subjects[0] });
            }
            if (profile.collections.length) {
                out.push({ q: OR.POPULAR_Q + ' AND ' + orClause('collection', profile.collections.slice(0, 3)), sort: 'downloads desc', label: 'From collections you watch' });
            }
            if (profile.creators.length) {
                out.push({ q: OR.POPULAR_Q + ' AND ' + orClause('creator', profile.creators.slice(0, 4)), sort: 'downloads desc', label: 'From creators you follow' });
            }
            if (profile.keywords.length) {
                const clause = '(' + profile.keywords.slice(0, 3).map(function (term) {
                    return '(title:(' + term + ') OR subject:(' + term + '))';
                }).join(' OR ') + ')';
                out.push({ q: OR.POPULAR_Q + ' AND ' + clause, sort: 'downloads desc', label: 'Because you searched for ' + profile.keywords[0] });
            }
            out.push({ q: OR.POPULAR_Q, sort: 'week desc', label: 'Popular today' });
            out.push({ q: OR.POPULAR_Q, sort: 'downloads desc', label: 'Most watched' });
            return out;
        }

        /* Paged, deduplicated reader over a plan. `seen` is shared with the
           caller so cards never repeat across batches. Results left over from
           a page are buffered for the next call instead of being dropped. */
        function createLoader(descriptors, options) {
            const opts = options || {};
            const list = (descriptors && descriptors.length ? descriptors : [{ q: OR.POPULAR_Q, sort: 'week desc' }]).map(function (desc) {
                return Object.assign({ page: 0, maxPages: 10 }, desc);
            });
            const seen = opts.seen || new Set();
            const rows = opts.rows || 36;
            const pending = [];
            let cursor = 0;
            let dry = 0;

            async function next(want) {
                const target = want || 24;
                const out = [];
                let guard = 0;
                while (out.length < target) {
                    while (out.length < target && pending.length) out.push(pending.shift());
                    if (out.length >= target || guard >= 10 || dry >= list.length) break;
                    guard += 1;
                    const desc = list[cursor % list.length];
                    if (desc.page >= desc.maxPages) { cursor += 1; dry += 1; continue; }
                    desc.page += 1;
                    let result;
                    try {
                        result = await OR.IA.search({ q: desc.q, rows: rows, page: desc.page, sort: desc.sort });
                    } catch (error) {
                        if (out.length) break;
                        throw error;
                    }
                    const docs = OR.Rec.clean(result.docs, {
                        seen: seen,
                        skipWatched: opts.skipWatched,
                        minDownloads: opts.minDownloads != null ? opts.minDownloads : 150
                    });
                    docs.forEach(function (doc) {
                        seen.add(doc.id);
                        pending.push(doc);
                    });
                    if (!result.docs.length || desc.page * rows >= result.total) desc.page = desc.maxPages;
                    if (docs.length) dry = 0; else dry += 1;
                    cursor += 1;
                }
                return out;
            }

            return { next: next, done: function () { return dry >= list.length && !pending.length; } };
        }

        return {
            taste: taste,
            plan: plan,
            createLoader: createLoader
        };
    })();

})(window.OR);
