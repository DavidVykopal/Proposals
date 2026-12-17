// Public, separate origin for participants' web builds, gallery covers, videos, APKs, desktop builds and decks (keeps uploaded code away from the jam site's cookies).
interface Env { BUCKET: R2Bucket }

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    if (req.method !== 'GET' && req.method !== 'HEAD') return new Response(null, { status: 405, headers: { allow: 'GET, HEAD' } });
    let key = decodeURIComponent(new URL(req.url).pathname.slice(1));
    if (!/^(builds\/[a-z0-9]{10}\/[a-z0-9]+\/|covers\/[a-z0-9]{10}\/|videos\/[a-z0-9]{10}\/[a-z0-9]+\.(mp4|webm|mov|m4v)$|apks\/[a-z0-9]{10}\/[a-z0-9]+\.apk$|desktops\/[a-z0-9]{10}\/[a-z0-9]+\.zip$|decks\/[a-z0-9]{10}\/[a-z0-9]+\.(pdf|pptx|key|zip)$)/.test(key) || key.includes('..')) return new Response('Not found', { status: 404 });
    if (key.endsWith('/')) key += 'index.html';
    // Safari plays video only with byte ranges (206)
    const ranged = req.headers.has('range');
    const obj = await env.BUCKET.get(key, ranged ? { range: req.headers } : undefined);
    if (!obj) return new Response('Not found', { status: 404 });
    const h = new Headers();
    obj.writeHttpMetadata(h);
    h.set('etag', obj.httpEtag);
    h.set('accept-ranges', 'bytes');
    let status = 200;
    if (ranged && obj.range && 'offset' in obj.range) {
      const offset = obj.range.offset ?? 0;
      const length = obj.range.length ?? obj.size - offset;
      h.set('content-range', `bytes ${offset}-${offset + length - 1}/${obj.size}`);
      h.set('content-length', String(length));
      status = 206;
    } else if (ranged && obj.range && 'suffix' in obj.range) {
      const length = Math.min(obj.range.suffix, obj.size);
      h.set('content-range', `bytes ${obj.size - length}-${obj.size - 1}/${obj.size}`);
      h.set('content-length', String(length));
      status = 206;
    }
    h.set('access-control-allow-origin', '*');
    h.set('x-robots-tag', 'noindex');
    h.set('cache-control', key.endsWith('.html') ? 'no-cache' : 'public, max-age=31536000, immutable');
    return new Response(req.method === 'HEAD' ? null : obj.body, { status, headers: h });
  },
};
