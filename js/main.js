// Live New York time on the home page. Everything else on the site is plain HTML and CSS.
(function () {
  var el = document.getElementById('current-time');
  if (!el) return;

  function update() {
    var formatted = new Date().toLocaleString('en-US', {
      timeZone: 'America/New_York',
      month: 'long',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    }).replace(' at', ' •');
    el.textContent = 'Currently ' + formatted + ' for me.';
  }

  update();
  setInterval(update, 30000);
})();
