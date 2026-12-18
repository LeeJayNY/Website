// Three small things: the theme toggle, the New York clock, and the "now" end of the timeline.
(function () {
    var root = document.documentElement;

    // Theme: dark by default, choice remembered under the same key as before.
    var toggle = document.getElementById('theme-toggle');
    if (toggle) {
        var themeColor = document.querySelector('meta[name="theme-color"]');
        var sync = function () {
            var light = root.getAttribute('data-theme') === 'light';
            toggle.setAttribute('aria-label', 'Switch to ' + (light ? 'dark' : 'light') + ' theme');
            if (themeColor) themeColor.setAttribute('content', light ? '#e7ece5' : '#0a1210');
        };
        toggle.addEventListener('click', function () {
            var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
            root.setAttribute('data-theme', next);
            try { localStorage.setItem('theme', next); } catch (e) { /* storage unavailable */ }
            sync();
        });
        toggle.hidden = false;
        sync();
    }

    // Clock: "Currently December 17, 2026 • 9:14 PM for me."
    var clock = document.getElementById('clock');
    if (clock) {
        var out = clock.querySelector('[data-time]');
        var tick = function () {
            out.textContent = new Date().toLocaleString('en-US', {
                timeZone: 'America/New_York',
                month: 'long',
                day: 'numeric',
                year: 'numeric',
                hour: 'numeric',
                minute: '2-digit',
                hour12: true
            }).replace(' at', ' •');
        };
        tick();
        clock.hidden = false;
        setInterval(tick, 15000);
    }

    // Timeline: the axis runs from January 2013 to the current month.
    var jobs = document.querySelector('.jobs');
    if (jobs) {
        var today = new Date();
        jobs.style.setProperty('--total', (today.getFullYear() - 2013) * 12 + today.getMonth() + 1);
    }
})();
