/* liamhalloran.com — js/main.js
   Vanilla JS, no dependencies. Every feature is a progressive enhancement:
   the pages read fine with this file missing. */
(function () {
    'use strict';

    var doc = document;
    var root = doc.documentElement;
    var SITE_ROOT = (function () {
        try { return new URL('..', doc.currentScript.src).href; } catch (e) { return '/'; }
    })();
    var EMAIL = 'liamhalloran99@gmail.com';
    var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

    function $(sel, ctx) { return (ctx || doc).querySelector(sel); }
    function $$(sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); }
    function store(key, value) {
        try {
            if (value === undefined) return localStorage.getItem(key);
            localStorage.setItem(key, value);
        } catch (e) { /* private mode etc. */ }
        return null;
    }
    function safely(fn) {
        try { fn(); } catch (e) { if (window.console) console.warn('[lh] ' + (fn.name || 'init') + ' skipped:', e); }
    }

    /* ------------------------------------------------------------------
       Sound — tiny synthesized UI ticks. Off unless the visitor opts in.
       ------------------------------------------------------------------ */
    var sound = { on: store('sound') === 'on', ctx: null, unlocked: false };
    function blip(freq, dur, vol) {
        if (!sound.on || !sound.unlocked) return;
        try {
            var AC = window.AudioContext || window.webkitAudioContext;
            if (!AC) return;
            sound.ctx = sound.ctx || new AC();
            var t = sound.ctx.currentTime;
            var osc = sound.ctx.createOscillator();
            var gain = sound.ctx.createGain();
            osc.type = 'triangle';
            osc.frequency.setValueAtTime(freq || 1400, t);
            gain.gain.setValueAtTime(vol || 0.035, t);
            gain.gain.exponentialRampToValueAtTime(0.0001, t + (dur || 0.05));
            osc.connect(gain);
            gain.connect(sound.ctx.destination);
            osc.start(t);
            osc.stop(t + (dur || 0.05) + 0.01);
        } catch (e) { /* audio is never essential */ }
    }
    function initSound() {
        var buttons = $$('[data-sound-toggle]');
        function paint() {
            buttons.forEach(function (b) {
                b.hidden = false;
                b.textContent = 'Sound: ' + (sound.on ? 'on' : 'off');
                b.setAttribute('aria-pressed', String(sound.on));
            });
        }
        function unlock() { sound.unlocked = true; }
        doc.addEventListener('pointerdown', unlock, { once: true });
        doc.addEventListener('keydown', unlock, { once: true });
        buttons.forEach(function (b) {
            b.addEventListener('click', function () { toggleSound(); });
        });
        sound.paint = paint;
        paint();
        doc.addEventListener('click', function (e) {
            if (e.target.closest && e.target.closest('a, button')) blip(880, 0.07, 0.04);
        });
    }
    function toggleSound() {
        sound.on = !sound.on;
        sound.unlocked = true;
        store('sound', sound.on ? 'on' : 'off');
        if (sound.paint) sound.paint();
        blip(1320, 0.12, 0.05);
        toast('Sound ' + (sound.on ? 'on' : 'off'));
    }

    /* ------------------------------------------------------------------
       Toast
       ------------------------------------------------------------------ */
    var toastEl, toastTimer;
    function toast(msg) {
        if (!toastEl) {
            toastEl = doc.createElement('div');
            toastEl.className = 'toast';
            toastEl.setAttribute('role', 'status');
            toastEl.setAttribute('aria-live', 'polite');
            doc.body.appendChild(toastEl);
        }
        toastEl.textContent = msg;
        // force a frame so the transition runs even on first use
        void toastEl.offsetWidth;
        toastEl.classList.add('is-on');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () { toastEl.classList.remove('is-on'); }, 1800);
    }

    function copyText(text, label) {
        function done() { toast((label || 'Copied') + ' ✓'); }
        function fallback() {
            var ta = doc.createElement('textarea');
            ta.value = text;
            ta.setAttribute('readonly', '');
            ta.style.cssText = 'position:fixed;top:-999px;opacity:0';
            doc.body.appendChild(ta);
            ta.select();
            try { doc.execCommand('copy'); done(); } catch (e) { toast(text); }
            ta.remove();
        }
        if (navigator.clipboard && window.isSecureContext) {
            navigator.clipboard.writeText(text).then(done, fallback);
        } else {
            fallback();
        }
    }
    function initCopy() {
        $$('[data-copy]').forEach(function (btn) {
            btn.hidden = false;
            btn.addEventListener('click', function () { copyText(btn.getAttribute('data-copy'), 'Email copied'); });
        });
    }

    /* ------------------------------------------------------------------
       Theme
       ------------------------------------------------------------------ */
    var themeListeners = [];
    function currentTheme() { return root.getAttribute('data-theme') === 'light' ? 'light' : 'dark'; }
    function applyTheme(theme, persist) {
        root.setAttribute('data-theme', theme);
        if (persist) store('theme', theme);
        var btn = $('#theme-toggle');
        if (btn) btn.setAttribute('aria-label', 'Switch to ' + (theme === 'light' ? 'dark' : 'light') + ' theme');
        var meta = $('meta[name="theme-color"]');
        if (meta) meta.setAttribute('content', theme === 'light' ? '#e7ece5' : '#0a1210');
        themeListeners.forEach(function (fn) { fn(theme); });
    }
    function toggleTheme() { applyTheme(currentTheme() === 'light' ? 'dark' : 'light', true); }
    function initTheme() {
        var btn = $('#theme-toggle');
        applyTheme(currentTheme(), false);
        if (!btn) return;
        btn.hidden = false;
        btn.addEventListener('click', toggleTheme);
    }

    /* ------------------------------------------------------------------
       Clock — New York time, wherever the visitor is
       ------------------------------------------------------------------ */
    function initClock() {
        var nodes = $$('[data-clock]');
        if (!nodes.length || !window.Intl) return;
        var tz = 'America/New_York';
        var fmt = {
            long: new Intl.DateTimeFormat('en-US', { timeZone: tz, month: 'long', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit', hour12: true }),
            hms: new Intl.DateTimeFormat('en-US', { timeZone: tz, hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true }),
            short: new Intl.DateTimeFormat('en-US', { timeZone: tz, hour: 'numeric', minute: '2-digit', hour12: true }),
            tz: new Intl.DateTimeFormat('en-US', { timeZone: tz, timeZoneName: 'short' })
        };
        function tick() {
            var now = new Date();
            nodes.forEach(function (n) {
                var kind = n.getAttribute('data-clock');
                var text;
                if (kind === 'tz') {
                    var part = fmt.tz.formatToParts(now).filter(function (p) { return p.type === 'timeZoneName'; })[0];
                    text = part ? part.value : 'ET';
                } else if (kind === 'long') {
                    text = fmt.long.format(now).replace(' at ', ' • ').replace(/, (\d{1,2}:)/, ' • $1');
                } else {
                    text = (fmt[kind] || fmt.short).format(now);
                }
                if (n.textContent !== text) n.textContent = text;
                if (kind === 'long' && n.tagName === 'TIME') n.setAttribute('datetime', now.toISOString());
            });
        }
        tick();
        setInterval(tick, 1000);
    }

    /* ------------------------------------------------------------------
       Career timeline — keep "Present" honest by using today's date
       ------------------------------------------------------------------ */
    function initTimeline() {
        var tl = $('.timeline');
        if (!tl || !window.Intl) return;
        var START = 2013;
        var parts = {};
        new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', year: 'numeric', month: 'numeric', day: 'numeric' })
            .formatToParts(new Date())
            .forEach(function (p) { parts[p.type] = parseInt(p.value, 10); });
        if (!parts.year || parts.year < 2026) return; // clock is wrong; keep the static fallback
        var total = (parts.year + 1 - START) * 12;
        var now = (parts.year - START) * 12 + (parts.month - 1) + (parts.day - 1) / 31;
        tl.style.setProperty('--total', total);
        tl.style.setProperty('--now', now.toFixed(2));
        var years = $('.tl-years', tl);
        if (years) {
            years.textContent = '';
            for (var y = START; y <= parts.year + 1; y += 2) {
                var s = doc.createElement('span');
                s.textContent = y;
                s.style.setProperty('--m', (y - START) * 12);
                if ((y - START) * 12 === total) s.className = 'is-end';
                years.appendChild(s);
            }
        }
    }

    /* ------------------------------------------------------------------
       Contour field — the swirling lines behind the avatar, animated.
       Bends away from the pointer like a topographic map.
       ------------------------------------------------------------------ */
    function initField() {
        var canvas = $('#field');
        if (!canvas || !canvas.getContext) return;
        var ctx = canvas.getContext('2d');
        var w = 0, h = 0, L = 0, dpr = 1;
        var t = Math.random() * 100;
        var rgb = '134,167,155', gain = 1;
        var ptr = { x: -9999, y: -9999, tx: -9999, ty: -9999, live: false };
        var ANGLE = -0.42, cosA = Math.cos(-ANGLE), sinA = Math.sin(-ANGLE);
        var raf = null, last = 0;

        function readTheme() {
            var cs = getComputedStyle(root);
            rgb = (cs.getPropertyValue('--field-rgb') || rgb).trim();
            gain = parseFloat(cs.getPropertyValue('--field-gain')) || 1;
        }
        function resize() {
            dpr = Math.min(window.devicePixelRatio || 1, 1.5);
            w = window.innerWidth;
            h = window.innerHeight;
            L = Math.hypot(w, h);
            canvas.width = Math.round(w * dpr);
            canvas.height = Math.round(h * dpr);
            draw();
        }
        function draw() {
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.clearRect(0, 0, w, h);
            ctx.translate(w / 2, h / 2);
            ctx.rotate(ANGLE);

            var n = Math.max(12, Math.min(30, Math.round(L / 62)));
            var step = 20;
            var drift = window.scrollY * 0.0009;
            // pointer in the rotated coordinate space
            var dxp = ptr.x - w / 2, dyp = ptr.y - h / 2;
            var px = dxp * cosA - dyp * sinA;
            var py = dxp * sinA + dyp * cosA;
            var R2 = 2 * 170 * 170;

            for (var i = 0; i < n; i++) {
                var u = i / (n - 1);
                var base = (u - 0.5) * L * 0.96;
                var amp = 0.55 + 0.9 * Math.sin(u * Math.PI);
                ctx.beginPath();
                for (var x = -L / 2 - step; x <= L / 2 + step; x += step) {
                    var y = base
                        + Math.sin(x * 0.0019 + t * 0.10 + u * 3.1 + drift) * 96 * amp
                        + Math.sin(x * 0.0043 - t * 0.17 + u * 7.3 - drift * 2) * 44 * amp
                        + Math.sin(x * 0.0091 + t * 0.24 + u * 15.0) * 12;
                    if (ptr.live) {
                        var dx = x - px, dy = y - py;
                        var f = Math.exp(-(dx * dx + dy * dy) / R2);
                        y += (dy < 0 ? -1 : 1) * 46 * f;
                    }
                    if (x === -L / 2 - step) ctx.moveTo(x, y); else ctx.lineTo(x, y);
                }
                var major = i % 4 === 0;
                var alpha = (major ? 0.3 : 0.13 + 0.05 * Math.sin(u * 17 + 1)) * gain;
                ctx.strokeStyle = 'rgba(' + rgb + ',' + alpha.toFixed(3) + ')';
                ctx.lineWidth = major ? 1.75 : 1;
                ctx.stroke();
            }
        }
        function loop(ts) {
            raf = requestAnimationFrame(loop);
            if (ts - last < 33) return; // ~30fps is plenty for slow lines
            var dt = Math.min(100, ts - last) / 1000;
            last = ts;
            t += dt;
            ptr.x += (ptr.tx - ptr.x) * 0.08;
            ptr.y += (ptr.ty - ptr.y) * 0.08;
            draw();
        }
        function start() { if (!raf && !reduceMotion.matches && !doc.hidden) raf = requestAnimationFrame(loop); }
        function stop() { if (raf) cancelAnimationFrame(raf); raf = null; }

        readTheme();
        resize();
        themeListeners.push(function () { readTheme(); draw(); });
        window.addEventListener('resize', resize);
        doc.addEventListener('visibilitychange', function () { if (doc.hidden) stop(); else start(); });
        if (reduceMotion.addEventListener) {
            reduceMotion.addEventListener('change', function () { if (reduceMotion.matches) { stop(); draw(); } else start(); });
        }
        if (finePointer.matches) {
            window.addEventListener('pointermove', function (e) {
                ptr.tx = e.clientX; ptr.ty = e.clientY;
                if (!ptr.live) { ptr.x = ptr.tx; ptr.y = ptr.ty; ptr.live = true; }
            }, { passive: true });
        }
        start();
    }

    /* ------------------------------------------------------------------
       Reticle — the old custom cursor, reworked: four corner brackets
       trail the pointer and lock on to whatever is interactive.
       The native cursor stays visible.
       ------------------------------------------------------------------ */
    function initReticle() {
        if (!finePointer.matches || reduceMotion.matches) return;
        var el = doc.createElement('div');
        el.className = 'reticle';
        el.setAttribute('aria-hidden', 'true');
        el.innerHTML = '<i></i><i></i><i></i><i></i>';
        doc.body.appendChild(el);
        var c = el.children;
        var SEL = 'a[href], button, summary, [data-lock]';
        var IDLE = 26, PAD = 7;
        var mx = 0, my = 0, target = null, on = false, raf = null;
        var cur = { x: 0, y: 0, w: IDLE, h: IDLE };

        function pick(node) {
            var hit = node && node.closest ? node.closest(SEL) : null;
            if (hit === target) return;
            target = hit;
            el.classList.toggle('is-locked', !!hit);
            if (hit) blip(1500, 0.035, 0.02);
        }
        function frame() {
            var tx, ty, tw, th;
            if (target && target.isConnected) {
                var r = target.getBoundingClientRect();
                tx = r.left - PAD; ty = r.top - PAD; tw = r.width + PAD * 2; th = r.height + PAD * 2;
            } else {
                target = null;
                tw = th = IDLE; tx = mx - IDLE / 2; ty = my - IDLE / 2;
            }
            var k = target ? 0.24 : 0.3;
            cur.x += (tx - cur.x) * k; cur.y += (ty - cur.y) * k;
            cur.w += (tw - cur.w) * k; cur.h += (th - cur.h) * k;
            c[0].style.transform = 'translate3d(' + cur.x + 'px,' + cur.y + 'px,0)';
            c[1].style.transform = 'translate3d(' + (cur.x + cur.w) + 'px,' + cur.y + 'px,0)';
            c[2].style.transform = 'translate3d(' + cur.x + 'px,' + (cur.y + cur.h) + 'px,0)';
            c[3].style.transform = 'translate3d(' + (cur.x + cur.w) + 'px,' + (cur.y + cur.h) + 'px,0)';
            var settled = Math.abs(tx - cur.x) + Math.abs(ty - cur.y) + Math.abs(tw - cur.w) + Math.abs(th - cur.h) < 0.4;
            raf = settled ? null : requestAnimationFrame(frame);
        }
        function kick() { if (!raf) raf = requestAnimationFrame(frame); }

        doc.addEventListener('pointermove', function (e) {
            if (e.pointerType && e.pointerType !== 'mouse') return;
            mx = e.clientX; my = e.clientY;
            if (!on) {
                on = true;
                cur.x = mx - IDLE / 2; cur.y = my - IDLE / 2;
                el.classList.add('is-on');
            }
            pick(e.target);
            kick();
        }, { passive: true });
        window.addEventListener('scroll', function () {
            if (!on) return;
            pick(doc.elementFromPoint(mx, my));
            kick();
        }, { passive: true });
        root.addEventListener('mouseleave', function () { on = false; el.classList.remove('is-on'); });
        window.addEventListener('blur', function () { on = false; el.classList.remove('is-on'); });
    }

    /* ------------------------------------------------------------------
       Small flourishes
       ------------------------------------------------------------------ */
    function initReveal() {
        var items = $$('[data-reveal]');
        if (!items.length) return;
        if (!('IntersectionObserver' in window) || reduceMotion.matches) {
            items.forEach(function (n) { n.classList.add('is-in'); });
            return;
        }
        var io = new IntersectionObserver(function (entries) {
            entries.forEach(function (en) {
                if (!en.isIntersecting) return;
                en.target.classList.add('is-in');
                io.unobserve(en.target);
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
        items.forEach(function (n) { io.observe(n); });
    }

    function initDecode() {
        var nodes = $$('[data-decode]');
        if (!nodes.length || reduceMotion.matches) return;
        var POOL = 'AEHLNORSTUXYZ0123456789';
        nodes.forEach(function (node, idx) {
            var final = node.textContent;
            var total = 16 + final.length * 3 + idx * 4;
            var started = performance.now();
            // driven by elapsed time, so a throttled tab can't leave the name scrambled
            var timer = setInterval(function () {
                var frameNo = (performance.now() - started) / 38;
                if (frameNo >= total) { clearInterval(timer); node.textContent = final; return; }
                var out = '';
                for (var i = 0; i < final.length; i++) {
                    var lockAt = 8 + i * 3 + idx * 4;
                    out += (frameNo >= lockAt || final[i] === ' ')
                        ? final[i]
                        : POOL[Math.floor(Math.random() * POOL.length)];
                }
                node.textContent = out;
            }, 38);
        });
    }

    function initTicker() {
        var ticker = $('.ticker');
        if (!ticker || reduceMotion.matches) return;
        var track = $('.ticker-track', ticker);
        var list = $('ul', track);
        if (!list) return;
        var clone = list.cloneNode(true);
        clone.setAttribute('aria-hidden', 'true');
        track.appendChild(clone);
        ticker.classList.add('is-rolling');
    }

    function initSpotlight() {
        if (!finePointer.matches) return;
        $$('.card').forEach(function (card) {
            card.addEventListener('pointermove', function (e) {
                var r = card.getBoundingClientRect();
                card.style.setProperty('--mx', (e.clientX - r.left) + 'px');
                card.style.setProperty('--my', (e.clientY - r.top) + 'px');
            }, { passive: true });
        });
    }

    function initTilt() {
        var frame = $('.visor-frame');
        var zone = $('.hero');
        if (!frame || !zone || !finePointer.matches || reduceMotion.matches) return;
        zone.addEventListener('pointermove', function (e) {
            var r = frame.getBoundingClientRect();
            var dx = (e.clientX - (r.left + r.width / 2)) / window.innerWidth;
            var dy = (e.clientY - (r.top + r.height / 2)) / window.innerHeight;
            frame.style.transform = 'perspective(900px) rotateY(' + (dx * 11).toFixed(2) + 'deg) rotateX(' + (-dy * 11).toFixed(2) + 'deg)';
        }, { passive: true });
        zone.addEventListener('pointerleave', function () { frame.style.transform = ''; });
    }

    /* ------------------------------------------------------------------
       Command palette — Ctrl/⌘ + K, or "/"
       ------------------------------------------------------------------ */
    function initPalette() {
        var opener = $('#palette-open');
        if (!opener || typeof HTMLDialogElement === 'undefined') return;
        var isMac = /Mac|iPhone|iPad/.test(navigator.platform || '');
        var kbd = $('kbd', opener);
        if (kbd) kbd.textContent = isMac ? '⌘K' : 'Ctrl K';
        opener.hidden = false;

        function go(path) { return function () { window.location.href = new URL(path, SITE_ROOT).href; }; }
        function ext(url) { return function () { window.open(url, '_blank', 'noopener'); }; }
        var commands = [
            { label: '/home', hint: 'page', keys: 'index start', run: go('index.html') },
            { label: '/about', hint: 'page', keys: 'bio me', run: go('about.html') },
            { label: '/projects', hint: 'page', keys: 'homelab work builds', run: go('projects.html') },
            { label: '/contact', hint: 'page', keys: 'socials reach', run: go('contact.html') },
            { label: '/privacy', hint: 'page', keys: 'policy hermes', run: go('privacy.html') },
            { label: 'Toggle theme', hint: 'action', keys: 'dark light mode', run: toggleTheme },
            { label: 'Toggle sound', hint: 'action', keys: 'audio mute', run: toggleSound },
            { label: 'Copy email address', hint: 'action', keys: 'mail clipboard', run: function () { copyText(EMAIL, 'Email copied'); } },
            { label: 'Send an email', hint: 'mailto', keys: 'mail write', run: function () { window.location.href = 'mailto:' + EMAIL; } },
            { label: 'GitHub', hint: 'opens ↗', keys: 'code repos leejayny', run: ext('https://github.com/LeeJayNY') },
            { label: 'X / Twitter', hint: 'opens ↗', keys: 'social leejaycrypto', run: ext('https://twitter.com/LeeJayCrypto') },
            { label: 'Instagram', hint: 'opens ↗', keys: 'social liamleejay', run: ext('https://instagram.com/liamleejay') }
        ];

        var dlg = doc.createElement('dialog');
        dlg.className = 'palette';
        dlg.setAttribute('aria-label', 'Command palette');
        dlg.innerHTML =
            '<div class="palette-top"><span aria-hidden="true">&gt;</span>' +
            '<input type="text" id="palette-input" role="combobox" aria-expanded="true" aria-controls="palette-list" aria-autocomplete="list" aria-label="Type a command or page" placeholder="Where to?" autocomplete="off" spellcheck="false">' +
            '<kbd>esc</kbd></div>' +
            '<ul class="palette-list" id="palette-list" role="listbox" aria-label="Commands"></ul>' +
            '<div class="palette-foot" aria-hidden="true"><span>↑↓ move</span><span>↵ run</span><span>/ or ' + (isMac ? '⌘K' : 'Ctrl K') + ' to open</span></div>';
        doc.body.appendChild(dlg);
        var input = $('input', dlg);
        var list = $('ul', dlg);
        var shown = [], active = 0;

        function render() {
            var q = input.value.trim().toLowerCase();
            shown = commands.filter(function (c) {
                return !q || (c.label + ' ' + c.keys + ' ' + c.hint).toLowerCase().indexOf(q) !== -1;
            });
            if (active >= shown.length) active = 0;
            list.textContent = '';
            if (!shown.length) {
                var empty = doc.createElement('li');
                empty.className = 'palette-empty';
                empty.setAttribute('role', 'presentation');
                empty.textContent = 'No match. Try "projects" or "theme".';
                list.appendChild(empty);
                input.removeAttribute('aria-activedescendant');
                return;
            }
            shown.forEach(function (c, i) {
                var li = doc.createElement('li');
                li.id = 'palette-opt-' + i;
                li.setAttribute('role', 'option');
                li.setAttribute('aria-selected', String(i === active));
                var name = doc.createElement('span');
                name.textContent = c.label;
                var hint = doc.createElement('small');
                hint.textContent = c.hint;
                li.appendChild(name);
                li.appendChild(hint);
                li.addEventListener('click', function () { run(i); });
                li.addEventListener('pointermove', function () { if (active !== i) { active = i; paint(); } });
                list.appendChild(li);
            });
            input.setAttribute('aria-activedescendant', 'palette-opt-' + active);
        }
        function paint() {
            $$('li[role="option"]', list).forEach(function (li, i) {
                li.setAttribute('aria-selected', String(i === active));
                if (i === active && li.scrollIntoView) li.scrollIntoView({ block: 'nearest' });
            });
            input.setAttribute('aria-activedescendant', 'palette-opt-' + active);
        }
        function run(i) {
            var cmd = shown[i];
            if (!cmd) return;
            dlg.close();
            cmd.run();
        }
        function open() {
            if (dlg.open) return;
            input.value = '';
            active = 0;
            render();
            dlg.showModal();
            input.focus();
            blip(1100, 0.06, 0.04);
        }

        opener.addEventListener('click', open);
        input.addEventListener('input', function () { active = 0; render(); });
        input.addEventListener('keydown', function (e) {
            if (e.key === 'ArrowDown') { e.preventDefault(); if (shown.length) { active = (active + 1) % shown.length; paint(); } }
            else if (e.key === 'ArrowUp') { e.preventDefault(); if (shown.length) { active = (active - 1 + shown.length) % shown.length; paint(); } }
            else if (e.key === 'Enter') { e.preventDefault(); run(active); }
        });
        dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
        doc.addEventListener('keydown', function (e) {
            var typing = /^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || '') || (e.target && e.target.isContentEditable);
            if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey) && !e.altKey) { e.preventDefault(); if (dlg.open) dlg.close(); else open(); }
            else if (e.key === '/' && !typing && !e.metaKey && !e.ctrlKey && !e.altKey) { e.preventDefault(); open(); }
        });
    }

    /* ------------------------------------------------------------------ */
    [initTheme, initSound, initClock, initTimeline, initField, initReveal, initDecode,
        initTicker, initSpotlight, initTilt, initCopy, initPalette, initReticle].forEach(safely);
})();
