/**
 * TikTok LIVE viewer counts are not reliably available via official TikTok APIs.
 * This module uses an OPTIONAL unofficial connector ("tiktok-live-connector").
 * If it is not installed or fails to connect, it returns ok=false.
 */
export async function startTikTokLive({ uniqueId, onViewers, onStatus }) {
  if (!uniqueId) {
    onStatus?.({ ok: false, err: 'Missing TIKTOK_UNIQUE_ID' });
    return { stop: async () => {} };
  }

  let conn = null;

  try {
    const mod = await import('tiktok-live-connector');
    const { WebcastPushConnection } = mod;
    conn = new WebcastPushConnection(uniqueId);

    conn.on('roomUser', (data) => {
      const viewers = data?.viewerCount ?? data?.totalViewerCount;
      if (viewers != null) onViewers?.(Number(viewers) || 0);
    });

    conn.on('roomInfo', (data) => {
      const viewers = data?.viewerCount ?? data?.stats?.viewerCount;
      if (viewers != null) onViewers?.(Number(viewers) || 0);
    });

    conn.on('streamEnd', () => {
      onViewers?.(0);
    });

    await conn.connect();
    onStatus?.({ ok: true, err: null });

    return {
      stop: async () => {
        try { conn?.disconnect?.(); } catch {}
      }
    };
  } catch (e) {
    onStatus?.({ ok: false, err: String(e?.message || e) });
    return { stop: async () => {} };
  }
}
