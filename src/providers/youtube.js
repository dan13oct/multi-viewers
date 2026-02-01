import fetch from 'node-fetch';

export async function getYouTubeConcurrentViewers({ apiKey, videoId }) {
  if (!apiKey || !videoId) {
    return { viewers: 0, ok: false, err: 'Missing YOUTUBE_API_KEY or YOUTUBE_LIVE_VIDEO_ID' };
  }

  try {
    const url = new URL('https://www.googleapis.com/youtube/v3/videos');
    url.searchParams.set('part', 'liveStreamingDetails');
    url.searchParams.set('id', videoId);
    url.searchParams.set('key', apiKey);

    const res = await fetch(url.toString());
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const json = await res.json();
    const item = json.items?.[0];
    const cv = item?.liveStreamingDetails?.concurrentViewers;

    // If field is missing, treat as 0 (not live / hidden / unavailable).
    const viewers = cv != null ? Number(cv) : 0;
    return { viewers: Number.isFinite(viewers) ? viewers : 0, ok: true, err: null };
  } catch (e) {
    return { viewers: 0, ok: false, err: String(e?.message || e) };
  }
}
