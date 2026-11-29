// Public, separate origin for participants' web builds and gallery covers (keeps uploaded code away from the jam site's cookies).
interface Env { BUCKET: R2Bucket }

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    if (req.method !== 'GET' && req.method !== 'HEAD') return new Response(null, { status: 405, headers: { allow: 'GET, HEAD' } });
    let key = decodeURIComponent(new URL(req.url).pathname.slice(1));
    if (!/^(builds\/[a-z0-9]{10}\/[a-z0-9]+\/|covers\/[a-z0-9]{10}\/)/.test(key) || key.includes('..')) return new Response('Not found', { status: 404 });
    if (key.endsWith('/')) key += 'index.html';
    const obj = await env.BUCKET.get(key);
    if (!obj) return new Response('Not found', { status: 404 });
    const h = new Headers();
    obj.writeHttpMetadata(h);
    h.set('etag', obj.httpEtag);
    h.set('access-control-allow-origin', '*');
    h.set('x-robots-tag', 'noindex');
    h.set('cache-control', key.endsWith('.html') ? 'no-cache' : 'public, max-age=31536000, immutable');
    return new Response(req.method === 'HEAD' ? null : obj.body, { headers: h });
  },
};
