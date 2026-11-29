import { CONTENT } from './content.generated.ts';
import { handleMcp } from './mcp.ts';
import { renderMarkdown } from './md.ts';
import {
  castVotes, consumeUploadToken, coverUrl, createProject, editBlock, gallery, getPhase, joinTeam, leaveProject, LIMITS, membersOf, myVotes, PHASES, playUrl,
  projectById, projectOf, results, setPhase, storeBuild, storeCover, THEMES, themeLabel, updateSubmission, type Phase, type Project,
} from './store.ts';
import {
  cleanText, cookie, esc, hashPassword, json, pragueTime, randomId, readCookie, redirect, same, secretToken, sha256, verifyPassword, type Env, type User,
} from './util.ts';

const SESSION = 'gj_s';
const SESSION_DAYS = 30;

interface Ctx { req: Request; env: Env; url: URL; user: User | null; phase: Phase }

export default {
  async fetch(req: Request, env: Env): Promise<Response> {
    const url = new URL(req.url);
    try {
      const res = await route(req, env, url);
      res.headers.set('x-robots-tag', 'noindex');
      return res;
    } catch (e) {
      console.error(e);
      return new Response('Něco se pokazilo. Zkus to znovu, případně napiš Davidovi.', { status: 500, headers: { 'content-type': 'text/plain; charset=utf-8' } });
    }
  },
};

async function route(req: Request, env: Env, url: URL): Promise<Response> {
  const path = url.pathname.replace(/\/+$/, '') || '/';
  if (path === '/mcp') return handleMcp(req, env);
  const up = /^\/upload\/(build|cover)\/([\w-]+)$/.exec(path);
  if (up) return upload(req, env, up[1] as 'build' | 'cover', up[2]);
  if (path === '/health') return json({ ok: true });
  if (req.method === 'POST' && !sameOrigin(req, env)) return new Response('Cizí původ formuláře.', { status: 403 });

  const c: Ctx = { req, env, url, user: await currentUser(req, env), phase: await getPhase(env) };
  const post = req.method === 'POST';
  switch (path) {
    case '/': return home(c);
    case '/pravidla': return docPage(c, 'rules', 'Pravidla');
    case '/engine': return enginePage(c);
    case '/registrace': return post ? register(c) : registerPage(c);
    case '/prihlaseni': return post ? login(c) : loginPage(c);
    case '/odhlasit': return post ? logout(c) : redirect('/');
  }
  const doc = /^\/engine\/(quickstart|guide|agent_guide|cpi_assets)$/.exec(path);
  if (doc) return docPage(c, doc[1], ENGINE_DOCS[doc[1]].title);

  if (!c.user) return redirect(`/prihlaseni?next=${encodeURIComponent(path + url.search)}`);
  switch (path) {
    case '/projekt': return projectPage(c);
    case '/projekt/zalozit': return post ? doCreate(c) : redirect('/projekt');
    case '/projekt/pridat': return post ? doJoin(c) : redirect('/projekt');
    case '/projekt/upravit': return post ? doUpdate(c) : redirect('/projekt');
    case '/projekt/odejit': return post ? doLeave(c) : redirect('/projekt');
    case '/projekt/build': return post ? doBuild(c) : redirect('/projekt');
    case '/projekt/obrazek': return post ? doCover(c) : redirect('/projekt');
    case '/profil': return profilePage(c);
    case '/profil/token': return post ? newToken(c) : redirect('/profil');
    case '/profil/token/smazat': return post ? deleteToken(c) : redirect('/profil');
    case '/hry': return galleryPage(c);
    case '/hlasovani': return post ? doVote(c) : votePage(c);
    case '/vysledky': return resultsPage(c);
    case '/admin': return c.user.is_admin ? adminPage(c) : notFound(c);
    case '/admin/faze': return c.user.is_admin && post ? doPhase(c) : notFound(c);
  }
  const game = /^\/hry\/([a-z0-9]{10})$/.exec(path);
  if (game) return gamePage(c, game[1]);
  return notFound(c);
}

function sameOrigin(req: Request, env: Env): boolean {
  const origin = req.headers.get('origin');
  if (!origin || origin === 'null') return true;
  const own = new URL(req.url).origin;
  return origin === own || origin === new URL(env.PUBLIC_URL).origin;
}

/* ---------- auth ---------- */

async function currentUser(req: Request, env: Env): Promise<User | null> {
  const token = readCookie(req, SESSION);
  if (!token) return null;
  const row = await env.DB.prepare('SELECT u.id, u.username, u.name, u.is_admin, s.expires_at FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = ?')
    .bind(await sha256(token)).first<User & { expires_at: number }>();
  if (!row || row.expires_at < Date.now()) return null;
  const admins = env.ADMIN_USERS.split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);
  return { id: row.id, username: row.username, name: row.name, is_admin: row.is_admin || (admins.includes(row.username) ? 1 : 0) };
}

async function startSession(env: Env, userId: string, next: string): Promise<Response> {
  const token = secretToken('s_');
  await env.DB.batch([
    env.DB.prepare('DELETE FROM sessions WHERE expires_at < ?').bind(Date.now()),
    env.DB.prepare('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)').bind(await sha256(token), userId, Date.now() + SESSION_DAYS * 86400000),
  ]);
  return redirect(next, [cookie(SESSION, token, SESSION_DAYS * 86400)]);
}

const safeNext = (n: string | null) => (n && n.startsWith('/') && !n.startsWith('//') ? n : '/projekt');
const USERNAME = /^[a-z0-9._-]{2,24}$/;

async function register(c: Ctx): Promise<Response> {
  const f = await c.req.formData();
  const name = cleanText(f.get('name'), 40);
  const username = cleanText(f.get('username'), 24).toLowerCase();
  const pw = String(f.get('password') || '');
  const code = cleanText(f.get('code'), 40);
  const values = { name, username, code };
  const fail = (msg: string) => registerPage(c, msg, values, 400);
  if (!c.env.JAM_CODE) return fail('Registrace ještě není otevřená (chybí kód jamu). Napiš Davidovi.');
  if (!(await same(code.toUpperCase(), c.env.JAM_CODE.toUpperCase()))) return fail('Kód jamu nesedí. Zazní na ceremonii 7. 12., případně se zeptej Davida.');
  if (name.length < 2) return fail('Vyplň jméno, pod kterým tě kolegové poznají.');
  if (!USERNAME.test(username)) return fail('Přihlašovací jméno: 2 až 24 znaků, malá písmena bez diakritiky, číslice, tečka, pomlčka.');
  if (pw.length < 8) return fail('Heslo musí mít aspoň 8 znaků.');
  const exists = await c.env.DB.prepare('SELECT 1 FROM users WHERE username = ?').bind(username).first();
  if (exists) return fail('Tohle přihlašovací jméno už někdo má. Zvol jiné, nebo se přihlas.');
  const id = randomId(12);
  await c.env.DB.prepare('INSERT INTO users (id, username, name, pw) VALUES (?, ?, ?, ?)').bind(id, username, name, await hashPassword(pw)).run();
  return startSession(c.env, id, '/projekt');
}

async function login(c: Ctx): Promise<Response> {
  const f = await c.req.formData();
  const username = cleanText(f.get('username'), 24).toLowerCase();
  const pw = String(f.get('password') || '');
  const next = safeNext(String(f.get('next') || ''));
  const row = await c.env.DB.prepare('SELECT id, pw FROM users WHERE username = ?').bind(username).first<{ id: string; pw: string }>();
  if (!row || !(await verifyPassword(pw, row.pw))) {
    await new Promise((r) => setTimeout(r, 600));
    return loginPage(c, 'Jméno nebo heslo nesedí.', username, 400);
  }
  return startSession(c.env, row.id, next);
}

async function logout(c: Ctx): Promise<Response> {
  const token = readCookie(c.req, SESSION);
  if (token) await c.env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(await sha256(token)).run();
  return redirect('/', [cookie(SESSION, '', 0)]);
}

/* ---------- layout ---------- */

const NAV: { href: string; label: string; auth?: boolean; when?: (c: Ctx) => boolean }[] = [
  { href: '/pravidla', label: 'Pravidla' },
  { href: '/engine', label: 'Engine' },
  { href: '/hry', label: 'Hry', auth: true },
  { href: '/hlasovani', label: 'Hlasování', auth: true, when: (c) => c.phase === 'hlasovani' },
  { href: '/vysledky', label: 'Výsledky', auth: true, when: (c) => c.phase === 'vysledky' },
  { href: '/projekt', label: 'Můj projekt', auth: true },
  { href: '/profil', label: 'Profil a MCP', auth: true },
  { href: '/admin', label: 'Admin', auth: true, when: (c) => !!c.user?.is_admin },
];

function page(c: Ctx, title: string, body: string, opts: { status?: number; wide?: boolean; flash?: string; flashKind?: 'ok' | 'err' } = {}): Response {
  const path = c.url.pathname.replace(/\/+$/, '') || '/';
  const items = NAV.filter((n) => (!n.auth || c.user) && (!n.when || n.when(c)))
    .map((n) => `<li><a href="${n.href}"${path === n.href || (n.href !== '/' && path.startsWith(n.href + '/')) ? ' aria-current="page"' : ''}>${n.label}</a></li>`).join('');
  const account = c.user
    ? `<form method="post" action="/odhlasit" class="logout"><span class="me">${esc(c.user.name)}</span><button type="submit" class="link">Odhlásit</button></form>`
    : `<a class="btn small" href="/prihlaseni">Přihlásit</a>`;
  const flash = opts.flash ? `<p class="flash ${opts.flashKind || 'ok'}" role="${opts.flashKind === 'err' ? 'alert' : 'status'}">${esc(opts.flash)}</p>` : '';
  const html = `<!DOCTYPE html><html lang="cs"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>${esc(title)} · GameJam 2026 · NOXGAMES</title><meta name="robots" content="noindex"><meta name="theme-color" content="#001a33">
<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Montserrat:wght@700;800;900&family=JetBrains+Mono:wght@400;600&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/assets/app.css?v=5"></head>
<body><a class="skip" href="#main">Přeskočit na obsah</a>
<header class="top"><div class="bar">
<a class="brand" href="/" aria-label="GameJam 2026, úvod"><img src="/assets/noxgames-logo.png" alt="NOXGAMES" width="120" height="24"><span>GameJam 2026</span></a>
<button class="menu" type="button" aria-expanded="false" aria-controls="nav"><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><span class="sr">Menu</span></button>
<nav id="nav" aria-label="Hlavní"><ul>${items}</ul>${account}</nav>
</div></header>
<main id="main" class="${opts.wide ? 'wide' : ''}">${flash}${body}</main>
<footer class="foot"><div><span>NOXGAMES GameJam 2026 · 9. až 17. 12., vyhodnocení 18. 12.</span><span>Pomoc: David a Čoud</span></div></footer>
<script src="/assets/app.js?v=5" defer></script></body></html>`;
  return new Response(html, { status: opts.status || 200, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
}

function notFound(c: Ctx): Response {
  return page(c, 'Nenalezeno', `<section class="narrow"><h1>Tahle stránka tu není</h1><p class="lead">Zkus <a href="/">úvod</a> nebo <a href="/projekt">svůj projekt</a>.</p></section>`, { status: 404 });
}

const flashOf = (c: Ctx) => {
  const ok = c.url.searchParams.get('ok');
  const err = c.url.searchParams.get('err');
  return err ? { flash: err, flashKind: 'err' as const } : ok ? { flash: ok, flashKind: 'ok' as const } : {};
};
const back = (path: string, msg: string, kind: 'ok' | 'err' = 'ok') => redirect(`${path}?${kind}=${encodeURIComponent(msg)}`);

/* ---------- public pages ---------- */

function countdown(env: Env, phase: Phase): { label: string; target: string } | null {
  const now = Date.now();
  if (now < Date.parse(env.JAM_START)) return { label: 'Do startu jamu zbývá', target: env.JAM_START };
  if (now < Date.parse(env.JAM_DEADLINE) && (phase === 'jam' || phase === 'registrace')) return { label: 'Do uzávěrky zbývá', target: env.JAM_DEADLINE };
  return null;
}

function fmtLeft(ms: number): string {
  const m = Math.max(0, Math.floor(ms / 60000));
  const d = Math.floor(m / 1440), h = Math.floor((m % 1440) / 60), mm = m % 60;
  return d ? `${d} d ${h} h ${mm} min` : `${h} h ${mm} min`;
}

function home(c: Ctx): Response {
  const cd = countdown(c.env, c.phase);
  const phase = PHASES.find((p) => p.id === c.phase)!;
  const cta = c.user
    ? `<a class="btn" href="/projekt">Můj projekt</a><a class="btn ghost" href="/engine">Jak začít s NoxEngine</a>`
    : `<a class="btn" href="/registrace">Založit účet</a><a class="btn ghost" href="/prihlaseni">Přihlásit se</a>`;
  const schedule = [
    ['po 7. 12.', '13:00', 'Ceremonie konce roku', 'představení jamu, témat a webu'],
    ['út 8. 12.', '10:00', 'Den přednášek', 'State of AI, SharedBackend a NoxEngine, účty a týmy'],
    ['st 9. 12.', '10:00', 'Start jamu', 'od teď se vyvíjí'],
    ['čt 17. 12.', '18:00', 'Uzávěrka', 'platí poslední nahraná verze'],
    ['pá 18. 12.', 'večírek', 'Ukázky a hlasování', 'vyhlášení vítězů'],
  ];
  const body = `
<section class="hero">
  <h1>GameJam <span>2026</span></h1>
  <p class="lead">9. až 17. prosince. Sám nebo v týmu až tří lidí. Pracuj s čímkoliv, jen <strong>výsledná hra musí běžet v NoxEngine</strong>.</p>
  <div class="status">
    <span class="phase phase-${c.phase}">${phase.label}</span>
    ${cd ? `<span class="count" data-target="${cd.target}">${cd.label} <b>${fmtLeft(Date.parse(cd.target) - Date.now())}</b></span>` : `<span class="count">${phase.hint}</span>`}
  </div>
  <div class="cta">${cta}</div>
</section>

<section class="block">
  <h2>Harmonogram</h2>
  <ol class="timeline">${schedule.map(([d, t, h, s]) => `<li><time>${d}<small>${t}</small></time><div><b>${h}</b><span>${s}</span></div></li>`).join('')}</ol>
</section>

<section class="block split">
  <div>
    <h2>Témata</h2>
    <p class="muted">Téma je volné. Body navíc dostane hra blízko produktové strategii 2027, kterou poprvé ukážeme na ceremonii.</p>
  </div>
  <dl class="themes">${THEMES.map((t) => `<div><dt>${t.label}</dt><dd>${t.hint}</dd></div>`).join('')}</dl>
</section>

<section class="block prize">
  <h2>O co se hraje</h2>
  <p class="prize-line">Vítěz nebo vítězný tým získá bonus <strong>5 až 10 tis. Kč</strong>.</p>
  <p class="muted">Částku schvaluje exekutiva, tým si bonus dělí rovným dílem. Nejlepší hry dostanou v lednu slot v CPI pipeline včetně kreativ. Hlasuje celá firma na večírku 18. 12.: každý rozdá 3, 2 a 1 bod třem různým hrám, pro vlastní hlasovat nejde.</p>
</section>

<section class="block">
  <h2>Jak na to</h2>
  <ol class="steps">
    <li><b>Založ si účet</b> s kódem jamu, který zazní na ceremonii.</li>
    <li><b>Založ projekt</b> nebo se přidej do týmu kódem od kolegy.</li>
    <li><b>Rozjeď NoxEngine</b> podle <a href="/engine/quickstart">rychlého startu</a> a připoj ho do Claude Code přes MCP.</li>
    <li><b>Připoj i MCP jamu</b> z <a href="/profil">profilu</a>. Agent pak umí číst pravidla, dokumentaci a odevzdávat.</li>
    <li><b>Odevzdej do čt 17. 12. 18:00:</b> web build, jednostránku a obrázek do galerie.</li>
  </ol>
</section>`;
  return page(c, 'Úvod', body, { wide: true });
}

const ENGINE_DOCS: Record<string, { title: string; desc: string }> = {
  quickstart: { title: 'Rychlý start pro GameJam', desc: 'Instalace, vlastní hra, MCP do Claude Code, web build a odevzdání. Začni tady.' },
  guide: { title: 'Engine Guide 0.2', desc: 'Proč engine existuje, principy, editor, data, skiny, PvP a platformy (anglicky).' },
  agent_guide: { title: 'Agent Guide', desc: 'Kompletní referenční příručka pro AI agenty: příkazy, game folders, systémy, UI, buildy (anglicky, dlouhá).' },
  cpi_assets: { title: 'CPI Asset Guide', desc: 'Jak dělat assety a kreativy pro CPI testy (anglicky).' },
};

function enginePage(c: Ctx): Response {
  const body = `
<section class="narrow">
  <h1>NoxEngine</h1>
  <p class="lead">Náš engine v Rustu postavený pro AI agenty. Každá akce je příkaz, agent ho volá přes MCP stejně, jako ty klikáš v editoru. Hratelnost je v JSON datech, vzhled je skin ve složce.</p>
  <ul class="doclist">${Object.entries(ENGINE_DOCS).map(([k, d]) => `<li><a href="/engine/${k}"><b>${d.title}</b><span>${d.desc}</span></a></li>`).join('')}</ul>
  <h2>Nejrychlejší cesta</h2>
  <pre><code>git clone https://github.com/NoxgamesStudio/NoxEngine.git
cd NoxEngine && ./run.sh nox
target/nox/nox new moje_hra
target/nox/nox run moje_hra --editor
claude mcp add --transport http noxengine http://127.0.0.1:27500/mcp</code></pre>
  <p class="muted">Nová hra z <code>nox new</code> poslouchá na portu 27500, Warcamp na 27530 (pole <code>mcp_port</code> v <code>game.json</code>).</p>
  <p class="muted">Živý web enginu s buildy, dokumentací a videi: <a href="https://noxengine.studio-0b0.workers.dev" rel="noopener" target="_blank">noxengine.studio-0b0.workers.dev</a>. Přístup k repu ti dá David nebo Čoud.</p>
</section>`;
  return page(c, 'Engine', body);
}

function docPage(c: Ctx, key: string, title: string): Response {
  const md = CONTENT[key] || '';
  if (!md) return page(c, title, `<section class="narrow"><h1>${esc(title)}</h1><p>Dokument se připravuje.</p></section>`);
  const { html, headings } = renderMarkdown(md);
  const toc = headings.filter((h) => h.level === 2);
  const aside = toc.length > 2 ? `<nav class="toc" aria-label="Obsah"><b>Obsah</b><ol>${toc.map((h) => `<li><a href="#${h.id}">${esc(h.text)}</a></li>`).join('')}</ol></nav>` : '';
  const crumbs = key === 'rules' ? '' : `<p class="crumbs"><a href="/engine">Engine</a></p>`;
  return page(c, title, `<div class="doc-wrap">${aside}<article class="doc">${crumbs}${html}</article></div>`, { wide: true });
}

function registerPage(c: Ctx, error = '', v: { name?: string; username?: string; code?: string } = {}, status = 200): Response {
  const body = `
<section class="auth">
  <h1>Založit účet</h1>
  <p class="lead">Účet je osobní. Tým si pak založíš nebo se do něj přidáš v projektu.</p>
  ${error ? `<p class="flash err" role="alert">${esc(error)}</p>` : ''}
  <form method="post" action="/registrace" class="form">
    <label>Jméno <span class="hint">tak, jak tě znají kolegové</span><input name="name" required maxlength="40" autocomplete="name" value="${esc(v.name)}"></label>
    <label>Přihlašovací jméno <span class="hint">malá písmena bez diakritiky, např. david.v</span><input name="username" required pattern="[a-z0-9._\\-]{2,24}" maxlength="24" autocomplete="username" autocapitalize="none" spellcheck="false" value="${esc(v.username)}"></label>
    <label>Heslo <span class="hint">aspoň 8 znaků</span><input name="password" type="password" required minlength="8" autocomplete="new-password"></label>
    <label>Kód jamu <span class="hint">zazní na ceremonii 7. 12.</span><input name="code" required autocomplete="off" autocapitalize="characters" spellcheck="false" value="${esc(v.code)}"></label>
    <button class="btn" type="submit">Založit účet</button>
  </form>
  <p class="muted">Už účet máš? <a href="/prihlaseni">Přihlas se</a>.</p>
</section>`;
  return page(c, 'Založit účet', body, { status });
}

function loginPage(c: Ctx, error = '', username = '', status = 200): Response {
  const next = esc(c.url.searchParams.get('next') || '/projekt');
  const body = `
<section class="auth">
  <h1>Přihlásit se</h1>
  ${error ? `<p class="flash err" role="alert">${esc(error)}</p>` : ''}
  <form method="post" action="/prihlaseni" class="form">
    <label>Přihlašovací jméno<input name="username" required autocomplete="username" autocapitalize="none" spellcheck="false" value="${esc(username)}"></label>
    <label>Heslo<input name="password" type="password" required autocomplete="current-password"></label>
    <input type="hidden" name="next" value="${next}">
    <button class="btn" type="submit">Přihlásit se</button>
  </form>
  <p class="muted">Ještě nemáš účet? <a href="/registrace">Založ si ho</a>. Zapomenuté heslo obnoví David.</p>
</section>`;
  return page(c, 'Přihlásit se', body, { status });
}

/* ---------- project ---------- */

const themeOptions = (sel: string) => THEMES.map((t) => `<option value="${t.id}"${t.id === sel ? ' selected' : ''}>${t.label}</option>`).join('');
const mb = (b: number) => `${(b / 1024 / 1024).toFixed(1).replace('.', ',')} MB`;

async function projectPage(c: Ctx): Promise<Response> {
  const user = c.user!;
  const p = await projectOf(c.env, user.id);
  const fl = flashOf(c);
  if (!p) {
    const block = await editBlock(c.env, user, 'text');
    const body = `
<section class="narrow">
  <h1>Můj projekt</h1>
  <p class="lead">Ještě nejsi v žádném projektu. Jdeš sám, nebo s týmem?</p>
  ${block ? `<p class="flash err">${esc(block)}</p>` : `
  <div class="choice">
    <form method="post" action="/projekt/zalozit" class="form">
      <h2>Založit projekt</h2>
      <p class="muted">Pro jednotlivce i tým. Dostaneš kód týmu, který pošleš kolegům.</p>
      <label>Pracovní název hry<input name="title" required maxlength="${LIMITS.title}" placeholder="např. Hex Rush"></label>
      <label>Téma<select name="theme">${themeOptions('volne')}</select></label>
      <button class="btn" type="submit">Založit projekt</button>
    </form>
    <form method="post" action="/projekt/pridat" class="form">
      <h2>Přidat se do týmu</h2>
      <p class="muted">Kód ti dá ten, kdo projekt založil. Tým má nejvýš ${LIMITS.teamSize} lidi.</p>
      <label>Kód týmu<input name="code" required maxlength="12" autocapitalize="characters" spellcheck="false" placeholder="ABC123" class="mono"></label>
      <button class="btn ghost" type="submit">Přidat se</button>
    </form>
  </div>`}
</section>`;
    return page(c, 'Můj projekt', body, fl);
  }
  const members = await membersOf(c.env, p.id);
  const textBlock = await editBlock(c.env, user, 'text');
  const uploadBlock = await editBlock(c.env, user, 'upload');
  const dis = textBlock ? ' disabled' : '';
  const checklist = [
    ['Název a téma', true],
    ['Jednostránka', !!p.onepager],
    ['Web build', !!p.build_version],
    ['Obrázek do galerie', !!p.cover_key],
  ] as const;
  const body = `
<section class="project">
  <div class="project-head">
    <div>
      <h1>${esc(p.title)}</h1>
      <p class="muted">${esc(themeLabel(p.theme))} · ${members.map((m) => esc(m.name)).join(', ')}${members.length < LIMITS.teamSize ? ` · kód týmu <code class="copy" data-copy="${p.team_code}" title="Kliknutím zkopíruješ">${p.team_code}</code>` : ''}</p>
    </div>
    <ul class="checks" aria-label="Stav odevzdání">${checklist.map(([l, ok]) => `<li class="${ok ? 'ok' : ''}"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">${ok ? '<path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' : '<circle cx="8" cy="8" r="5.5" fill="none" stroke="currentColor" stroke-width="1.5"/>'}</svg>${l}<span class="sr">${ok ? ' hotovo' : ' chybí'}</span></li>`).join('')}</ul>
  </div>
  ${textBlock ? `<p class="flash err">${esc(textBlock)}</p>` : ''}

  <div class="project-grid">
    <form method="post" action="/projekt/upravit" class="form panel">
      <h2>Odevzdání</h2>
      <label>Název hry<input name="title" required maxlength="${LIMITS.title}" value="${esc(p.title)}"${dis}></label>
      <label>Téma<select name="theme"${dis}>${themeOptions(p.theme)}</select></label>
      <label>Jednostránka <span class="hint">Markdown: co to je, pro koho, jak se hraje, proč v 2027, na co ze strategie navazuje, co je nové</span>
        <textarea name="onepager" rows="14" maxlength="${LIMITS.onepager}"${dis}>${esc(p.onepager)}</textarea></label>
      <label>Odkaz na APK <span class="hint">volitelné</span><input name="apk_url" type="url" value="${esc(p.apk_url)}" placeholder="https://"${dis}></label>
      <label>Odkaz na video <span class="hint">volitelné</span><input name="video_url" type="url" value="${esc(p.video_url)}" placeholder="https://"${dis}></label>
      <button class="btn" type="submit"${dis}>Uložit</button>
    </form>

    <div class="stack">
      <form method="post" action="/projekt/build" enctype="multipart/form-data" class="form panel upload">
        <h2>Web build</h2>
        ${p.build_version ? `<p>Nahráno ${esc(pragueTime(p.build_at))}, ${p.build_files} souborů, ${mb(p.build_bytes)}. <a href="${playUrl(c.env, p)}" target="_blank" rel="noopener">Zahrát</a></p>` : '<p class="muted">Zatím nic. ZIP obsahu složky <code>moje_hra/.nox/web</code> z <code>nox build web</code>.</p>'}
        ${uploadBlock ? `<p class="hint">${esc(uploadBlock)}</p>` : `<label>ZIP s buildem <span class="hint">do ${LIMITS.buildZipMB} MB, platí poslední verze</span><input type="file" name="file" accept=".zip,application/zip" required></label>
        <button class="btn" type="submit">Nahrát build</button><progress class="up-progress" max="100" value="0" hidden></progress><p class="up-status hint" aria-live="polite"></p>`}
      </form>
      <form method="post" action="/projekt/obrazek" enctype="multipart/form-data" class="form panel upload">
        <h2>Obrázek do galerie</h2>
        ${p.cover_key ? `<img class="cover-preview" src="${coverUrl(c.env, p)}" alt="Náhled hry ${esc(p.title)}">` : '<p class="muted">Screenshot nebo key art, ideálně 16:9.</p>'}
        ${uploadBlock ? '' : `<label>Obrázek <span class="hint">PNG, JPG, WebP nebo GIF do ${LIMITS.coverMB} MB</span><input type="file" name="file" accept="image/png,image/jpeg,image/webp,image/gif" required></label>
        <button class="btn ghost" type="submit">Nahrát obrázek</button><progress class="up-progress" max="100" value="0" hidden></progress><p class="up-status hint" aria-live="polite"></p>`}
      </form>
      <div class="panel">
        <h2>Odevzdání přes agenta</h2>
        <p class="muted">S MCP jamu z <a href="/profil">profilu</a> zvládne Claude Code vyplnit jednostránku i nahrát build sám: nástroje <code>update_submission</code> a <code>get_build_upload_url</code>.</p>
      </div>
      <form method="post" action="/projekt/odejit" class="leave" data-confirm="Opravdu odejít z projektu? Pokud jsi poslední člen, projekt i build se smažou.">
        <button class="link danger" type="submit"${dis}>Odejít z projektu</button>
      </form>
    </div>
  </div>
</section>`;
  return page(c, 'Můj projekt', body, { ...fl, wide: true });
}

async function doCreate(c: Ctx): Promise<Response> {
  const f = await c.req.formData();
  const r = await createProject(c.env, c.user!, String(f.get('title') || ''), String(f.get('theme') || 'volne'));
  return typeof r === 'string' ? back('/projekt', r, 'err') : back('/projekt', `Projekt založen. Kód týmu ${r.team_code} pošli kolegům, pokud jdete v týmu.`);
}

async function doJoin(c: Ctx): Promise<Response> {
  const f = await c.req.formData();
  const r = await joinTeam(c.env, c.user!, String(f.get('code') || ''));
  return typeof r === 'string' ? back('/projekt', r, 'err') : back('/projekt', `Jsi v týmu projektu ${r.title}.`);
}

async function doUpdate(c: Ctx): Promise<Response> {
  const f = await c.req.formData();
  const r = await updateSubmission(c.env, c.user!, {
    title: f.get('title') ?? undefined, theme: f.get('theme') ?? undefined, onepager: f.get('onepager') ?? undefined,
    apk_url: f.get('apk_url') ?? undefined, video_url: f.get('video_url') ?? undefined,
  });
  return typeof r === 'string' ? back('/projekt', r, 'err') : back('/projekt', 'Uloženo.');
}

async function doLeave(c: Ctx): Promise<Response> {
  const err = await leaveProject(c.env, c.user!);
  return err ? back('/projekt', err, 'err') : back('/projekt', 'Odešel jsi z projektu.');
}

async function doBuild(c: Ctx): Promise<Response> {
  const p = await projectOf(c.env, c.user!.id);
  if (!p) return back('/projekt', 'Nejdřív založ projekt.', 'err');
  const block = await editBlock(c.env, c.user!, 'upload');
  if (block) return back('/projekt', block, 'err');
  const file = (await c.req.formData()).get('file');
  if (!file || typeof file === 'string') return back('/projekt', 'Vyber ZIP s buildem.', 'err');
  const r = await storeBuild(c.env, p.id, new Uint8Array(await (file as File).arrayBuffer()));
  return typeof r === 'string' ? back('/projekt', r, 'err') : back('/projekt', `Build nahrán: ${r.files} souborů, ${mb(r.bytes)}.`);
}

async function doCover(c: Ctx): Promise<Response> {
  const p = await projectOf(c.env, c.user!.id);
  if (!p) return back('/projekt', 'Nejdřív založ projekt.', 'err');
  const block = await editBlock(c.env, c.user!, 'upload');
  if (block) return back('/projekt', block, 'err');
  const file = (await c.req.formData()).get('file');
  if (!file || typeof file === 'string') return back('/projekt', 'Vyber obrázek.', 'err');
  const f = file as File;
  const err = await storeCover(c.env, p.id, new Uint8Array(await f.arrayBuffer()), f.type);
  return err ? back('/projekt', err, 'err') : back('/projekt', 'Obrázek nahrán.');
}

async function upload(req: Request, env: Env, kind: 'build' | 'cover', token: string): Promise<Response> {
  if (req.method !== 'PUT' && req.method !== 'POST') return json({ error: 'Použij PUT s obsahem souboru v těle.' }, 405, { allow: 'PUT' });
  const t = await consumeUploadToken(env, token, kind);
  if (!t) return json({ error: 'Adresa pro nahrání neplatí nebo už byla použitá. Vyžádej si novou.' }, 403);
  const block = await editBlock(env, t.user, 'upload');
  if (block) return json({ error: block }, 403);
  const data = new Uint8Array(await req.arrayBuffer());
  if (kind === 'build') {
    const r = await storeBuild(env, t.project_id, data);
    if (typeof r === 'string') return json({ error: r }, 400);
    const p = await projectById(env, t.project_id);
    return json({ ok: true, ...r, play_url: p ? playUrl(env, p) : null });
  }
  const err = await storeCover(env, t.project_id, data, req.headers.get('content-type') || '');
  return err ? json({ error: err }, 400) : json({ ok: true });
}

/* ---------- profile / MCP tokens ---------- */

async function profilePage(c: Ctx): Promise<Response> {
  const tokens = await c.env.DB.prepare('SELECT token_hash, hint, created_at, last_used_at FROM mcp_tokens WHERE user_id = ? ORDER BY created_at DESC')
    .bind(c.user!.id).all<{ token_hash: string; hint: string; created_at: string; last_used_at: string | null }>();
  const fresh = c.url.searchParams.get('token');
  const fl = flashOf(c);
  const mcpUrl = `${c.env.PUBLIC_URL}/mcp`;
  const cmd = (t: string) => `claude mcp add --transport http gamejam ${mcpUrl} --header "Authorization: Bearer ${t}"`;
  const body = `
<section class="narrow">
  <h1>Profil a MCP</h1>
  <p class="lead">${esc(c.user!.name)} <span class="muted">(${esc(c.user!.username)})</span></p>
  <h2>MCP jamu pro Claude Code</h2>
  <p>S tímhle MCP agent čte pravidla, témata a dokumentaci NoxEngine, spravuje tvůj projekt a tým, vyplní jednostránku a nahraje build. Token je osobní, nesdílej ho.</p>
  ${fresh ? `<div class="token-box" role="status"><p><b>Nový token.</b> Zobrazí se jen teď, zkopíruj si příkaz:</p><pre><code>${esc(cmd(fresh))}</code></pre><button class="btn small copy" type="button" data-copy="${esc(cmd(fresh))}">Zkopírovat příkaz</button></div>` : ''}
  <form method="post" action="/profil/token"><button class="btn" type="submit">${tokens.results.length ? 'Vygenerovat další token' : 'Vygenerovat token'}</button></form>
  ${tokens.results.length ? `<div class="table"><table><thead><tr><th>Token</th><th>Vytvořen</th><th>Naposledy použit</th><th><span class="sr">Akce</span></th></tr></thead><tbody>${tokens.results.map((t) => `<tr><td><code>${esc(t.hint)}…</code></td><td>${esc(pragueTime(t.created_at))}</td><td>${esc(pragueTime(t.last_used_at)) || 'zatím ne'}</td><td><form method="post" action="/profil/token/smazat"><input type="hidden" name="id" value="${esc(t.token_hash)}"><button class="link danger" type="submit">Zrušit</button></form></td></tr>`).join('')}</tbody></table></div>` : ''}
  <h2>Co agent umí</h2>
  <dl class="tools">
    <div><dt><code>jam_info</code>, <code>jam_rules</code>, <code>jam_themes</code></dt><dd>stav jamu, pravidla, témata</dd></div>
    <div><dt><code>engine_docs</code></dt><dd>rychlý start, Engine Guide, Agent Guide, CPI Asset Guide</dd></div>
    <div><dt><code>my_project</code>, <code>create_project</code>, <code>join_team</code></dt><dd>projekt, tým, co ještě chybí</dd></div>
    <div><dt><code>update_submission</code></dt><dd>název, téma, jednostránka, odkazy</dd></div>
    <div><dt><code>get_build_upload_url</code>, <code>get_cover_upload_url</code></dt><dd>jednorázová adresa pro nahrání buildu nebo obrázku přes curl</dd></div>
    <div><dt><code>list_projects</code></dt><dd>co dělají ostatní</dd></div>
  </dl>
  <p class="muted">Engine má vlastní MCP (přes 170 příkazů), připojení je v <a href="/engine/quickstart">rychlém startu</a>.</p>
</section>`;
  return page(c, 'Profil a MCP', body, fl);
}

async function newToken(c: Ctx): Promise<Response> {
  const count = await c.env.DB.prepare('SELECT COUNT(*) AS n FROM mcp_tokens WHERE user_id = ?').bind(c.user!.id).first<{ n: number }>();
  if ((count?.n || 0) >= 5) return back('/profil', 'Máš už 5 tokenů. Nějaký zruš.', 'err');
  const token = secretToken('gj_');
  await c.env.DB.prepare('INSERT INTO mcp_tokens (token_hash, user_id, hint) VALUES (?, ?, ?)').bind(await sha256(token), c.user!.id, token.slice(0, 8)).run();
  return redirect(`/profil?token=${encodeURIComponent(token)}`);
}

async function deleteToken(c: Ctx): Promise<Response> {
  const id = String((await c.req.formData()).get('id') || '');
  await c.env.DB.prepare('DELETE FROM mcp_tokens WHERE token_hash = ? AND user_id = ?').bind(id, c.user!.id).run();
  return back('/profil', 'Token zrušen.');
}

/* ---------- gallery, voting, results ---------- */

async function galleryPage(c: Ctx): Promise<Response> {
  const items = await gallery(c.env);
  const body = `
<section>
  <div class="page-head"><h1>Hry</h1><p class="muted">${items.length ? `${items.length} ${items.length === 1 ? 'projekt' : items.length < 5 ? 'projekty' : 'projektů'}` : ''}</p></div>
  ${items.length ? `<ul class="gallery">${items.map((p) => `<li><a href="/hry/${p.id}">
    <div class="thumb">${p.cover_key ? `<img src="${coverUrl(c.env, p)}" alt="" loading="lazy">` : `<span>${esc(p.title.slice(0, 1).toUpperCase())}</span>`}</div>
    <b>${esc(p.title)}</b><span class="muted">${esc(themeLabel(p.theme))} · ${esc(p.members || '')}</span>
    ${p.build_version ? '<span class="tag">hratelné</span>' : ''}</a></li>`).join('')}</ul>`
    : `<p class="empty">Zatím tu žádný projekt není. ${c.phase === 'registrace' || c.phase === 'jam' ? '<a href="/projekt">Založ první.</a>' : ''}</p>`}
</section>`;
  return page(c, 'Hry', body, { wide: true });
}

async function gamePage(c: Ctx, id: string): Promise<Response> {
  const p = await projectById(c.env, id);
  if (!p) return notFound(c);
  const members = await membersOf(c.env, p.id);
  const play = playUrl(c.env, p);
  const one = p.onepager ? renderMarkdown(p.onepager).html : '<p class="muted">Jednostránka zatím chybí.</p>';
  const body = `
<article class="game">
  <p class="crumbs"><a href="/hry">Hry</a></p>
  <div class="game-head">
    <div><h1>${esc(p.title)}</h1><p class="muted">${esc(themeLabel(p.theme))} · ${members.map((m) => esc(m.name)).join(', ')}</p></div>
    <div class="game-actions">${play ? `<button class="btn small ghost" type="button" data-fullscreen="player">Celá obrazovka</button><a class="btn small ghost" href="${play}" target="_blank" rel="noopener">Nové okno</a>` : ''}${p.apk_url ? `<a class="btn small ghost" href="${esc(p.apk_url)}" target="_blank" rel="noopener">APK</a>` : ''}${p.video_url ? `<a class="btn small ghost" href="${esc(p.video_url)}" target="_blank" rel="noopener">Video</a>` : ''}</div>
  </div>
  ${play ? `<div class="player" id="player"><iframe src="${play}" title="Hra ${esc(p.title)}" allow="fullscreen; autoplay; gamepad"></iframe></div>` : p.cover_key ? `<img class="cover" src="${coverUrl(c.env, p)}" alt="Náhled hry ${esc(p.title)}">` : '<p class="empty">Hra zatím nemá web build.</p>'}
  <div class="doc onepager">${one}</div>
</article>`;
  return page(c, p.title, body, { wide: true });
}

async function votePage(c: Ctx, error = ''): Promise<Response> {
  const fl = error ? { flash: error, flashKind: 'err' as const } : flashOf(c);
  if (c.phase !== 'hlasovani') {
    return page(c, 'Hlasování', `<section class="narrow"><h1>Hlasování</h1><p class="lead">Hlasování se otevře v pátek 18. 12. na večírku, po ukázkách her.</p></section>`, fl);
  }
  const items = (await gallery(c.env)).filter((p) => p.votable);
  const mine = await projectOf(c.env, c.user!.id);
  const votes = await myVotes(c.env, c.user!.id);
  if (!items.some((p) => p.id !== mine?.id)) return page(c, 'Hlasování', `<section class="narrow"><h1>Hlasování</h1><p class="lead">Zatím není pro co hlasovat: žádná jiná hra nemá jednostránku ani build.</p></section>`, fl);
  const options = items.filter((p) => p.id !== mine?.id);
  const pts = [3, 2, 1].slice(0, Math.min(3, options.length));
  const voted = Object.keys(votes).length > 0;
  const body = `
<section class="vote-page">
  <h1>Hlasování</h1>
  <p class="lead">Rozdej ${pts.length === 3 ? '3, 2 a 1 bod třem různým hrám' : pts.length === 2 ? '3 a 2 body dvěma různým hrám' : '3 body jedné hře'}. Myslí se na zábavu, napojení na strategii 2027, proveditelnost a potenciál pro CPI test. Pro vlastní hru hlasovat nejde.</p>
  ${voted && !fl.flash ? '<p class="flash ok">Hlas máš odevzdaný. Do konce hlasování ho můžeš změnit.</p>' : ''}
  <form method="post" action="/hlasovani" class="vote" data-points="${pts.join(',')}">
    <fieldset>
      <legend class="sr">Body pro hry</legend>
      <ul class="ballot">${options.map((p) => `<li>
        <a class="ballot-game" href="/hry/${p.id}"><span class="thumb">${p.cover_key ? `<img src="${coverUrl(c.env, p)}" alt="" loading="lazy">` : `<span>${esc(p.title.slice(0, 1).toUpperCase())}</span>`}</span><span><b>${esc(p.title)}</b><span class="muted">${esc(themeLabel(p.theme))} · ${esc(p.members || '')}</span></span></a>
        <span class="ballot-pts" role="group" aria-label="Body pro ${esc(p.title)}">${pts.map((pt) => `<label class="pt"><input type="radio" name="p${pt}" value="${p.id}"${votes[pt] === p.id ? ' checked' : ''} required><span>${pt}</span><span class="sr"> ${pt === 1 ? 'bod' : 'body'}</span></label>`).join('')}</span>
      </li>`).join('')}</ul>
    </fieldset>
    <div class="vote-bar"><p class="vote-sum" aria-live="polite">${voted ? 'Hlas je uložený, můžeš ho změnit.' : 'Klikni u hry na počet bodů.'}</p><button class="btn" type="submit">${voted ? 'Změnit hlas' : 'Odevzdat hlas'}</button></div>
  </form>
</section>`;
  return page(c, 'Hlasování', body, fl);
}

async function doVote(c: Ctx): Promise<Response> {
  const f = await c.req.formData();
  const err = await castVotes(c.env, c.user!, { 3: String(f.get('p3') || ''), 2: String(f.get('p2') || ''), 1: String(f.get('p1') || '') });
  return err ? votePage(c, err) : back('/hlasovani', 'Díky, hlas je uložený.');
}

async function resultsTable(c: Ctx, top = 0): Promise<string> {
  const { rows, voters } = await results(c.env);
  const list = top ? rows.slice(0, top) : rows;
  if (!rows.length) return '<p class="empty">Žádné projekty.</p>';
  return `<p class="muted">Hlasovalo ${voters} lidí.</p><ol class="results">${list.map((r, i) => `<li class="${i === 0 && r.points > 0 ? 'win' : ''}"><span class="rank">${i + 1}.</span><a href="/hry/${r.id}"><b>${esc(r.title)}</b><span class="muted">${esc(r.members || '')}</span></a><span class="score"><b>${r.points}</b> b.<small>${r.firsts}× 3 body</small></span></li>`).join('')}</ol>`;
}

async function resultsPage(c: Ctx): Promise<Response> {
  if (c.phase !== 'vysledky' && !c.user?.is_admin) return page(c, 'Výsledky', '<section class="narrow"><h1>Výsledky</h1><p class="lead">Výsledky vyhlásíme na večírku 18. 12.</p></section>');
  return page(c, 'Výsledky', `<section class="narrow"><h1>Výsledky</h1><p class="lead">Vítěz nebo vítězný tým získá bonus 5 až 10 tis. Kč (ke schválení), nejlepší hry slot v CPI pipeline v lednu. Při shodě bodů rozhoduje exekutiva.</p>${await resultsTable(c)}</section>`);
}

/* ---------- admin ---------- */

async function adminPage(c: Ctx): Promise<Response> {
  const users = await c.env.DB.prepare(
    `SELECT u.name, u.username, u.created_at, p.title, p.id AS pid FROM users u LEFT JOIN members m ON m.user_id = u.id LEFT JOIN projects p ON p.id = m.project_id ORDER BY u.created_at`,
  ).all<{ name: string; username: string; created_at: string; title: string | null; pid: string | null }>();
  const items = await gallery(c.env);
  const body = `
<section>
  <h1>Admin</h1>
  <h2>Fáze jamu</h2>
  <form method="post" action="/admin/faze" class="phases" data-confirm-phase>${PHASES.map((p) => `<button type="submit" name="phase" value="${p.id}" class="phase-btn${p.id === c.phase ? ' on' : ''}"${p.id === c.phase ? ' aria-pressed="true"' : ''}><b>${p.label}</b><span>${p.hint}</span></button>`).join('')}</form>
  <p class="muted">Start ${esc(pragueTime(c.env.JAM_START))}, uzávěrka ${esc(pragueTime(c.env.JAM_DEADLINE))} (nahrávání se po ní zavře samo, admini mohou dál). Kód jamu je secret JAM_CODE.</p>
  <div class="admin-grid">
    <div><h2>Účastníci (${users.results.length})</h2><div class="table"><table><thead><tr><th>Jméno</th><th>Login</th><th>Projekt</th></tr></thead><tbody>${users.results.map((u) => `<tr><td>${esc(u.name)}</td><td><code>${esc(u.username)}</code></td><td>${u.pid ? `<a href="/hry/${u.pid}">${esc(u.title)}</a>` : '<span class="muted">bez projektu</span>'}</td></tr>`).join('')}</tbody></table></div></div>
    <div><h2>Projekty (${items.length})</h2><div class="table"><table><thead><tr><th>Hra</th><th>Jednostránka</th><th>Build</th></tr></thead><tbody>${items.map((p) => `<tr><td><a href="/hry/${p.id}">${esc(p.title)}</a><br><span class="muted">${esc(p.members || '')}</span></td><td>${p.onepager ? 'ano' : '<span class="muted">ne</span>'}</td><td>${p.build_version ? esc(pragueTime(p.build_at)) : '<span class="muted">ne</span>'}</td></tr>`).join('')}</tbody></table></div></div>
  </div>
  <h2>Průběžné výsledky</h2>
  ${await resultsTable(c)}
</section>`;
  return page(c, 'Admin', body, { ...flashOf(c), wide: true });
}

async function doPhase(c: Ctx): Promise<Response> {
  const phase = String((await c.req.formData()).get('phase') || '') as Phase;
  if (!PHASES.some((p) => p.id === phase)) return back('/admin', 'Neznámá fáze.', 'err');
  await setPhase(c.env, phase);
  return back('/admin', `Fáze nastavena: ${PHASES.find((p) => p.id === phase)!.label}.`);
}
