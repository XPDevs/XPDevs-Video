/* =====================================================================
   XPDevs Videos — core
   Paths, formatting, local storage, the archive.org client and the
   client-side rerank ported from XPDevs Music's search.
   ===================================================================== */
'use strict';

window.OR = window.OR || {};

(function (OR) {

    /* ---------------------------------------------------------- paths */
    const root = document.body ? (document.body.getAttribute('data-root') || '.') : '.';

    OR.href = function (path) { return root + '/' + path; };

    OR.qs = function (params) {
        const search = new URLSearchParams();
        Object.keys(params || {}).forEach(function (key) {
            const value = params[key];
            if (value !== undefined && value !== null && value !== '') search.set(key, value);
        });
        const text = search.toString();
        return text ? '?' + text : '';
    };

    OR.searchHref = function (params) { return OR.href('search/index.html') + OR.qs(params); };
    OR.watchHref = function (id, extra) {
        return OR.href('watch/index.html') + OR.qs(Object.assign({ id: id }, extra || {}));
    };
    OR.channelHref = function (creator) {
        return OR.href('channel/index.html') + OR.qs({ creator: creator });
    };
    OR.libraryHref = function (tab, extra) {
        return OR.href('library/index.html') + OR.qs(Object.assign({ tab: tab }, extra || {}));
    };

    /* ---------------------------------------------------------- catalog */
    OR.CHIPS = [
        { key: 'all', label: 'All', tint: '#6b3b1f', blurb: 'Everything on the Archive', q: 'mediatype:(movies)' },
        { key: 'films', label: 'Feature films', tint: '#7a2f22', blurb: 'Full-length features', q: 'mediatype:(movies) AND collection:(feature_films)' },
        { key: 'noir', label: 'Film noir', tint: '#2b2f3a', blurb: 'Shadows and smoke', q: 'mediatype:(movies) AND subject:("film noir")' },
        { key: 'scifi', label: 'Sci-fi & horror', tint: '#2f3b56', blurb: 'Space, monsters, futures', q: 'mediatype:(movies) AND collection:(SciFi_Horror)' },
        { key: 'animation', label: 'Animation', tint: '#4a6b2f', blurb: 'Cartoons and animation', q: 'mediatype:(movies) AND collection:(animationandcartoons)' },
        { key: 'silent', label: 'Silent films', tint: '#4a4038', blurb: 'Before sound', q: 'mediatype:(movies) AND collection:(silent_films)' },
        { key: 'comedy', label: 'Comedy', tint: '#7a5a1f', blurb: 'Bring on the laughs', q: 'mediatype:(movies) AND subject:(comedy)' },
        { key: 'documentary', label: 'Documentary', tint: '#2f5a52', blurb: 'The real world', q: 'mediatype:(movies) AND subject:(documentary)' },
        { key: 'shorts', label: 'Short films', tint: '#5a2f4a', blurb: 'Short and sharp', q: 'mediatype:(movies) AND collection:(short_films)' },
        { key: 'tv', label: 'Classic TV', tint: '#3b3b5a', blurb: 'Episodes from the vault', q: 'mediatype:(movies) AND collection:(classic_tv)' },
        { key: 'music', label: 'Music', tint: '#5a3b6b', blurb: 'Songs, albums and live sets', q: 'mediatype:(audio) AND collection:(audio_music) AND format:(MP3)' }
    ];

    OR.SHELVES = [
        { key: 'feature', title: 'Feature films', q: 'mediatype:(movies) AND collection:(feature_films)', sort: 'downloads desc', chip: 'films' },
        { key: 'noir', title: 'Film noir', q: 'mediatype:(movies) AND subject:("film noir")', sort: 'downloads desc', chip: 'noir' },
        { key: 'scifi', title: 'Sci-fi & horror', q: 'mediatype:(movies) AND collection:(SciFi_Horror)', sort: 'downloads desc', chip: 'scifi' },
        { key: 'animation', title: 'Animation & cartoons', q: 'mediatype:(movies) AND collection:(animationandcartoons)', sort: 'downloads desc', chip: 'animation' },
        { key: 'silent', title: 'Silent films', q: 'mediatype:(movies) AND collection:(silent_films)', sort: 'downloads desc', chip: 'silent' },
        { key: 'shorts', title: 'Short films', q: 'mediatype:(movies) AND collection:(short_films)', sort: 'downloads desc', chip: 'shorts' },
        { key: 'comedy', title: 'Comedy', q: 'mediatype:(movies) AND subject:(comedy)', sort: 'downloads desc', chip: 'comedy' },
        { key: 'tv', title: 'Classic television', q: 'mediatype:(movies) AND collection:(classic_tv)', sort: 'downloads desc', chip: 'tv' },
        { key: 'music', title: 'Music & audio', q: 'mediatype:(audio) AND collection:(audio_music) AND format:(MP3)', sort: 'downloads desc', chip: 'music' }
    ];

    OR.SORTS = {
        relevance: { label: 'Best match', value: '' },
        popular: { label: 'Most viewed', value: 'downloads desc' },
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
            return Object.assign({ theme: 'system', autoplay: true, resume: true }, this.get('prefs', {}));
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
                downloads: Number(video.downloads) || 0
            };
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

    /* ---------------------------------------------------------- archive */
    const IA = OR.IA = (function () {
        const BASE = 'https://archive.org';
        const FIELDS = ['identifier', 'title', 'creator', 'year', 'date', 'downloads', 'subject', 'collection', 'description', 'runtime', 'item_size', 'licenseurl', 'mediatype'];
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
            const subjects = OR.toList(doc.subject);
            const creator = OR.first(doc.creator).trim() || 'Internet Archive';
            return {
                id: id,
                title: OR.cleanHTML(OR.first(doc.title)) || id,
                creator: creator,
                year: OR.yearOf(doc.year) || OR.yearOf(doc.date),
                date: OR.first(doc.date),
                downloads: Number(doc.downloads) || 0,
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
                subjects: OR.toList(meta.subject),
                collections: OR.toList(meta.collection),
                license: OR.first(meta.licenseurl),
                runtime: media ? media.length : 0,
                video: video,
                audio: audio,
                kind: video ? 'video' : (audio ? 'audio' : 'embed'),
                reviews: Array.isArray(data.reviews) ? data.reviews : [],
                files: files.length,
                embed: BASE + '/embed/' + encodeURIComponent(identifier),
                art: art(identifier)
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
            let score = 0;
            terms.forEach(function (term) {
                if (title.indexOf(term) > -1) score += 40;
                else if (title.some(function (token) { return token.indexOf(term) === 0; })) score += 26;
                else if (title.some(function (token) { return oneEdit(token, term); })) score += 16;
                else if (creator.indexOf(term) > -1) score += 18;
                else if (creator.some(function (token) { return oneEdit(token, term); })) score += 9;
            });
            if (terms.length > 1 && title.join(' ').indexOf(terms.join(' ')) > -1) score += 30;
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
            const values = Array.isArray(video.subjects) ? video.subjects : [];
            return new Set(values.map(normalize).filter(specific));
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

        return {
            normalize: normalize,
            subjects: subjectsOf,
            titles: titlesOf,
            isBlocked: isBlocked,
            filter: filter
        };
    })();

})(window.OR);
