// Apply the saved palette before the first paint. Storage is optional.
const root = document.documentElement;
try {
    if (localStorage.getItem('theme') === 'light') root.dataset.theme = 'light';
} catch { /* Private browsing can disable storage. */ }

document.addEventListener('DOMContentLoaded', () => {
    const theme = document.querySelector('#theme');
    theme.hidden = false;
    theme.setAttribute('aria-pressed', root.dataset.theme === 'light');
    theme.addEventListener('click', () => {
        const light = root.dataset.theme !== 'light';
        root.dataset.theme = light ? 'light' : 'dark';
        theme.setAttribute('aria-pressed', light);
        try {
            localStorage.setItem('theme', root.dataset.theme);
        } catch { /* The switch still works on this page. */ }
    });

    const time = document.querySelector('#clock');
    const ny = new Intl.DateTimeFormat('en-US', {
        timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit'
    });
    function tick() {
        const now = new Date();
        time.dateTime = now.toISOString();
        time.textContent = ny.format(now);
        setTimeout(tick, 60000 - now.getTime() % 60000);
    }
    tick();

    const copy = document.querySelector('#copy');
    if (copy && navigator.clipboard) {
        copy.hidden = false;
        copy.addEventListener('click', async () => {
            const email = document.querySelector('#address');
            const result = document.querySelector('#result');
            try {
                await navigator.clipboard.writeText(email.textContent);
                result.textContent = 'Email copied';
            } catch {
                result.textContent = 'Select the address to copy it manually.';
            }
        });
    }
});
