/* liamhalloran.com — main.js
   Vanilla, no dependencies. Everything here is an enhancement: the pages read
   fine with JS off, and the background holds still under prefers-reduced-motion. */

(() => {
    'use strict';

    const root = document.documentElement;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const TZ = 'America/New_York';

    root.classList.add('js');

    /* ------------------------------------------------------------------
       Topographic contour background
       Marching squares over two octaves of 3D value noise; the third axis
       is time, so the terrain slowly breathes instead of scrolling.
       ------------------------------------------------------------------ */
    function initContours() {
        const canvas = document.getElementById('contours');
        if (!canvas || !canvas.getContext) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        // value noise with a fixed seed, so the map is the same on every visit
        const perm = new Uint8Array(512);
        (() => {
            const p = new Uint8Array(256);
            for (let i = 0; i < 256; i++) p[i] = i;
            let seed = 1999;
            for (let i = 255; i > 0; i--) {
                seed = (seed * 16807) % 2147483647;
                const j = seed % (i + 1);
                [p[i], p[j]] = [p[j], p[i]];
            }
            for (let i = 0; i < 512; i++) perm[i] = p[i & 255];
        })();
        const fade = (t) => t * t * t * (t * (t * 6 - 15) + 10);
        const lerp = (a, b, t) => a + (b - a) * t;
        const h = (x, y, z) => perm[perm[perm[x & 255] + (y & 255)] + (z & 255)] / 255;
        function noise3(x, y, z) {
            const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
            const u = fade(x - xi), v = fade(y - yi), w = fade(z - zi);
            const a = lerp(lerp(h(xi, yi, zi), h(xi + 1, yi, zi), u), lerp(h(xi, yi + 1, zi), h(xi + 1, yi + 1, zi), u), v);
            const b = lerp(lerp(h(xi, yi, zi + 1), h(xi + 1, yi, zi + 1), u), lerp(h(xi, yi + 1, zi + 1), h(xi + 1, yi + 1, zi + 1), u), v);
            return lerp(a, b, w);
        }

        const CELL = 16;          // grid size in CSS px
        const LEVELS = 12;        // number of iso lines
        const SCALE = 0.0026;     // spatial frequency; lower = broader, calmer hills
        const SPEED = 0.02;       // how fast the terrain evolves
        const FPS = 30;
        const COLORS = {
            line: 'rgba(158, 226, 194, 0.10)',
            index: 'rgba(172, 236, 206, 0.2)'
        };

        let W = 0, H = 0, cols = 0, rows = 0, field = null;
        let t = 7.3;
        let raf = 0, last = 0, running = false;

        function resize() {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            W = window.innerWidth;
            H = window.innerHeight;
            canvas.width = Math.round(W * dpr);
            canvas.height = Math.round(H * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.lineJoin = 'round';
            ctx.lineCap = 'round';
            cols = Math.ceil(W / CELL) + 1;
            rows = Math.ceil(H / CELL) + 1;
            field = new Float32Array((cols + 1) * (rows + 1));
        }

        function sample(time) {
            const stride = cols + 1;
            for (let j = 0; j <= rows; j++) {
                for (let i = 0; i <= cols; i++) {
                    const x = i * CELL * SCALE, y = j * CELL * SCALE;
                    field[j * stride + i] = noise3(x, y, time) * 0.7 + noise3(x * 2.03 + 40, y * 2.03, time * 1.3) * 0.3;
                }
            }
        }

        function draw() {
            ctx.clearRect(0, 0, W, H);
            const stride = cols + 1;
            for (let l = 1; l <= LEVELS; l++) {
                const iso = 0.2 + (l / (LEVELS + 1)) * 0.6;
                const isIndex = l % 4 === 0;
                ctx.beginPath();
                for (let j = 0; j < rows; j++) {
                    for (let i = 0; i < cols; i++) {
                        const a = field[j * stride + i];
                        const b = field[j * stride + i + 1];
                        const c = field[(j + 1) * stride + i + 1];
                        const d = field[(j + 1) * stride + i];
                        const idx = (a > iso ? 8 : 0) | (b > iso ? 4 : 0) | (c > iso ? 2 : 0) | (d > iso ? 1 : 0);
                        if (idx === 0 || idx === 15) continue;
                        const x = i * CELL, y = j * CELL;
                        const top = () => [x + CELL * ((iso - a) / (b - a)), y];
                        const right = () => [x + CELL, y + CELL * ((iso - b) / (c - b))];
                        const bottom = () => [x + CELL * ((iso - d) / (c - d)), y + CELL];
                        const left = () => [x, y + CELL * ((iso - a) / (d - a))];
                        const seg = (p, q) => { ctx.moveTo(p[0], p[1]); ctx.lineTo(q[0], q[1]); };
                        switch (idx) {
                            case 1: case 14: seg(left(), bottom()); break;
                            case 2: case 13: seg(bottom(), right()); break;
                            case 3: case 12: seg(left(), right()); break;
                            case 4: case 11: seg(top(), right()); break;
                            case 6: case 9: seg(top(), bottom()); break;
                            case 7: case 8: seg(left(), top()); break;
                            case 5: seg(left(), top()); seg(bottom(), right()); break;
                            case 10: seg(top(), right()); seg(left(), bottom()); break;
                        }
                    }
                }
                ctx.strokeStyle = isIndex ? COLORS.index : COLORS.line;
                ctx.lineWidth = isIndex ? 1.1 : 0.8;
                ctx.stroke();
            }
        }

        function frame(now) {
            raf = requestAnimationFrame(frame);
            if (now - last < 1000 / FPS) return;
            const dt = Math.min((now - last) / 1000, 0.1);
            last = now;
            t += dt * SPEED;
            sample(t);
            draw();
        }

        function start() {
            if (running || reduceMotion.matches || document.hidden) return;
            running = true;
            last = performance.now();
            raf = requestAnimationFrame(frame);
        }
        function stop() { running = false; cancelAnimationFrame(raf); }
        function render() { sample(t); draw(); }

        resize();
        render();
        canvas.classList.add('is-ready');
        start();

        let resizeTimer;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(() => { resize(); render(); }, 150);
        });
        document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
        reduceMotion.addEventListener('change', () => (reduceMotion.matches ? (stop(), render()) : start()));
    }

    /* ------------------------------------------------------------------
       Header: add a hairline once the page scrolls
       ------------------------------------------------------------------ */
    function initHeader() {
        const header = document.querySelector('.site-header');
        if (!header) return;
        const update = () => header.classList.toggle('is-scrolled', window.scrollY > 8);
        update();
        window.addEventListener('scroll', update, { passive: true });
    }

    /* ------------------------------------------------------------------
       New York local time — any element with [data-ny-time]
       ------------------------------------------------------------------ */
    function initClock() {
        const els = document.querySelectorAll('[data-ny-time]');
        if (!els.length) return;
        const fmt = new Intl.DateTimeFormat('en-US', { timeZone: TZ, hour: 'numeric', minute: '2-digit' });
        const tick = () => {
            const now = new Date();
            els.forEach((el) => {
                el.textContent = fmt.format(now);
                if (el.tagName === 'TIME') el.dateTime = now.toISOString();
            });
        };
        tick();
        setInterval(tick, 15000);
    }

    /* ------------------------------------------------------------------
       Copy-to-clipboard buttons — [data-copy="value"]
       ------------------------------------------------------------------ */
    let liveRegion;
    function announce(msg) {
        if (!liveRegion) {
            liveRegion = document.createElement('div');
            liveRegion.className = 'sr-only';
            liveRegion.setAttribute('aria-live', 'polite');
            document.body.appendChild(liveRegion);
        }
        liveRegion.textContent = '';
        setTimeout(() => { liveRegion.textContent = msg; }, 40);
    }

    function initCopy() {
        document.querySelectorAll('[data-copy]').forEach((btn) => {
            const label = btn.querySelector('[data-copy-label]') || btn;
            const original = label.textContent;
            let timer;
            btn.addEventListener('click', async () => {
                const value = btn.dataset.copy;
                let ok = false;
                try {
                    await navigator.clipboard.writeText(value);
                    ok = true;
                } catch (_) {
                    const ta = document.createElement('textarea');
                    ta.value = value;
                    ta.setAttribute('readonly', '');
                    ta.style.position = 'fixed';
                    ta.style.opacity = '0';
                    document.body.appendChild(ta);
                    ta.select();
                    try { ok = document.execCommand('copy'); } catch (__) { ok = false; }
                    ta.remove();
                }
                label.textContent = ok ? 'Copied' : 'Copy failed';
                btn.classList.toggle('is-copied', ok);
                announce(ok ? 'Email address copied to clipboard' : 'Could not copy the email address');
                clearTimeout(timer);
                timer = setTimeout(() => { label.textContent = original; btn.classList.remove('is-copied'); }, 2000);
            });
        });
    }

    function boot() {
        initContours();
        initHeader();
        initClock();
        initCopy();
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
    else boot();
})();
