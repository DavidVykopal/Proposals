interface Env { ASSETS: Fetcher; SITE_PASSWORD?: string; KALK_PASSWORD?: string }

const COOKIE = 'kr_s';
const DAYS = 60;
const enc = new TextEncoder();

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url);
    if (url.pathname === '/login' && req.method === 'POST') return login(req, env);
    if (url.pathname === '/kalkulacka/login' && req.method === 'POST') return login(req, env, 'kalk');
    if (url.pathname === '/logout') return redirect('/', [cookie('', 0)]);
    if (url.pathname === '/assets/noxgames-logo.png' || url.pathname === '/favicon.ico') return env.ASSETS.fetch(req);
    // Kalkulačka: stačí heslo vedení (jedno heslo, porada 1. 12.); přihlášení do ní otevře i prezentace.
    if (url.pathname.startsWith('/kalkulacka')) {
      if (!(await valid(req, env, 'kalk'))) return loginPage(url, env, 'kalk');
    } else if (!(await valid(req, env))) return loginPage(url, env);
    const res = await env.ASSETS.fetch(req);
    const out = new Response(res.body, res);
    out.headers.set('cache-control', 'private, no-cache');
    out.headers.set('x-robots-tag', 'noindex');
    return out;
  },
};

async function hmac(key: string, msg: string): Promise<string> {
  const k = await crypto.subtle.importKey('raw', enc.encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', k, enc.encode(msg));
  return btoa(String.fromCharCode(...new Uint8Array(sig))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

async function same(a: string, b: string): Promise<boolean> {
  const [ha, hb] = await Promise.all([crypto.subtle.digest('SHA-256', enc.encode(a)), crypto.subtle.digest('SHA-256', enc.encode(b))]);
  return crypto.subtle.timingSafeEqual(ha, hb);
}

type Gate = 'site' | 'kalk';
const gateCfg = (env: Env, g: Gate) => (g === 'kalk' ? { name: 'kr_k', pw: env.KALK_PASSWORD } : { name: COOKIE, pw: env.SITE_PASSWORD });

async function valid(req: Request, env: Env, g: Gate = 'site'): Promise<boolean> {
  const { name, pw } = gateCfg(env, g);
  if (!pw) return false;
  const raw = (req.headers.get('cookie') || '').split(/;\s*/).find((c) => c.startsWith(name + '='))?.slice(name.length + 1);
  if (!raw) return false;
  const [v, exp, sig] = raw.split('.');
  if (v !== 'v1' || !exp || !sig || Number(exp) < Date.now() / 1000) return false;
  return same(sig, await hmac(pw, `v1.${exp}`));
}

async function login(req: Request, env: Env, g: Gate = 'site'): Promise<Response> {
  const { name, pw } = gateCfg(env, g);
  const form = await req.formData();
  const next = String(form.get('next') || '/');
  const safe = next.startsWith('/') && !next.startsWith('//') ? next : '/';
  if (!pw || !(await same(String(form.get('password') || ''), pw))) {
    await new Promise((r) => setTimeout(r, 700));
    return redirect(`${safe}${safe.includes('?') ? '&' : '?'}e=1`);
  }
  const exp = Math.floor(Date.now() / 1000) + DAYS * 86400;
  const cookies = [cookie(`v1.${exp}.${await hmac(pw, `v1.${exp}`)}`, DAYS * 86400, name)];
  if (g === 'kalk' && env.SITE_PASSWORD) cookies.push(cookie(`v1.${exp}.${await hmac(env.SITE_PASSWORD, `v1.${exp}`)}`, DAYS * 86400, COOKIE));
  return redirect(safe, cookies);
}

function cookie(value: string, maxAge: number, name = COOKIE): string {
  return `${name}=${value}; Path=/; Max-Age=${maxAge}; Secure; SameSite=Lax; HttpOnly`;
}

function redirect(location: string, cookies: string[] = []): Response {
  const h = new Headers({ location, 'cache-control': 'no-store' });
  for (const c of cookies) h.append('set-cookie', c);
  return new Response(null, { status: 303, headers: h });
}

function loginPage(url: URL, env: Env, g: Gate = 'site'): Response {
  const kalk = g === 'kalk';
  const err = url.searchParams.get('e') ? '<p class="err" role="alert">Heslo nesedí.</p>' : '';
  const nopw = gateCfg(env, g).pw ? '' : `<p class="err">Heslo zatím není nastavené (npm run ${kalk ? 'cf:password:kalk' : 'cf:password'}).</p>`;
  const next = (url.pathname + url.search).replace(/[?&]e=1/, '').replace(/"/g, '');
  const html = `<!DOCTYPE html><html lang="cs"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Konec roku 2026 · NOXGAMES</title><meta name="robots" content="noindex">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600&family=Montserrat:wght@800;900&display=swap" rel="stylesheet">
<style>
:root{color-scheme:dark;--navy:#001a33;--cyan:#00d2ff;--muted:#a3c4e4;--line:rgba(0,210,255,.25)}
*{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;padding:16px;background:radial-gradient(900px 600px at 85% -10%,rgba(0,123,255,.3),transparent 70%),linear-gradient(180deg,#002244,var(--navy));color:#fff;font:16px/1.5 Inter,system-ui,sans-serif}
form{width:100%;max-width:380px}img{height:34px;margin-bottom:40px}
h1{font:900 clamp(40px,9vw,64px)/.95 Montserrat,sans-serif;letter-spacing:-.03em;margin:0 0 12px}p{color:var(--muted);margin:0 0 28px}
label{display:block;font-weight:600;margin-bottom:8px}input{width:100%;min-height:48px;padding:12px 14px;font:inherit;color:#fff;background:rgba(0,0,0,.25);border:1px solid var(--line);border-radius:10px}
input:focus-visible,button:focus-visible{outline:2px solid var(--cyan);outline-offset:2px}
button{margin-top:16px;width:100%;min-height:48px;font:800 17px Montserrat,sans-serif;color:var(--navy);background:var(--cyan);border:0;border-radius:10px;cursor:pointer}
.err{color:#ffb4b4;margin:14px 0 0}
</style></head><body><form method="post" action="${kalk ? '/kalkulacka/login' : '/login'}">
<img src="/assets/noxgames-logo.png" alt="NOXGAMES"><h1>${kalk ? 'Kalkulačka odměn' : 'Konec roku 2026'}</h1><p>${kalk ? 'Jen pro vedení. Zadej heslo vedení.' : 'Prezentace na ceremonii, přednášky a GameJam.'}</p>
<label for="pw">Heslo</label><input id="pw" name="password" type="password" autocomplete="current-password" required autofocus>
<input type="hidden" name="next" value="${next}"><button type="submit">Vstoupit</button>${err}${nopw}</form></body></html>`;
  return new Response(html, { status: 401, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
}
