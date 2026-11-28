/* =====================================================================
   XPDevs Videos — custom player
   DOM controls over the Archive's MP4 derivative. No native controls:
   scrubber with buffer, volume, speed, PiP, theatre, fullscreen and
   keyboard shortcuts (space/k, j/l, arrows, m, f, t, 0–9).
   ===================================================================== */
'use strict';

(function (OR) {

    const RATES = [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];

    function fmt(seconds) {
        return OR.fmtDur(seconds) || '0:00';
    }

    OR.Player = {
        create: function (host, options) {
            const opts = options || {};
            const item = opts.item || {};
            const prefs = OR.Store.prefs();
            const isAudio = opts.kind === 'audio';
            const mediaTag = isAudio ? 'audio' : 'video';
            const posterAttr = !isAudio && opts.poster ? ' poster="' + OR.esc(opts.poster) + '"' : '';
            const art = opts.poster || '';

            const audioStage = isAudio
                ? '<div class="pl-audio" id="plAudio" aria-hidden="true">' +
                    '<span class="pl-audio-bg"' + (art ? ' style="background-image:url(' + OR.esc(art) + ')"' : '') + '></span>' +
                    '<span class="pl-audio-veil"></span>' +
                    '<span class="pl-audio-art">' +
                        (art ? '<img src="' + OR.esc(art) + '" alt="" onerror="this.remove()">' : '') +
                        OR.icon('music', 42) +
                    '</span>' +
                    '<span class="pl-audio-meta">' +
                        '<span class="pl-audio-kicker">Now playing</span>' +
                        '<strong class="pl-audio-title">' + OR.esc(item.title || '') + '</strong>' +
                        '<span class="pl-audio-sub">' + OR.esc(item.creator || '') + '</span>' +
                    '</span>' +
                '</div>'
                : '';

            const previewVideo = isAudio
                ? ''
                : '<video class="pl-preview-video" id="plPreviewVideo" muted playsinline preload="metadata" src="' + OR.esc(opts.source) + '"></video>' +
                  '<canvas id="plPreviewCanvas" width="320" height="180"></canvas>';

            host.innerHTML =
                '<div class="player' + (isAudio ? ' audio-mode' : '') + '" id="plRoot">' +
                    '<' + mediaTag + ' id="plVideo" playsinline preload="metadata"' + posterAttr + ' src="' + OR.esc(opts.source) + '"></' + mediaTag + '>' +
                    '<div class="pl-top" aria-hidden="true">' +
                        '<div class="pl-top-text"><strong>' + OR.esc(item.title || '') + '</strong><span>' + OR.esc(item.creator || '') + '</span></div>' +
                    '</div>' +
                    audioStage +
                    '<div class="pl-preview' + (isAudio ? ' audio' : '') + '" id="plPreview" aria-hidden="true">' +
                        previewVideo +
                        (art ? '<img class="pl-preview-art" src="' + OR.esc(art) + '" alt="" onerror="this.remove()">' : '') +
                        '<span class="pl-preview-time" id="plPreviewTime">0:00</span>' +
                    '</div>' +
                    '<button class="pl-bigplay" id="plBigPlay" type="button" aria-label="Play">' + OR.icon('play', 30) + '</button>' +
                    '<div class="pl-loader" aria-hidden="true"></div>' +
                    '<div class="pl-error" role="alert">' +
                        '<strong>This file would not play here</strong>' +
                        '<p>The Archive may be busy, or this derivative may need a different browser.</p>' +
                        '<div class="pl-error-actions">' +
                            '<button type="button" id="plRetry">Try again</button>' +
                            '<button type="button" id="plFallback">Use Archive player</button>' +
                            '<a href="' + OR.esc(OR.IA.detailsURL(item.id)) + '" target="_blank" rel="noopener">Open on archive.org</a>' +
                        '</div>' +
                    '</div>' +
                    '<div class="pl-controls" id="plControls">' +
                        '<div class="pl-progress" id="plProgress" role="slider" tabindex="0" aria-label="Seek" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">' +
                            '<span class="pl-buffer" id="plBuffer"></span>' +
                            '<span class="pl-played" id="plPlayed"><span class="pl-knob"></span></span>' +
                            '<span class="pl-hover-time" id="plHover">0:00</span>' +
                        '</div>' +
                        '<div class="pl-row">' +
                            '<button class="pl-btn" type="button" data-act="toggle" id="plToggle" aria-label="Play">' + OR.icon('play', 22) + '</button>' +
                            (opts.hasQueue ? '<button class="pl-btn" type="button" data-act="prev" id="plPrev" aria-label="Previous in queue">' + OR.icon('skipBack', 20) + '</button>' : '') +
                            (opts.hasQueue ? '<button class="pl-btn" type="button" data-act="next" id="plNext" aria-label="Next in queue">' + OR.icon('skipForward', 20) + '</button>' : '') +
                            '<div class="pl-volume">' +
                                '<button class="pl-btn" type="button" data-act="mute" id="plMute" aria-label="Mute">' + OR.icon('volume', 20) + '</button>' +
                                '<input type="range" id="plVolume" min="0" max="1" step="0.05" value="1" aria-label="Volume">' +
                            '</div>' +
                            '<div class="pl-time"><span id="plCur">0:00</span><span class="pl-sep">/</span><span id="plDur">0:00</span></div>' +
                            '<div class="pl-spacer"></div>' +
                            '<button class="pl-speed" type="button" data-act="speed" id="plSpeed" aria-label="Playback speed">1x</button>' +
                            '<button class="pl-btn" type="button" data-act="pip" id="plPip" aria-label="Picture in picture">' + OR.icon('pip', 20) + '</button>' +
                            '<button class="pl-btn" type="button" data-act="theatre" id="plTheatre" aria-label="Theatre mode">' + OR.icon('theatre', 20) + '</button>' +
                            '<button class="pl-btn" type="button" data-act="fullscreen" id="plFull" aria-label="Fullscreen">' + OR.icon('expand', 20) + '</button>' +
                        '</div>' +
                    '</div>' +
                    '<div class="pl-menu" id="plMenu" role="menu" aria-label="Playback speed">' +
                        RATES.map(function (rate) {
                            return '<button type="button" role="menuitem" data-rate="' + rate + '">' + (rate === 1 ? 'Normal' : rate + 'x') +
                                '<span class="ico-wrap">' + OR.icon('check', 14) + '</span></button>';
                        }).join('') +
                    '</div>' +
                '</div>';

            const root = host.querySelector('#plRoot');
            const video = host.querySelector('#plVideo');
            const bigPlay = host.querySelector('#plBigPlay');
            const toggle = host.querySelector('#plToggle');
            const progress = host.querySelector('#plProgress');
            const played = host.querySelector('#plPlayed');
            const buffer = host.querySelector('#plBuffer');
            const hover = host.querySelector('#plHover');
            const cur = host.querySelector('#plCur');
            const dur = host.querySelector('#plDur');
            const muteBtn = host.querySelector('#plMute');
            const volume = host.querySelector('#plVolume');
            const speedBtn = host.querySelector('#plSpeed');
            const menu = host.querySelector('#plMenu');
            const theatreBtn = host.querySelector('#plTheatre');
            const fullBtn = host.querySelector('#plFull');
            const pipBtn = host.querySelector('#plPip');
            const prevBtn = host.querySelector('#plPrev');
            const nextBtn = host.querySelector('#plNext');
            const preview = host.querySelector('#plPreview');
            const previewTime = host.querySelector('#plPreviewTime');
            const previewVideoEl = host.querySelector('#plPreviewVideo');
            const previewCanvas = host.querySelector('#plPreviewCanvas');
            const previewCtx = previewCanvas && previewCanvas.getContext ? previewCanvas.getContext('2d') : null;

            let hideTimer = null;
            let dragging = false;
            let lastSave = 0;
            let rate = Number(prefs.rate) || 1;
            let started = false;
            let destroyed = false;
            let previewSeeking = false;
            let previewTarget = 0;
            let previewLastSeek = 0;

            function drawPreview() {
                if (!previewCtx || !previewVideoEl || previewVideoEl.readyState < 2) return;
                try {
                    const width = previewCanvas.width;
                    const height = previewCanvas.height;
                    const vw = previewVideoEl.videoWidth;
                    const vh = previewVideoEl.videoHeight;
                    if (!vw || !vh) return;
                    const scale = Math.max(width / vw, height / vh);
                    previewCtx.drawImage(previewVideoEl,
                        (width - vw * scale) / 2, (height - vh * scale) / 2,
                        vw * scale, vh * scale);
                    preview.classList.add('ready');
                } catch (error) { /* cross-origin frame: keep the poster */ }
            }

            function queuePreview(seconds) {
                previewTarget = seconds;
                if (!previewVideoEl || previewSeeking) return;
                const now = Date.now();
                if (now - previewLastSeek < 130) return;
                previewSeeking = true;
                previewLastSeek = now;
                try {
                    previewVideoEl.currentTime = Math.max(0.04, seconds);
                } catch (error) {
                    previewSeeking = false;
                }
            }

            if (previewVideoEl) {
                previewVideoEl.addEventListener('loadeddata', drawPreview);
                previewVideoEl.addEventListener('seeked', function () {
                    previewSeeking = false;
                    drawPreview();
                    if (Math.abs(previewTarget - previewVideoEl.currentTime) > 0.8) {
                        setTimeout(function () { queuePreview(previewTarget); }, 60);
                    }
                });
            }

            function showPreview(ratio, seconds) {
                if (!preview) return;
                showControls();
                previewTime.textContent = fmt(seconds);
                const width = root.getBoundingClientRect().width;
                const half = (isAudio ? 75 : 84) + 6;
                const x = Math.min(Math.max(ratio * width, half), width - half);
                preview.style.left = x + 'px';
                root.classList.add('previewing');
                if (!isAudio) queuePreview(seconds);
            }

            function hidePreview() {
                root.classList.remove('previewing');
            }

            function savePosition() {
                if (!opts.onTime || !video.duration) return;
                opts.onTime(video.currentTime || 0, video.duration);
            }

            function paintToggle() {
                const playing = !video.paused && !video.ended;
                const html = OR.icon(playing ? 'pause' : 'play', 22);
                toggle.innerHTML = html;
                toggle.setAttribute('aria-label', playing ? 'Pause' : 'Play');
                root.classList.toggle('playing', playing);
            }

            function paintVolume() {
                const muted = video.muted || video.volume === 0;
                muteBtn.innerHTML = OR.icon(muted ? 'mute' : (video.volume < 0.5 ? 'volumeLow' : 'volume'), 20);
                muteBtn.setAttribute('aria-label', muted ? 'Unmute' : 'Mute');
                muteBtn.classList.toggle('on', muted);
                volume.value = String(video.muted ? 0 : video.volume);
            }

            function paintTime() {
                const duration = video.duration || 0;
                const now = video.currentTime || 0;
                cur.textContent = fmt(now);
                dur.textContent = fmt(duration);
                const percent = duration ? Math.min(100, (now / duration) * 100) : 0;
                played.style.width = percent + '%';
                progress.setAttribute('aria-valuenow', String(Math.round(percent)));
                progress.setAttribute('aria-valuetext', fmt(now) + ' of ' + fmt(duration));
                if (buffer) {
                    let end = 0;
                    try {
                        for (let i = 0; i < video.buffered.length; i += 1) {
                            if (video.buffered.start(i) <= now + 0.5 && video.buffered.end(i) > end) end = video.buffered.end(i);
                        }
                    } catch (error) { /* ignore */ }
                    buffer.style.width = duration ? Math.min(100, (end / duration) * 100) + '%' : '0%';
                }
            }

            function showControls() {
                root.classList.remove('hide-controls');
                clearTimeout(hideTimer);
                if (!video.paused && !dragging && !menu.classList.contains('show') && !root.classList.contains('previewing')) {
                    hideTimer = setTimeout(function () {
                        if (!video.paused && !dragging && !root.classList.contains('previewing')) root.classList.add('hide-controls');
                    }, 2800);
                }
            }

            function seekTo(seconds) {
                if (!isFinite(seconds)) return;
                const limit = video.duration || seconds;
                video.currentTime = Math.max(0, Math.min(limit - 0.05, seconds));
                paintTime();
            }

            function ratioFromEvent(event) {
                const rect = progress.getBoundingClientRect();
                return Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
            }

            function play() {
                const attempt = video.play();
                if (attempt && attempt.catch) attempt.catch(function () {
                    /* Autoplay with sound is often blocked: drop the spinner so
                       the big play button is reachable. */
                    root.classList.remove('loading');
                    paintToggle();
                });
            }

            function togglePlay() {
                if (video.paused || video.ended) play();
                else video.pause();
            }

            function openMenu() {
                menu.classList.toggle('show');
                if (menu.classList.contains('show')) {
                    root.classList.remove('hide-controls');
                    clearTimeout(hideTimer);
                } else {
                    showControls();
                }
            }

            function applyRate(value) {
                rate = value;
                video.playbackRate = value;
                speedBtn.textContent = value === 1 ? '1x' : value + 'x';
                Array.prototype.forEach.call(menu.querySelectorAll('[data-rate]'), function (button) {
                    const on = Number(button.getAttribute('data-rate')) === value;
                    button.classList.toggle('on', on);
                    button.querySelector('.ico-wrap').style.visibility = on ? 'visible' : 'hidden';
                });
                OR.Store.pref('rate', value);
            }

            function theatre() {
                const on = !document.body.classList.contains('theatre');
                document.body.classList.toggle('theatre', on);
                theatreBtn.classList.toggle('on', on);
                if (opts.onTheatre) opts.onTheatre(on);
            }

            function fullscreen() {
                if (document.fullscreenElement) {
                    document.exitFullscreen();
                    return;
                }
                if (root.requestFullscreen) root.requestFullscreen().catch(function () { /* ignore */ });
                else if (video.webkitEnterFullscreen) video.webkitEnterFullscreen();
            }

            function pip() {
                if (isAudio || !document.pictureInPictureEnabled || !video.requestPictureInPicture) return;
                if (document.pictureInPictureElement) document.exitPictureInPicture();
                else video.requestPictureInPicture().catch(function () { OR.toast('Picture in picture is not available for this film'); });
            }

            /* video events */
            video.volume = typeof prefs.volume === 'number' ? prefs.volume : 1;
            video.muted = !!prefs.muted;
            paintVolume();

            video.addEventListener('loadedmetadata', function () {
                paintTime();
                const start = Number(opts.startAt) || 0;
                if (!started && start > 4 && (!video.duration || start < video.duration - 8)) {
                    try { video.currentTime = start; } catch (error) { /* ignore */ }
                    if (start > 20) OR.toast('Resumed at ' + fmt(start));
                }
                started = true;
                if (opts.autoplay) play();
                savePosition();
            });
            video.addEventListener('durationchange', paintTime);
            video.addEventListener('timeupdate', function () {
                paintTime();
                const now = Date.now();
                if (now - lastSave > 5000) {
                    lastSave = now;
                    savePosition();
                }
            });
            video.addEventListener('progress', paintTime);
            video.addEventListener('waiting', function () { root.classList.add('loading'); });
            video.addEventListener('playing', function () {
                root.classList.remove('loading', 'failed');
                paintToggle();
                showControls();
            });
            video.addEventListener('canplay', function () { root.classList.remove('loading'); });
            video.addEventListener('pause', function () {
                paintToggle();
                root.classList.remove('hide-controls');
                clearTimeout(hideTimer);
                savePosition();
            });
            video.addEventListener('play', function () {
                paintToggle();
                showControls();
            });
            video.addEventListener('volumechange', paintVolume);
            video.addEventListener('ended', function () {
                paintToggle();
                savePosition();
                if (opts.onEnded) opts.onEnded();
            });
            video.addEventListener('error', function () {
                root.classList.remove('loading');
                root.classList.add('failed');
                clearTimeout(hideTimer);
            });

            /* controls */
            bigPlay.addEventListener('click', togglePlay);
            toggle.addEventListener('click', togglePlay);
            video.addEventListener('click', togglePlay);
            video.addEventListener('dblclick', fullscreen);
            root.addEventListener('pointermove', showControls);
            root.addEventListener('pointerdown', showControls);
            root.addEventListener('focusin', function () {
                root.classList.remove('hide-controls');
                clearTimeout(hideTimer);
            });

            muteBtn.addEventListener('click', function () {
                video.muted = !video.muted;
                OR.Store.pref('muted', video.muted);
            });
            volume.addEventListener('input', function () {
                const value = Number(volume.value);
                video.volume = value;
                video.muted = value === 0;
                OR.Store.pref('volume', value);
                OR.Store.pref('muted', value === 0);
            });

            progress.addEventListener('pointerdown', function (event) {
                if (!video.duration) return;
                dragging = true;
                progress.classList.add('dragging');
                progress.setPointerCapture(event.pointerId);
                seekTo(ratioFromEvent(event) * video.duration);
            });
            progress.addEventListener('pointermove', function (event) {
                if (!video.duration) return;
                const ratio = ratioFromEvent(event);
                hover.textContent = fmt(ratio * video.duration);
                hover.style.left = (ratio * 100) + '%';
                showPreview(ratio, ratio * (video.duration || 0));
                if (dragging) seekTo(ratio * video.duration);
            });
            progress.addEventListener('pointerleave', hidePreview);
            progress.addEventListener('pointerup', function (event) {
                if (!video.duration) return;
                if (dragging) seekTo(ratioFromEvent(event) * video.duration);
                dragging = false;
                progress.classList.remove('dragging');
                hidePreview();
                try { progress.releasePointerCapture(event.pointerId); } catch (error) { /* ignore */ }
                showControls();
            });
            progress.addEventListener('pointercancel', function () {
                dragging = false;
                progress.classList.remove('dragging');
                hidePreview();
            });
            progress.addEventListener('keydown', function (event) {
                if (event.key === 'ArrowRight') { event.preventDefault(); seekTo((video.currentTime || 0) + 5); }
                else if (event.key === 'ArrowLeft') { event.preventDefault(); seekTo((video.currentTime || 0) - 5); }
                else if (event.key === 'Home') { event.preventDefault(); seekTo(0); }
                else if (event.key === 'End' && video.duration) { event.preventDefault(); seekTo(video.duration - 1); }
            });

            speedBtn.addEventListener('click', openMenu);
            menu.addEventListener('click', function (event) {
                const button = event.target.closest('[data-rate]');
                if (!button) return;
                applyRate(Number(button.getAttribute('data-rate')));
                menu.classList.remove('show');
                showControls();
            });
            applyRate(rate);

            theatreBtn.addEventListener('click', theatre);
            fullBtn.addEventListener('click', fullscreen);
            pipBtn.addEventListener('click', pip);
            if (!document.pictureInPictureEnabled || isAudio) pipBtn.style.display = 'none';

            const audioNode = host.querySelector('#plAudio');
            if (audioNode) {
                audioNode.addEventListener('click', togglePlay);
                audioNode.addEventListener('dblclick', fullscreen);
            }

            document.addEventListener('fullscreenchange', function () {
                const on = !!document.fullscreenElement;
                fullBtn.innerHTML = OR.icon(on ? 'compress' : 'expand', 20);
                fullBtn.setAttribute('aria-label', on ? 'Exit fullscreen' : 'Fullscreen');
            });

            if (prevBtn) prevBtn.addEventListener('click', function () { if (opts.onPrev) opts.onPrev(); });
            if (nextBtn) nextBtn.addEventListener('click', function () { if (opts.onNext) opts.onNext(); });

            host.querySelector('#plRetry').addEventListener('click', function () {
                root.classList.remove('failed');
                root.classList.add('loading');
                video.load();
                play();
            });
            host.querySelector('#plFallback').addEventListener('click', function () {
                if (opts.onFallback) opts.onFallback();
            });

            /* keyboard */
            function onKey(event) {
                if (destroyed) return;
                if (event.metaKey || event.ctrlKey || event.altKey) return;
                const tag = (event.target.tagName || '').toLowerCase();
                if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
                if (event.target.closest && event.target.closest('.sheet, .overlay, .drawer')) return;
                if (event.target.closest && event.target.closest('button, a, [role="button"]') && (event.key === ' ' || event.key === 'Enter')) return;
                if (document.querySelector('.overlay.show, .sheet-overlay.show')) return;

                const key = event.key;
                const lower = key.toLowerCase();
                let handled = true;

                if (key === ' ' || lower === 'k') togglePlay();
                else if (lower === 'j') seekTo((video.currentTime || 0) - 10);
                else if (lower === 'l') seekTo((video.currentTime || 0) + 10);
                else if (key === 'ArrowLeft') seekTo((video.currentTime || 0) - 5);
                else if (key === 'ArrowRight') seekTo((video.currentTime || 0) + 5);
                else if (key === 'ArrowUp') {
                    video.muted = false;
                    video.volume = Math.min(1, video.volume + 0.05);
                    OR.Store.pref('muted', false);
                    OR.Store.pref('volume', video.volume);
                } else if (key === 'ArrowDown') {
                    video.volume = Math.max(0, video.volume - 0.05);
                    OR.Store.pref('volume', video.volume);
                } else if (lower === 'm') {
                    video.muted = !video.muted;
                    OR.Store.pref('muted', video.muted);
                } else if (lower === 'f') fullscreen();
                else if (lower === 't') theatre();
                else if (/^[0-9]$/.test(key) && video.duration) seekTo(video.duration * (Number(key) / 10));
                else handled = false;

                if (handled) {
                    event.preventDefault();
                    showControls();
                }
            }

            document.addEventListener('keydown', onKey);
            root.addEventListener('click', function (event) {
                if (!menu.contains(event.target) && event.target !== speedBtn) menu.classList.remove('show');
            });

            if (opts.autoplay) root.classList.add('loading');
            paintToggle();
            paintTime();

            return {
                root: root,
                video: video,
                setQueue: function (index, total) {
                    if (prevBtn) prevBtn.disabled = index <= 0;
                    if (nextBtn) nextBtn.disabled = index >= total - 1;
                },
                destroy: function () {
                    destroyed = true;
                    clearTimeout(hideTimer);
                    document.removeEventListener('keydown', onKey);
                    try { video.pause(); } catch (error) { /* ignore */ }
                }
            };
        }
    };

})(window.OR);
