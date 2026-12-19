/* liamhalloran.com: js/main.js
   Vanilla JS, no dependencies. Everything here is an enhancement: the pages
   read fine without it. */
(() => {
    'use strict';

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

    /* ------------------------------------------------------------------
       Contour field: marching squares over slowly drifting 3D value noise.
       Calm by design: about one full change of terrain a minute, 30fps cap,
       paused in background tabs, and a single still frame for visitors who
       prefer reduced motion.
       ------------------------------------------------------------------ */
    function initContours() {
        const canvas = document.getElementById('contours');
        if (!canvas || !canvas.getContext) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const CELL = 16;            // grid size in CSS px
        const LEVELS = 10;          // contour lines between low and high ground
        const SCALE = 0.003;        // noise zoom: smaller = broader hills
        const SPEED = 0.02;         // how fast the terrain morphs
        const DRIFT = 0.35;         // sideways travel, relative to SPEED
        const LINE = 'rgba(166, 240, 205, 0.21)';
        const INDEX_LINE = 'rgba(176, 244, 212, 0.38)';
        const REST = 0.66;          // line strength away from the pointer
        const REACH = 320;          // radius of the pointer's soft lift, px

        // Seeded permutation table, so the map has the same character on every visit.
        const perm = new Uint8Array(512);
        {
            const p = new Uint8Array(256);
            for (let i = 0; i < 256; i++) p[i] = i;
            let seed = 1999;
            for (let i = 255; i > 0; i--) {
                seed = (seed * 16807) % 2147483647;
                const j = seed % (i + 1);
                const tmp = p[i]; p[i] = p[j]; p[j] = tmp;
            }
            for (let i = 0; i < 512; i++) perm[i] = p[i & 255];
        }
        const fade = (v) => v * v * v * (v * (v * 6 - 15) + 10);
        const hash = (x, y, z) => perm[perm[perm[x & 255] + (y & 255)] + (z & 255)] / 255;
        function noise3(x, y, z) {
            const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z);
            const u = fade(x - xi), v = fade(y - yi), w = fade(z - zi);
            const a = hash(xi, yi, zi), b = hash(xi + 1, yi, zi);
            const c = hash(xi, yi + 1, zi), d = hash(xi + 1, yi + 1, zi);
            const e = hash(xi, yi, zi + 1), f = hash(xi + 1, yi, zi + 1);
            const g = hash(xi, yi + 1, zi + 1), h = hash(xi + 1, yi + 1, zi + 1);
            const near = a + (b - a) * u + (c + (d - c) * u - (a + (b - a) * u)) * v;
            const far = e + (f - e) * u + (g + (h - g) * u - (e + (f - e) * u)) * v;
            return near + (far - near) * w;
        }

        let width = 0, height = 0, cols = 0, rows = 0, field = null;
        let time = Math.random() * 100;
        try {
            const saved = parseFloat(sessionStorage.getItem('contour-time'));
            if (isFinite(saved)) time = saved; // carry the terrain across page changes
        } catch (_) { /* storage unavailable */ }

        const pointer = { x: 0, y: 0, tx: 0, ty: 0, level: 0, target: 0 };
        let raf = 0, last = 0, running = false;

        function resize() {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            width = window.innerWidth;
            height = window.innerHeight;
            canvas.width = Math.round(width * dpr);
            canvas.height = Math.round(height * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            ctx.lineJoin = 'round';
            ctx.lineCap = 'round';
            cols = Math.ceil(width / CELL) + 1;
            rows = Math.ceil(height / CELL) + 1;
            field = new Float32Array((cols + 1) * (rows + 1));
        }

        function sample() {
            const stride = cols + 1;
            const shift = time * DRIFT;
            for (let j = 0; j <= rows; j++) {
                const y = j * CELL * SCALE;
                for (let i = 0; i <= cols; i++) {
                    const x = i * CELL * SCALE + shift;
                    field[j * stride + i] = noise3(x, y, time) * 0.7 + noise3(x * 2.1 + 40, y * 2.1, time * 1.35) * 0.3;
                }
            }
        }

        function trace(iso) {
            const stride = cols + 1;
            for (let j = 0; j < rows; j++) {
                const y = j * CELL;
                for (let i = 0; i < cols; i++) {
                    const k = j * stride + i;
                    const a = field[k], b = field[k + 1], c = field[k + stride + 1], d = field[k + stride];
                    const idx = (a > iso ? 8 : 0) | (b > iso ? 4 : 0) | (c > iso ? 2 : 0) | (d > iso ? 1 : 0);
                    if (idx === 0 || idx === 15) continue;
                    const x = i * CELL;
                    // where the iso line crosses each edge of this cell
                    const tx = x + CELL * ((iso - a) / (b - a)), ty = y;
                    const rx = x + CELL, ry = y + CELL * ((iso - b) / (c - b));
                    const bx = x + CELL * ((iso - d) / (c - d)), by = y + CELL;
                    const lx = x, ly = y + CELL * ((iso - a) / (d - a));
                    switch (idx) {
                        case 1: case 14: ctx.moveTo(lx, ly); ctx.lineTo(bx, by); break;
                        case 2: case 13: ctx.moveTo(bx, by); ctx.lineTo(rx, ry); break;
                        case 3: case 12: ctx.moveTo(lx, ly); ctx.lineTo(rx, ry); break;
                        case 4: case 11: ctx.moveTo(tx, ty); ctx.lineTo(rx, ry); break;
                        case 6: case 9: ctx.moveTo(tx, ty); ctx.lineTo(bx, by); break;
                        case 7: case 8: ctx.moveTo(lx, ly); ctx.lineTo(tx, ty); break;
                        case 5: ctx.moveTo(lx, ly); ctx.lineTo(tx, ty); ctx.moveTo(bx, by); ctx.lineTo(rx, ry); break;
                        default: ctx.moveTo(tx, ty); ctx.lineTo(rx, ry); ctx.moveTo(lx, ly); ctx.lineTo(bx, by);
                    }
                }
            }
        }

        function draw() {
            ctx.globalCompositeOperation = 'source-over';
            ctx.clearRect(0, 0, width, height);
            for (let l = 1; l <= LEVELS; l++) {
                const index = l % 4 === 0; // every fourth line is drawn heavier, like a real topo map
                ctx.beginPath();
                trace(0.2 + (l / (LEVELS + 1)) * 0.6);
                ctx.strokeStyle = index ? INDEX_LINE : LINE;
                ctx.lineWidth = index ? 1.2 : 0.9;
                ctx.stroke();
            }

            // Hold the whole field at REST strength, easing up to full strength around the pointer.
            ctx.globalCompositeOperation = 'destination-in';
            if (pointer.level > 0.01) {
                const g = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, REACH);
                g.addColorStop(0, `rgba(0,0,0,${REST + (1 - REST) * pointer.level})`);
                g.addColorStop(1, `rgba(0,0,0,${REST})`);
                ctx.fillStyle = g;
            } else {
                ctx.fillStyle = `rgba(0,0,0,${REST})`;
            }
            ctx.fillRect(0, 0, width, height);
        }

        function render() { sample(); draw(); }

        function frame(now) {
            raf = requestAnimationFrame(frame);
            if (now - last < 31) return;
            const dt = Math.min((now - last) / 1000, 0.1);
            last = now;
            time += dt * SPEED;
            pointer.x += (pointer.tx - pointer.x) * 0.08;
            pointer.y += (pointer.ty - pointer.y) * 0.08;
            pointer.level += (pointer.target - pointer.level) * 0.05;
            render();
        }

        function start() {
            if (running || reduceMotion.matches || document.hidden) return;
            running = true;
            last = performance.now();
            raf = requestAnimationFrame(frame);
        }
        function stop() {
            running = false;
            cancelAnimationFrame(raf);
        }

        resize();
        render();
        canvas.classList.add('is-ready');
        start();

        let resizeTimer = 0;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(() => { resize(); render(); }, 120);
        });
        document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
        reduceMotion.addEventListener('change', () => {
            if (reduceMotion.matches) {
                stop();
                pointer.level = pointer.target = 0;
                render();
            } else {
                start();
            }
        });
        window.addEventListener('pagehide', () => {
            try { sessionStorage.setItem('contour-time', String(time)); } catch (_) { /* storage unavailable */ }
        });

        if (finePointer.matches) {
            window.addEventListener('pointermove', (e) => {
                if (e.pointerType && e.pointerType !== 'mouse') return;
                if (pointer.target === 0 && pointer.level < 0.01) { pointer.x = e.clientX; pointer.y = e.clientY; }
                pointer.tx = e.clientX;
                pointer.ty = e.clientY;
                pointer.target = 1;
            }, { passive: true });
            document.documentElement.addEventListener('pointerleave', () => { pointer.target = 0; });
        }
    }

    /* ------------------------------------------------------------------
       Cards: a soft sheen follows the pointer
       ------------------------------------------------------------------ */
    function initSheen() {
        if (!finePointer.matches) return;
        document.addEventListener('pointermove', (e) => {
            const card = e.target instanceof Element ? e.target.closest('.card') : null;
            if (!card) return;
            const r = card.getBoundingClientRect();
            card.style.setProperty('--mx', `${e.clientX - r.left}px`);
            card.style.setProperty('--my', `${e.clientY - r.top}px`);
        }, { passive: true });
    }

    /* ------------------------------------------------------------------
       Contact page: copy the email address
       ------------------------------------------------------------------ */
    function initCopy() {
        const btn = document.querySelector('[data-copy]');
        if (!btn || !navigator.clipboard) return;
        const label = btn.querySelector('[data-copy-label]');
        const status = document.querySelector('[data-copy-status]');
        const idle = label.textContent;
        let timer = 0;
        btn.hidden = false;
        btn.addEventListener('click', () => {
            navigator.clipboard.writeText(btn.dataset.copy).then(() => {
                label.textContent = 'Copied';
                if (status) status.textContent = 'Email address copied to clipboard.';
            }, () => {
                label.textContent = 'Couldn\u2019t copy';
            }).then(() => {
                clearTimeout(timer);
                timer = setTimeout(() => {
                    label.textContent = idle;
                    if (status) status.textContent = '';
                }, 2200);
            });
        });
    }

    initContours();
    initSheen();
    initCopy();
})();
