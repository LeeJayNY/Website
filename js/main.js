/* liamhalloran.com — main.js
   Vanilla, no dependencies. Every feature is progressive: the site reads fine
   with JS off, and motion-heavy bits bail out under prefers-reduced-motion. */

(() => {
    'use strict';

    const root = document.documentElement;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const finePointer = window.matchMedia('(pointer: fine)');
    const TZ = 'America/New_York';

    root.classList.add('js');

    /* ------------------------------------------------------------------
       Theme
       ------------------------------------------------------------------ */
    const getTheme = () => (root.dataset.theme === 'light' ? 'light' : 'dark');

    function setTheme(theme, persist = true) {
        root.dataset.theme = theme;
        if (persist) {
            try { localStorage.setItem('theme', theme); } catch (_) { /* private mode */ }
        }
        const btn = document.getElementById('theme-toggle');
        if (btn) btn.setAttribute('aria-label', theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme');
        document.dispatchEvent(new CustomEvent('themechange', { detail: theme }));
    }

    function initTheme() {
        const btn = document.getElementById('theme-toggle');
        setTheme(getTheme(), false);
        if (btn) btn.addEventListener('click', () => setTheme(getTheme() === 'light' ? 'dark' : 'light'));
    }

    /* ------------------------------------------------------------------
       Clocks — anything with [data-clock] shows New York time
       ------------------------------------------------------------------ */
    function initClocks() {
        const els = document.querySelectorAll('[data-clock]');
        if (!els.length) return;

        const fmt = {
            short: new Intl.DateTimeFormat('en-US', { timeZone: TZ, hour: 'numeric', minute: '2-digit' }),
            time: new Intl.DateTimeFormat('en-US', { timeZone: TZ, hour: 'numeric', minute: '2-digit' }),
            seconds: new Intl.DateTimeFormat('en-US', { timeZone: TZ, hour: 'numeric', minute: '2-digit', second: '2-digit' }),
            date: new Intl.DateTimeFormat('en-US', { timeZone: TZ, weekday: 'short', month: 'long', day: 'numeric', year: 'numeric' }),
            sentence: new Intl.DateTimeFormat('en-US', { timeZone: TZ, month: 'long', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' })
        };

        function tick() {
            const now = new Date();
            els.forEach((el) => {
                const kind = el.dataset.clock || 'short';
                if (kind === 'sentence') {
                    el.textContent = `Currently ${fmt.sentence.format(now).replace(' at', ' •')} for me.`;
                } else if (fmt[kind]) {
                    el.textContent = (kind === 'short' ? 'NY ' : '') + fmt[kind].format(now);
                }
                if (el.tagName === 'TIME') el.dateTime = now.toISOString();
            });
        }
        tick();
        const needsSeconds = [...els].some((el) => el.dataset.clock === 'seconds');
        setInterval(tick, needsSeconds ? 1000 : 15000);
    }

    /* ------------------------------------------------------------------
       Topographic contour background (marching squares over 3D value noise)
       ------------------------------------------------------------------ */
    function initContours() {
        const canvas = document.getElementById('contours');
        if (!canvas || !canvas.getContext) return;
        const ctx = canvas.getContext('2d');

        // --- value noise ---
        const perm = new Uint8Array(512);
        (() => {
            const p = new Uint8Array(256);
            for (let i = 0; i < 256; i++) p[i] = i;
            let seed = 1999; // deterministic so the map is the same every visit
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
            const x0 = lerp(lerp(h(xi, yi, zi), h(xi + 1, yi, zi), u), lerp(h(xi, yi + 1, zi), h(xi + 1, yi + 1, zi), u), v);
            const x1 = lerp(lerp(h(xi, yi, zi + 1), h(xi + 1, yi, zi + 1), u), lerp(h(xi, yi + 1, zi + 1), h(xi + 1, yi + 1, zi + 1), u), v);
            return lerp(x0, x1, w);
        }

        const CELL = 18;
        const LEVELS = 11;
        let W = 0, H = 0, cols = 0, rows = 0, dpr = 1, field = null;
        let colors = { line: '', index: '', hot: '' };
        let pointer = { x: -9999, y: -9999, tx: -9999, ty: -9999 };
        let t = Math.random() * 100;
        let raf = 0, last = 0, running = false;

        function readColors() {
            const light = getTheme() === 'light';
            colors = light
                ? { line: 'rgba(27,117,88,0.16)', index: 'rgba(27,117,88,0.30)', hot: 'rgba(196,46,28,0.85)' }
                : { line: 'rgba(143,227,194,0.12)', index: 'rgba(143,227,194,0.24)', hot: 'rgba(255,91,74,0.9)' };
        }

        function resize() {
            dpr = Math.min(window.devicePixelRatio || 1, 2);
            W = window.innerWidth;
            H = window.innerHeight;
            canvas.width = Math.round(W * dpr);
            canvas.height = Math.round(H * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            cols = Math.ceil(W / CELL) + 1;
            rows = Math.ceil(H / CELL) + 1;
            field = new Float32Array((cols + 1) * (rows + 1));
        }

        function sample(time) {
            const s = 0.0034; // spatial scale
            const stride = cols + 1;
            for (let j = 0; j <= rows; j++) {
                for (let i = 0; i <= cols; i++) {
                    const x = i * CELL * s, y = j * CELL * s;
                    field[j * stride + i] = noise3(x, y, time) * 0.68 + noise3(x * 2.1 + 40, y * 2.1, time * 1.4) * 0.32;
                }
            }
        }

        function draw() {
            ctx.clearRect(0, 0, W, H);
            const stride = cols + 1;
            for (let l = 1; l <= LEVELS; l++) {
                const iso = 0.18 + (l / (LEVELS + 1)) * 0.64;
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
                ctx.strokeStyle = isIndex ? colors.index : colors.line;
                ctx.lineWidth = isIndex ? 1.25 : 0.85;
                ctx.stroke();
            }

            // "sonar" — tint the lines near the pointer
            if (pointer.x > -999) {
                ctx.save();
                ctx.globalCompositeOperation = 'source-atop';
                const g = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, 220);
                g.addColorStop(0, colors.hot);
                g.addColorStop(1, 'rgba(0,0,0,0)');
                ctx.fillStyle = g;
                ctx.fillRect(pointer.x - 220, pointer.y - 220, 440, 440);
                ctx.restore();
            }
        }

        function frame(now) {
            raf = requestAnimationFrame(frame);
            if (now - last < 1000 / 24) return; // ~24fps is plenty for drifting terrain
            const dt = Math.min((now - last) / 1000, 0.1);
            last = now;
            t += dt * 0.045;
            pointer.x += (pointer.tx - pointer.x) * 0.18;
            pointer.y += (pointer.ty - pointer.y) * 0.18;
            sample(t);
            draw();
        }

        function start() {
            if (running || reduceMotion.matches) return;
            running = true;
            last = performance.now();
            raf = requestAnimationFrame(frame);
        }
        function stop() { running = false; cancelAnimationFrame(raf); }
        function staticRender() { sample(t); draw(); }

        readColors();
        resize();
        staticRender();
        canvas.classList.add('is-ready');
        start();

        let resizeTimer;
        window.addEventListener('resize', () => {
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(() => { resize(); staticRender(); }, 120);
        });
        document.addEventListener('themechange', () => { readColors(); staticRender(); });
        document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
        reduceMotion.addEventListener('change', () => (reduceMotion.matches ? (stop(), staticRender()) : start()));
        if (finePointer.matches) {
            window.addEventListener('pointermove', (e) => {
                if (pointer.x < -999) { pointer.x = e.clientX; pointer.y = e.clientY; }
                pointer.tx = e.clientX;
                pointer.ty = e.clientY;
            }, { passive: true });
            document.addEventListener('pointerleave', () => { pointer.tx = pointer.ty = pointer.x = pointer.y = -9999; });
        }
    }

    /* ------------------------------------------------------------------
       Text scramble ("decrypt") for [data-scramble] headings
       ------------------------------------------------------------------ */
    const GLYPHS = '!<>-_\\/[]{}=+*^?#01';
    function prepScramble(el) {
        const text = el.textContent.trim();
        el.dataset.text = text;
        el.textContent = '';
        const sr = document.createElement('span');
        sr.className = 'sr-only';
        sr.textContent = text;
        const vis = document.createElement('span');
        vis.setAttribute('aria-hidden', 'true');
        vis.textContent = text;
        el.append(sr, vis);
        el._vis = vis;
    }
    function runScramble(el) {
        const vis = el._vis;
        if (!vis || el._done) return;
        el._done = true;
        const text = el.dataset.text;
        const total = 22;
        let frame = 0;
        (function step() {
            const progress = frame / total;
            let out = '';
            for (let i = 0; i < text.length; i++) {
                const ch = text[i];
                if (ch === ' ' || i / text.length < progress) out += ch;
                else out += GLYPHS[(Math.random() * GLYPHS.length) | 0];
            }
            vis.textContent = out;
            if (frame++ < total) requestAnimationFrame(() => setTimeout(step, 28));
            else vis.textContent = text;
        })();
    }

    /* ------------------------------------------------------------------
       Reveal on scroll (+ triggers scramble and timeline bars)
       ------------------------------------------------------------------ */
    function initReveal() {
        const targets = document.querySelectorAll('.reveal, .timeline, [data-scramble]');
        const scrambles = document.querySelectorAll('[data-scramble]');
        if (!reduceMotion.matches) scrambles.forEach(prepScramble);

        if (!('IntersectionObserver' in window) || reduceMotion.matches) {
            targets.forEach((el) => el.classList.add('is-in'));
            return;
        }
        const io = new IntersectionObserver((entries) => {
            entries.forEach((entry) => {
                if (!entry.isIntersecting) return;
                const el = entry.target;
                el.classList.add('is-in');
                if (el.hasAttribute('data-scramble')) runScramble(el);
                io.unobserve(el);
            });
        }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
        targets.forEach((el) => io.observe(el));
    }

    /* ------------------------------------------------------------------
       Timeline: stretch the "present" bar to the current month
       ------------------------------------------------------------------ */
    function initTimeline() {
        const wrap = document.querySelector('[data-timeline]');
        if (!wrap) return;
        const origin = Number(wrap.dataset.origin || 2013);
        const now = new Date();
        const nowIdx = (now.getFullYear() - origin) * 12 + now.getMonth() + 1;
        const baseTotal = Number(getComputedStyle(wrap).getPropertyValue('--total')) || 168;
        const total = Math.max(baseTotal, nowIdx);
        wrap.style.setProperty('--total', total);
        wrap.querySelectorAll('[data-present]').forEach((bar) => {
            const s = Number(getComputedStyle(bar).getPropertyValue('--s'));
            bar.style.setProperty('--e', Math.max(s + 1, Math.min(nowIdx, total)));
        });
    }

    /* ------------------------------------------------------------------
       Cert cards: tilt + holographic sheen
       ------------------------------------------------------------------ */
    function initTilt() {
        const cards = document.querySelectorAll('[data-tilt]');
        if (!cards.length) return;
        cards.forEach((card) => {
            card.addEventListener('pointermove', (e) => {
                const r = card.getBoundingClientRect();
                const px = (e.clientX - r.left) / r.width;
                const py = (e.clientY - r.top) / r.height;
                card.style.setProperty('--mx', `${px * 100}%`);
                card.style.setProperty('--my', `${py * 100}%`);
                if (!reduceMotion.matches && finePointer.matches) {
                    card.style.setProperty('--ry', `${(px - 0.5) * 10}deg`);
                    card.style.setProperty('--rx', `${(0.5 - py) * 8}deg`);
                }
            });
            card.addEventListener('pointerleave', () => {
                card.style.setProperty('--rx', '0deg');
                card.style.setProperty('--ry', '0deg');
            });
        });
    }

    /* ------------------------------------------------------------------
       Reticle cursor — sits on top of the native cursor, never replaces it
       ------------------------------------------------------------------ */
    function initReticle() {
        if (!finePointer.matches || reduceMotion.matches) return;
        const el = document.createElement('div');
        el.className = 'reticle';
        el.setAttribute('aria-hidden', 'true');
        document.body.appendChild(el);

        let tx = -100, ty = -100, x = -100, y = -100;
        const INTERACTIVE = 'a, button, [role="button"], input, summary, label[for], [data-tilt]';

        window.addEventListener('pointermove', (e) => {
            tx = e.clientX; ty = e.clientY;
            if (!el.classList.contains('is-visible')) { x = tx; y = ty; el.classList.add('is-visible'); }
        }, { passive: true });
        document.addEventListener('pointerleave', () => el.classList.remove('is-visible'));
        document.addEventListener('pointerover', (e) => {
            el.classList.toggle('is-locked', !!(e.target.closest && e.target.closest(INTERACTIVE)));
        });

        (function loop() {
            x += (tx - x) * 0.22;
            y += (ty - y) * 0.22;
            el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
            requestAnimationFrame(loop);
        })();
    }

    /* ------------------------------------------------------------------
       Copy-to-clipboard buttons
       ------------------------------------------------------------------ */
    function initCopy() {
        document.querySelectorAll('[data-copy]').forEach((btn) => {
            const label = btn.querySelector('[data-copy-label]') || btn;
            const original = label.textContent;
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
                label.textContent = ok ? 'Copied ✓' : 'Copy failed';
                btn.dataset.copied = String(ok);
                announce(ok ? 'Email address copied to clipboard' : 'Could not copy');
                setTimeout(() => { label.textContent = original; btn.dataset.copied = 'false'; }, 2200);
            });
        });
    }

    let liveRegion;
    function announce(msg) {
        if (!liveRegion) {
            liveRegion = document.createElement('div');
            liveRegion.className = 'sr-only';
            liveRegion.setAttribute('aria-live', 'polite');
            document.body.appendChild(liveRegion);
        }
        liveRegion.textContent = '';
        setTimeout(() => { liveRegion.textContent = msg; }, 50);
    }

    /* ------------------------------------------------------------------
       Terminal — press "/" anywhere (or click >_ in the header)
       ------------------------------------------------------------------ */
    // Resolve page URLs against the site root (derived from this script's URL),
    // so terminal navigation also works from 404.html at any depth.
    const SCRIPT_SRC = (document.currentScript && document.currentScript.src) || '';
    const SITE_ROOT = SCRIPT_SRC ? new URL('../', SCRIPT_SRC).href : '';
    const page = (file) => (SITE_ROOT ? new URL(file, SITE_ROOT).href : file);

    const SITE = {
        pages: { home: 'index.html', about: 'about.html', projects: 'projects.html', contact: 'contact.html', privacy: 'privacy.html' },
        email: 'liamhalloran99@gmail.com',
        socials: [
            ['github', 'https://github.com/LeeJayNY', 'github.com/LeeJayNY'],
            ['x', 'https://twitter.com/LeeJayCrypto', '@LeeJayCrypto'],
            ['instagram', 'https://instagram.com/liamleejay', '@liamleejay'],
            ['discord', 'https://discordapp.com/users/306188632534941697', 'discord user 306188632534941697']
        ],
        jobs: [
            ['9/2025 – present', 'IT Manager', 'Hampton Jitney'],
            ['2/2020 – 8/2025', 'IT Specialist & Abstract Reader', 'Manor Abstract'],
            ['11/2022 – 8/2023', 'Software Developer & Community Manager', 'TenX Tools'],
            ['6/2013 – 8/2016, 1/2018 – 3/2019', 'Help Desk Specialist', 'Cornerstone Land Abstract']
        ],
        certs: [
            ['CompTIA Security+', 'https://www.credly.com/badges/fbb5a011-40cd-4f11-bbe9-d85854bc7b3f'],
            ['Google Cybersecurity Professional', 'https://www.credly.com/badges/95bc4b39-ea3c-4a74-a0bf-9b5701a9b377'],
            ['Microsoft Certified: Azure Fundamentals (AZ-900)', 'https://learn.microsoft.com/api/credentials/share/en-us/LiamHalloran-3467/A9EFD3C36C7703F2?sharingId=6E900381BC6D82EF']
        ]
    };

    function initTerminal() {
        const dlg = document.createElement('dialog');
        dlg.className = 'term';
        dlg.setAttribute('aria-label', 'Site terminal');
        dlg.innerHTML = `
            <div class="term-bar">
                <span class="dots" aria-hidden="true"><i></i><i></i><i></i></span>
                <span class="title">lh@halloran: ~ — type <b>help</b></span>
                <button type="button" class="term-close" aria-label="Close terminal">esc</button>
            </div>
            <div class="term-out" role="log" aria-live="polite"></div>
            <form class="term-form" autocomplete="off">
                <label for="term-input">lh@halloran:~$</label>
                <input id="term-input" type="text" spellcheck="false" autocapitalize="off" autocomplete="off" aria-describedby="term-hint">
                <span id="term-hint" class="sr-only">Type help and press Enter for a list of commands. Escape closes the terminal.</span>
            </form>`;
        document.body.appendChild(dlg);

        const out = dlg.querySelector('.term-out');
        const form = dlg.querySelector('form');
        const input = dlg.querySelector('input');
        const history = [];
        let hIdx = 0;
        let lastFocus = null;

        const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
        const link = (href, text) => `<a href="${esc(href)}"${/^https?:/.test(href) ? ' target="_blank" rel="noopener noreferrer"' : ''}>${esc(text)}</a>`;
        function print(html, cls = '') {
            const p = document.createElement('p');
            if (cls) p.className = cls;
            p.innerHTML = html;
            out.appendChild(p);
            out.scrollTop = out.scrollHeight;
        }
        const go = (href) => { print(`opening ${esc(href)} …`, 'ok'); setTimeout(() => { window.location.href = href; }, 350); };

        const commands = {
            help: () => print([
                '<span class="ok">available commands</span>',
                '  whoami        who is this guy',
                '  ls            list pages',
                '  cd &lt;page&gt;     go to a page (about, projects, contact, privacy, home)',
                '  experience    work history',
                '  certs         certifications + verify links',
                '  socials       where to find me',
                '  email         copy my email address',
                '  neofetch      system info, sort of',
                '  time          what time it is for me',
                '  theme         toggle light / dark',
                '  clear         clear the screen',
                '  exit          close the terminal'
            ].join('\n')),
            whoami: () => print('Liam "LeeJay" Halloran — IT Manager at Hampton Jitney.\nIT Specialist and tech enthusiast from New York, learning cybersecurity,\nsoftware development, and how to leverage AI to make life easier.'),
            ls: () => print(Object.values(SITE.pages).map((v) => link(page(v), v)).join('   ')),
            cd: (arg) => {
                const key = (arg || 'home').replace(/^[~/.]+/, '').replace(/\.html$/, '').replace(/^\/+/, '') || 'home';
                if (key === 'index') return go(page(SITE.pages.home));
                if (SITE.pages[key]) return go(page(SITE.pages[key]));
                print(`cd: no such page: ${esc(arg)}`, 'err');
            },
            experience: () => print(SITE.jobs.map(([d, t, c]) => `<b>${esc(t)}</b> <span class="dim">@</span> ${esc(c)}\n  <span class="dim">${esc(d)}</span>`).join('\n')),
            certs: () => print(SITE.certs.map(([n, u]) => `<span class="ok">✓</span> ${link(u, n)}`).join('\n')),
            socials: () => print([`${'email'.padEnd(11)}${link('mailto:' + SITE.email, SITE.email)}`]
                .concat(SITE.socials.map(([n, u, l]) => `${n.padEnd(11)}${link(u, l)}`)).join('\n')),
            email: async () => {
                try { await navigator.clipboard.writeText(SITE.email); print(`copied ${esc(SITE.email)} to clipboard ✓`, 'ok'); }
                catch (_) { print(link('mailto:' + SITE.email, SITE.email)); }
            },
            time: () => print(new Intl.DateTimeFormat('en-US', { timeZone: TZ, dateStyle: 'full', timeStyle: 'medium' }).format(new Date()) + ' <span class="dim">(New York)</span>'),
            theme: (arg) => {
                const next = arg === 'light' || arg === 'dark' ? arg : (getTheme() === 'light' ? 'dark' : 'light');
                setTheme(next);
                print(`theme → ${next}`, 'ok');
            },
            neofetch: () => print([
                '<span class="ok"> ██╗     ██╗  ██╗</span>   <b>lh</b>@<b>halloran</b>',
                '<span class="ok"> ██║     ██║  ██║</span>   ----------------',
                '<span class="ok"> ██║     ███████║</span>   Role: IT Manager @ Hampton Jitney',
                '<span class="ok"> ██║     ██╔══██║</span>   Certs: Security+, Google Cybersecurity, AZ-900',
                '<span class="ok"> ███████╗██║  ██║</span>   Homelab: Proxmox VE, TrueNAS/ZFS, Tailscale',
                '<span class="ok"> ╚══════╝╚═╝  ╚═╝</span>   Countries visited: 35+',
                '                    Shell: vanilla JS, no build step'
            ].join('\n'), 'art'),
            clear: () => { out.innerHTML = ''; },
            exit: () => dlg.close(),
            sudo: () => print('lh is not in the sudoers file. This incident will be reported.', 'err'),
            rm: () => print('rm: permission denied. Nice try though.', 'err'),
            hack: () => print('Access granted… just kidding. Try "certs" instead.', 'dim'),
            ping: () => print('pong — reply from liamhalloran.com: time=1ms', 'ok')
        };
        commands['?'] = commands.help;
        commands.open = commands.cd;
        commands.resume = commands.experience;
        commands.contact = () => commands.cd('contact');
        commands.about = () => commands.cd('about');
        commands.projects = () => commands.cd('projects');
        commands.home = () => commands.cd('home');
        commands.date = commands.time;

        function run(raw) {
            const line = raw.trim();
            print(esc(line), 'cmd');
            if (!line) return;
            history.push(line);
            hIdx = history.length;
            const [name, ...rest] = line.split(/\s+/);
            const fn = commands[name.toLowerCase()];
            if (fn) fn(rest.join(' '));
            else print(`command not found: ${esc(name)} — try <b>help</b>`, 'err');
        }

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            run(input.value);
            input.value = '';
        });
        input.addEventListener('keydown', (e) => {
            if (e.key === 'ArrowUp' && history.length) {
                e.preventDefault();
                hIdx = Math.max(0, hIdx - 1);
                input.value = history[hIdx];
            } else if (e.key === 'ArrowDown' && history.length) {
                e.preventDefault();
                hIdx = Math.min(history.length, hIdx + 1);
                input.value = history[hIdx] || '';
            } else if (e.key === 'Tab') {
                const v = input.value.trim().toLowerCase();
                if (!v) return;
                const match = Object.keys(commands).filter((c) => c.startsWith(v));
                if (match.length) { e.preventDefault(); input.value = match[0] + ' '; }
            }
        });
        dlg.querySelector('.term-close').addEventListener('click', () => dlg.close());
        dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
        dlg.addEventListener('close', () => { if (lastFocus && lastFocus.focus) lastFocus.focus(); });

        let greeted = false;
        function open() {
            if (dlg.open) return;
            lastFocus = document.activeElement;
            if (typeof dlg.showModal === 'function') dlg.showModal(); else dlg.setAttribute('open', '');
            if (!greeted) {
                greeted = true;
                print('LH-OS v2026 — welcome. Type <b>help</b> to see what you can do here.', 'dim');
            }
            input.focus();
        }

        document.querySelectorAll('[data-term-open]').forEach((b) => b.addEventListener('click', open));
        document.addEventListener('keydown', (e) => {
            const t = e.target;
            const typing = t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName));
            if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) { e.preventDefault(); dlg.open ? dlg.close() : open(); return; }
            if (typing || e.metaKey || e.ctrlKey || e.altKey) return;
            if (e.key === '/' || e.key === '`') { e.preventDefault(); open(); }
        });
    }

    /* ------------------------------------------------------------------ */
    function boot() {
        initTheme();
        initClocks();
        initTimeline();
        initReveal();
        initTilt();
        initCopy();
        initTerminal();
        initReticle();
        // Contours last: purely decorative, and not worth blocking anything else
        const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 60));
        idle(initContours);
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
    else boot();
})();
