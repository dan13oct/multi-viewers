(function () {
  const totalEl = document.getElementById('total');
  const detailEl = document.getElementById('detail');
  const statusEl = document.getElementById('status');

  function fmt(n) {
    if (n == null) return '—';
    const x = Number(n);
    if (!Number.isFinite(x)) return '—';
    return x.toLocaleString();
  }

  function okBadge(ok) {
    return ok ? '✓' : '!';
  }

  const ws = new WebSocket('ws://' + location.host + '/ws');

  ws.onopen = () => { statusEl.textContent = 'Connected'; };
  ws.onclose = () => { statusEl.textContent = 'Disconnected'; };
  ws.onerror = () => { statusEl.textContent = 'Error'; };

  ws.onmessage = (ev) => {
    const s = JSON.parse(ev.data);

    totalEl.textContent = `${fmt(s.total?.viewers)} viewers`;

    detailEl.textContent =
      `YT ${fmt(s.youtube?.viewers)} ${okBadge(!!s.youtube?.ok)}  |  ` +
      `Kick ${fmt(s.kick?.viewers)} ${okBadge(!!s.kick?.ok)}  |  ` +
      `TikTok ${fmt(s.tiktok?.viewers)} ${okBadge(!!s.tiktok?.ok)}`;

    const pieces = [];
    if (s.youtube?.err) pieces.push(`YT: ${s.youtube.err}`);
    if (s.kick?.err) pieces.push(`Kick: ${s.kick.err}`);
    if (s.tiktok?.err) pieces.push(`TikTok: ${s.tiktok.err}`);
    statusEl.textContent = pieces.length ? pieces.join(' | ') : 'OK';
  };
})();
