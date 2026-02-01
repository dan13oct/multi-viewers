import fetch from 'node-fetch';

/**
 * Kick integration note:
 * Kick APIs can evolve. This provider uses a commonly-working public endpoint:
 *   https://kick.com/api/v2/channels/{channel}
 * If it stops working, adjust here.
 */
export async function getKickViewers({ channel }) {
  if (!channel) {
    return { viewers: 0, ok: false, err: 'Missing KICK_CHANNEL' };
  }

  try {
    const url = `https://kick.com/api/v2/channels/${encodeURIComponent(channel)}`;
    const res = await fetch(url, { headers: { 'User-Agent': 'multi-viewers/1.0' }});
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const json = await res.json();

    const viewers =
      json?.livestream?.viewer_count ??
      json?.livestream?.viewers ??
      json?.viewer_count ??
      0;

    const n = Number(viewers) || 0;
    return { viewers: n, ok: true, err: null };
  } catch (e) {
    return { viewers: 0, ok: false, err: String(e?.message || e) };
  }
}
