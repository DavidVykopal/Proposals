import { CONTENT } from './content.generated.ts';
import { handleMcp } from './mcp.ts';
import { renderMarkdown } from './md.ts';
import {
  addComment, castVotes, CATEGORIES, COMMENT_MAX, commentsOf, deleteComment, categoryResults, completeMultipart, consumeUploadToken, coverUrl, createProject, createUploadToken, editBlock, gallery, getJirkaPrize, getPhase, hasPlayable, joinTeam,
  leaveProject, LIMITS, mediaUrl, membersOf, myCategoryVotes, myRatings, myVotes, PHASES, playUrl, projectById, projectsOf, projectOf, RATING_CATS, ratingBoard, rateGame, removeMedia, results,
  setJirkaPrize, setPhase, startMultipart, storeBuild, storeCover, storeMedia, THEMES, themeLabel, updateSubmission, uploadPart, type Category, type MediaKind, type Phase, type Project, type UploadKind,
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
      return new Response(`<!DOCTYPE html><html lang="cs"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>Chyba · GameJam 2026</title><link rel="stylesheet" href="/assets/app.css"></head><body><main><section class="narrow"><h1>Něco se pokazilo</h1><p class="lead">Na naší straně nastala chyba. Zkus to za chvíli znovu, případně napiš Davidovi.</p><p><a class="btn" href="/">Zpět na úvod</a></p></section></main></body></html>`, { status: 500, headers: { 'content-type': 'text/html; charset=utf-8' } });
    }
  },
};

async function route(req: Request, env: Env, url: URL): Promise<Response> {
  const path = url.pathname.replace(/\/+$/, '') || '/';
  if (path === '/mcp') return handleMcp(req, env);
  const up = /^\/upload\/(build|cover|video|apk|deck|desktop)\/([\w-]+)(?:\/(start|complete|part\/(\d+)))?$/.exec(path);
  if (up) return upload(req, env, url, up[1] as UploadKind, up[2], up[3], up[4] ? Number(up[4]) : 0);
  if (path === '/health') return json({ ok: true });
  if (req.method === 'POST' && !sameOrigin(req, env)) return new Response('Cizí původ formuláře.', { status: 403 });

  const c: Ctx = { req, env, url, user: await currentUser(req, env), phase: await getPhase(env) };
  const post = req.method === 'POST';
  switch (path) {
    case '/': return home(c);
    case '/pravidla': return docPage(c, 'rules', 'Pravidla');
    case '/odevzdani': return docPage(c, 'submit', 'Jak odevzdat');
    case '/engine': return enginePage(c);
    case '/ai-tokeny': return aiTokensPage(c);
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
    case '/projekt/nahrat': return post ? doStartUpload(c) : redirect('/projekt');
    case '/profil': { const t = takeSecret(c); return t ? clearSecret(await profilePage(c, t)) : profilePage(c); }
    case '/profil/token': return post ? newToken(c) : redirect('/profil');
    case '/profil/token/smazat': return post ? deleteToken(c) : redirect('/profil');
    case '/hry': return galleryPage(c);
    case '/hlasovani': return post ? doVote(c) : votePage(c);
    case '/vysledky': return resultsPage(c);
    case '/admin': { if (!c.user.is_admin) return notFound(c); const t = takeSecret(c); return t ? clearSecret(await adminPage(c, t)) : adminPage(c); }
    case '/admin/faze': return c.user.is_admin && post ? doPhase(c) : notFound(c);
    case '/admin/heslo': return c.user.is_admin && post ? resetPassword(c) : notFound(c);
    case '/admin/cena-jirky': return c.user.is_admin && post ? doJirka(c) : notFound(c);
  }
  const media = /^\/projekt\/(video|apk|deck|desktop)(\/smazat)?$/.exec(path);
  if (media) return !post ? redirect('/projekt') : media[2] ? doRemoveMedia(c, media[1] as MediaKind) : doMedia(c, media[1] as MediaKind);
  const game = /^\/hry\/([a-z0-9]{10})$/.exec(path);
  if (game) return gamePage(c, game[1]);
  const rate = /^\/hry\/([a-z0-9]{10})\/hodnotit$/.exec(path);
  if (rate) return post ? doRate(c, rate[1]) : redirect(`/hry/${rate[1]}`);
  const com = /^\/hry\/([a-z0-9]{10})\/komentar(?:\/([a-z0-9]{12})\/smazat)?$/.exec(path);
  if (com) return !post ? redirect(`/hry/${com[1]}#komentare`) : com[2] ? doDeleteComment(c, com[1], com[2]) : doComment(c, com[1]);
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

const safeNext = (n: string | null, phase: Phase = 'jam') => (n && n.startsWith('/') && !n.startsWith('//') ? n : phase === 'hlasovani' ? '/hlasovani' : phase === 'vysledky' ? '/vysledky' : phase === 'uzavreno' ? '/hry' : '/projekt');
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
  const next = safeNext(String(f.get('next') || ''), c.phase);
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
  { href: '/odevzdani', label: 'Jak odevzdat' },
  { href: '/engine', label: 'Engine' },
  { href: '/ai-tokeny', label: 'AI tokeny' },
  { href: '/hry', label: 'Hry', auth: true },
  { href: '/hlasovani', label: 'Hlasování', auth: true, when: (c) => c.phase === 'hlasovani' },
  { href: '/vysledky', label: 'Výsledky', auth: true, when: (c) => c.phase === 'vysledky' },
  { href: '/projekt', label: 'Moje projekty', auth: true },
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
<link rel="stylesheet" href="/assets/app.css?v=12"></head>
<body><a class="skip" href="#main">Přeskočit na obsah</a>
<header class="top"><div class="bar">
<a class="brand" href="/" aria-label="GameJam 2026, úvod"><img src="/assets/noxgames-logo.png" alt="NOXGAMES" width="120" height="24"><span>GameJam 2026</span></a>
<button class="menu" type="button" aria-expanded="false" aria-controls="nav"><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M3 12h18M3 18h18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><span class="sr">Menu</span></button>
<nav id="nav" aria-label="Hlavní"><ul>${items}</ul>${account}</nav>
</div></header>
<main id="main" class="${opts.wide ? 'wide' : ''}">${flash}${body}</main>
<footer class="foot"><div><span>NOXGAMES GameJam 2026 · 9. až 17. 12., vyhodnocení 18. 12.</span><span>Pomoc: David a Čoud</span></div></footer>
<script src="/assets/app.js?v=10" defer></script></body></html>`;
  return new Response(html, { status: opts.status || 200, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
}

function notFound(c: Ctx): Response {
  return page(c, 'Nenalezeno', `<section class="narrow"><h1>Tahle stránka tu není</h1><p class="lead">Zkus <a href="/">úvod</a> nebo <a href="/projekt">svůj projekt</a>.</p></section>`, { status: 404 });
}

const SECRET_FLASH = 'gj_secret';
const secretRedirect = (to: string, value: string) => redirect(to, [`${SECRET_FLASH}=${encodeURIComponent(value)}; Path=/; Max-Age=120; Secure; SameSite=Strict; HttpOnly`]);
function takeSecret(c: Ctx): string | null {
  const v = readCookie(c.req, SECRET_FLASH);
  return v ? decodeURIComponent(v) : null;
}
const clearSecret = (res: Response) => { res.headers.append('set-cookie', `${SECRET_FLASH}=; Path=/; Max-Age=0; Secure; SameSite=Strict; HttpOnly`); return res; };

const flashOf = (c: Ctx) => {
  const ok = c.url.searchParams.get('ok');
  const err = c.url.searchParams.get('err');
  return err ? { flash: err, flashKind: 'err' as const } : ok ? { flash: ok, flashKind: 'ok' as const } : {};
};
const back = (path: string, msg: string, kind: 'ok' | 'err' = 'ok') => redirect(`${path}${path.includes('?') ? '&' : '?'}${kind}=${encodeURIComponent(msg)}`);

/* ---------- public pages ---------- */

const plural = (n: number, one: string, few: string, many: string) => `${n} ${n === 1 ? one : n >= 2 && n <= 4 ? few : many}`;

function countdown(env: Env, phase: Phase): { label: string; target: string } | null {
  const now = Date.now();
  if (phase !== 'registrace' && phase !== 'jam') return null;
  if (now < Date.parse(env.JAM_START)) return { label: 'Do startu jamu zbývá', target: env.JAM_START };
  if (now < Date.parse(env.JAM_DEADLINE)) return { label: 'Do uzávěrky zbývá', target: env.JAM_DEADLINE };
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
  const login = (next: string) => `/prihlaseni?next=${encodeURIComponent(next)}`;
  const ctaByPhase: Record<Phase, string> = {
    registrace: c.user ? `<a class="btn" href="/projekt">Moje projekty</a><a class="btn ghost" href="/engine">Jak začít s NoxEngine</a>` : `<a class="btn" href="/registrace">Založit účet</a><a class="btn ghost" href="/prihlaseni">Přihlásit se</a>`,
    jam: c.user ? `<a class="btn" href="/projekt">Moje projekty</a><a class="btn ghost" href="/hry">Co dělají ostatní</a>` : `<a class="btn" href="/registrace">Založit účet</a><a class="btn ghost" href="/prihlaseni">Přihlásit se</a>`,
    uzavreno: `<a class="btn" href="${c.user ? '/hry' : login('/hry')}">Projít hry</a>`,
    hlasovani: `<a class="btn big" href="${c.user ? '/hlasovani' : login('/hlasovani')}">Hlasovat</a><a class="btn ghost" href="${c.user ? '/hry' : login('/hry')}">Projít hry</a>`,
    vysledky: `<a class="btn big" href="${c.user ? '/vysledky' : login('/vysledky')}">Výsledky</a><a class="btn ghost" href="${c.user ? '/hry' : login('/hry')}">Projít hry</a>`,
  };
  const cta = ctaByPhase[c.phase];
  const schedule: [string, string, string, string, string][] = [
    ['po 7. 12.', '13:00', 'Ceremonie konce roku', 'představení jamu, témat a webu', '2026-12-07T12:00:00Z'],
    ['út 8. 12.', '10:00', 'Den přednášek', 'State of AI, SharedBackend a NoxEngine, účty a týmy', '2026-12-08T09:00:00Z'],
    ['st 9. 12.', '10:00', 'Start jamu', 'od teď se vyvíjí', c.env.JAM_START],
    ['pá 18. 12.', '9:00', 'Uzávěrka', 'platí poslední nahraná verze', c.env.JAM_DEADLINE],
    ['pá 18. 12.', 'večírek', 'Ukázky a hlasování', 'vyhlášení vítězů', '2026-12-18T15:00:00Z'],
  ];
  const nowIdx = c.phase === 'hlasovani' || c.phase === 'vysledky' ? 4 : schedule.reduce((idx, row, i) => (Date.now() >= Date.parse(row[4]) ? i : idx), -1);
  const late = c.phase === 'uzavreno' || c.phase === 'hlasovani' || c.phase === 'vysledky';
  const howTo = late
    ? `<section class="block"><h2>Jak hlasovat</h2><ol class="steps"><li><b>Projdi hry</b> v <a href="/hry">galerii</a>, každá se dá zahrát v prohlížeči, stáhnout jako APK nebo pustit jako video.</li><li><b>Rozdej body</b> v <a href="/hlasovani">hlasování</a>: 3, 2 a 1 bod třem různým hrám, vlastní hra nejde.</li><li><b>Vyber vítěze kategorií:</b> Best Concept, Best Gameplay a Best Execution.</li><li><b>Ohodnoť hry 1 až 10</b> v deseti kategoriích na stránce každé hry. Vznikne z toho žebříček všech her, bez odměn.</li><li><b>Hlas můžeš změnit</b>, dokud hlasování běží. Výsledky vyhlásíme na večírku.</li></ol></section>`
    : `<section class="block">
  <h2>Jak na to</h2>
  <ol class="steps">
    <li><b>Založ si účet</b> s kódem jamu, který zazní na ceremonii.</li>
    <li><b>Založ projekt</b> nebo se přidej do týmu kódem od kolegy.</li>
    <li><b>Rozjeď NoxEngine</b> podle <a href="/engine/quickstart">rychlého startu</a> a připoj ho do Claude Code přes MCP.</li>
    <li><b>Připoj i MCP jamu</b> z <a href="/profil">profilu</a>. Agent pak umí číst pravidla, dokumentaci a odevzdávat.</li>
    <li><b>Odevzdej do pá 18. 12. 9:00:</b> web build, desktop build, APK nebo odkaz na hostovanou verzi (soubory do 1 GB), jednostránku, obrázek do galerie, ideálně video a prezentaci. Postup je v <a href="/odevzdani">Jak odevzdat</a>.</li>
  </ol>
</section>`;
  const body = `
<section class="hero">
  <h1>GameJam <span>2026</span></h1>
  <p class="lead">${late ? (c.phase === 'vysledky' ? 'Hlasování skončilo. Podívej se, kdo vyhrál, a zahraj si všechny hry z jamu.' : c.phase === 'hlasovani' ? 'Hry jsou hotové. <strong>Rozdej 3, 2 a 1 bod</strong> třem hrám, které tě bavily nejvíc.' : 'Odevzdávání skončilo. Hry si můžeš projít a zahrát v galerii, hlasuje se na večírku 18. 12.') : '9. až 17. prosince. Sám nebo v týmu až tří lidí. Pracuj s čímkoliv, jen <strong>výsledná hra musí běžet v NoxEngine</strong>.'}</p>
  <div class="status">
    <span class="phase phase-${c.phase}">${phase.label}</span>
    ${cd ? `<span class="count" data-target="${cd.target}">${cd.label} <b>${fmtLeft(Date.parse(cd.target) - Date.now())}</b></span>` : `<span class="count">${phase.hint}</span>`}
  </div>
  <div class="cta">${cta}</div>
</section>

<section class="block">
  <h2>Harmonogram</h2>
  <ol class="timeline">${schedule.map(([d, t, h, s], i) => `<li class="${i < nowIdx ? 'done' : i === nowIdx ? 'now' : ''}"${i === nowIdx ? ' aria-current="step"' : ''}><time>${d}<small>${t}</small></time><div><b>${h}</b><span>${s}</span>${i === nowIdx ? '<em class="now-tag">teď</em>' : ''}</div></li>`).join('')}</ol>
</section>

${late ? howTo : `<section class="block split">
  <div>
    <h2>Témata</h2>
    <p class="muted">Téma je volné. Napojení na produktovou strategii 2027 je jedno z kritérií hlasování, strategii poprvé ukážeme na ceremonii.</p>
  </div>
  <dl class="themes">${THEMES.map((t) => `<div><dt>${t.label}</dt><dd>${t.hint}</dd></div>`).join('')}</dl>
</section>

<section class="block prize">
  <h2>O co se hraje</h2>
  <p class="prize-line">První tři místa: <strong>10, 5 a 3 tis. Kč</strong>.</p>
  <p class="muted">Tým si cenu dělí rovným dílem. Tři kategorie: Best Concept, Best Gameplay a Best Execution. Cena Jirky (CEO) pro hru, která se mu nejvíc líbí: lahev slivovice. Nejlepší hry dostanou v lednu slot v CPI pipeline včetně kreativ. Hlasuje celá firma na večírku 18. 12.: každý rozdá 3, 2 a 1 bod třem různým hrám, pro vlastní hlasovat nejde.</p>
</section>

${howTo}`}`;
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
  <p>Nejdřív si řekni Davidovi nebo Čoudovi o přístup do repa na GitHubu, jinak <code>git clone</code> skončí chybou. První build trvá asi 3 minuty.</p>
  <pre><code>git clone https://github.com/NoxgamesStudio/NoxEngine.git
cd NoxEngine && ./run.sh nox
target/nox/nox new moje_hra
target/nox/nox run moje_hra --editor
claude mcp add --transport http noxengine http://127.0.0.1:27500/mcp</code></pre>
  <p class="muted">Nová hra z <code>nox new</code> poslouchá na portu 27500, Warcamp na 27530 (pole <code>mcp_port</code> v <code>game.json</code>).</p>
  <p class="muted">Živý web enginu s buildy, dokumentací a videi: <a href="https://noxengine.studio-0b0.workers.dev" rel="noopener" target="_blank">noxengine.studio-0b0.workers.dev</a>.</p>
</section>`;
  return page(c, 'Engine', body);
}

// One-shot reporter bundled from NoxHub (scripts/content.mjs); numbers land on hub.noxgames.com/ai.
function aiTokensPage(c: Ctx): Response {
  const file = `${c.env.PUBLIC_URL}/assets/nox-ai-usage.mjs`;
  const prompt = `Pomoz mi poslat do NoxHubu, kolik AI tokenů jsem spotřeboval během GameJamu. Stáhni ${file} do dočasné složky a přečti si ho, ať víš, co dělá. Spusť ho nejdřív s --dry-run a ukaž mi souhrn i tabulku po dnech od 9. 12.; když některé dny chybí, zeptej se mě, jestli jsem tehdy nepracoval na jiném počítači nebo ve WSL. Pak ho spusť bez parametrů na pozadí nebo s dlouhým timeoutem (čeká až 10 minut na potvrzení), hned mi pošli odkaz a kód, které vypíše, a řekni mi, že ho musím otevřít v prohlížeči, kde jsem přihlášený do NoxHubu, a kliknout na Připojit. Bez toho se nic neodešle. Počkej, až napíše Hotovo, a řekni mi výsledek. Pak stažený soubor smaž.`;
  const body = `
<section class="narrow">
  <h1>Kolik AI tokenů padlo na jam</h1>
  <p class="lead">Chceme vědět, kolik Claude Code a Codexu GameJam stál, po lidech a projektech. Stačí jednou spustit krátký skript, potvrdit to ve svém NoxHub účtu a je hotovo.</p>
  <h2>Nech to udělat svou AI</h2>
  <p>Vlož tohle do Claude Code nebo Codexu:</p>
  <pre><code>${esc(prompt)}</code></pre>
  <h2>Nebo sám v terminálu</h2>
  <p>macOS a Linux (bash, zsh i fish):</p>
  <pre><code>curl -fsSL ${esc(file)} -o nox-ai-usage.mjs &amp;&amp; node nox-ai-usage.mjs</code></pre>
  <p>Windows (PowerShell):</p>
  <pre><code>curl.exe -fsSL ${esc(file)} -o nox-ai-usage.mjs; node nox-ai-usage.mjs</code></pre>
  <h2>Dokonči to v prohlížeči</h2>
  <p><strong>Samotné spuštění nestačí.</strong> Skript vypíše odkaz a kód. Otevři odkaz v prohlížeči, kde jsi přihlášený do NoxHubu, zkontroluj kód a do 10 minut klikni na <strong>Připojit</strong>. Teprve pak se čísla odešlou. Hotovo je, až skript v terminálu napíše <strong>Hotovo</strong>.</p>
  <h2>Co se odesílá</h2>
  <ul>
    <li>Jen počty tokenů po hodinách, model, název složky projektu a git větev. Žádné prompty, kód ani celé cesty.</li>
    <li>Čte lokální logy v <code>~/.claude</code>, <code>~/.claude-*</code> a všechny složky Codexu (<code>~/.codex</code>, účty z Orcy). Napřed se podívej s <code>--dry-run</code>, nic se tím neodešle.</li>
    <li>Klientskou nebo soukromou složku vynecháš přes <code>--exclude ~/cesta/ke/slozce</code>. </li>
    <li>Posílá celou historii, která na počítači je, a vypíše tabulku po dnech od 9. 12. Když jsi pracoval na víc počítačích nebo ve WSL, spusť ho všude, čísla se sečtou.</li>
    <li>Opakované spuštění nic nezdvojí, hub řádky přepíše stejnými čísly.</li>
  </ul>
  <p class="muted">Potřebuješ Node 22.15 nebo novější (starší nepřečte dokončená sezení Codexu) a účet v NoxHubu. Claude Code maže historii po 30 dnech, takže první dny jamu začnou mizet kolem 8. ledna. Kdo má aplikaci Nox AI Usage, ten už tokeny posílá a nemusí dělat nic.</p>
</section>`;
  return page(c, 'AI tokeny', body);
}

function docPage(c: Ctx, key: string, title: string): Response {
  let md = CONTENT[key] || '';
  if (key === 'rules') md = md.split('\n').filter((l) => !/^>\s*\*\*(Stav|Pro AI agenty)/.test(l)).join('\n');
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
  <p class="muted">Ještě nemáš účet? <a href="/registrace">Založ si ho</a>. Zapomenuté heslo ti obnoví David (v adminu vygeneruje nové).</p>
</section>`;
  return page(c, 'Přihlásit se', body, { status });
}

/* ---------- project ---------- */

const themeOptions = (sel: string) => THEMES.map((t) => `<option value="${t.id}"${t.id === sel ? ' selected' : ''}>${t.label}</option>`).join('');
const mb = (b: number) => `${(b / 1024 / 1024).toFixed(1).replace('.', ',')} MB`;

async function projectPage(c: Ctx): Promise<Response> {
  const user = c.user!;
  const projects = await projectsOf(c.env, user.id);
  const selected = c.url.searchParams.get('project');
  const p = selected ? projects.find(game => game.id === selected) : projects[0];
  const switcher = `<nav class="project-list" aria-label="Moje hry">
    ${projects.map(game => `<a class="btn${p?.id === game.id ? '' : ' ghost'}" href="/projekt?project=${game.id}"${p?.id === game.id ? ' aria-current="page"' : ''}>${esc(game.title)}</a>`).join('')}
    ${projects.length && !await editBlock(c.env, user, 'text') ? '<a class="btn ghost" href="/projekt?project=new">+ Přidat hru</a>' : ''}
  </nav>`;
  const fl = flashOf(c);
  if (!p) {
    const block = await editBlock(c.env, user, 'text');
    const body = `
<section class="narrow">
  <h1>Moje projekty</h1>
  ${switcher}
  <p class="lead">Každá hra má vlastní tým, kód a odevzdání. Můžeš založit další hru nebo se přidat k týmu.</p>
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
    return page(c, 'Moje projekty', body, fl);
  }
  const members = await membersOf(c.env, p.id);
  const textBlock = await editBlock(c.env, user, 'text');
  const uploadBlock = await editBlock(c.env, user, 'upload');
  const dis = textBlock ? ' disabled' : '';
  const checklist = [
    ['Název a téma', true],
    ['Jednostránka', !!p.onepager],
    ['Hratelná verze (web, desktop, APK nebo odkaz)', hasPlayable(p)],
    ['Video', !!(p.video_key || p.video_url)],
    ['Prezentace (volitelné)', !!(p.deck_key || p.deck_url)],
    ['Obrázek do galerie', !!p.cover_key],
  ] as const;
  const body = `
<section class="project">
  ${switcher}
  <div class="project-head">
    <div>
      <h1>${esc(p.title)}</h1>
      <p class="muted">${esc(themeLabel(p.theme))} · ${members.map((m) => esc(m.name)).join(', ')}${members.length < LIMITS.teamSize ? ` · kód týmu <code class="copy" data-copy="${p.team_code}" title="Kliknutím zkopíruješ">${p.team_code}</code>` : ''}</p>
    </div>
    <ul class="checks" aria-label="Stav odevzdání">${checklist.map(([l, ok]) => `<li class="${ok ? 'ok' : ''}"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">${ok ? '<path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' : '<circle cx="8" cy="8" r="5.5" fill="none" stroke="currentColor" stroke-width="1.5"/>'}</svg>${l}<span class="sr">${ok ? ' hotovo' : ' chybí'}</span></li>`).join('')}</ul>
  </div>
  ${textBlock ? `<p class="flash err">${esc(textBlock)}</p>` : user.is_admin && (c.phase === 'uzavreno' || c.phase === 'hlasovani' || c.phase === 'vysledky') ? '<p class="flash ok">Odevzdání je pro ostatní uzavřené, ty jako admin můžeš dál upravovat.</p>' : ''}

  <div class="project-grid">
    <form method="post" action="/projekt/upravit?project=${p.id}" class="form panel">
      <h2>Odevzdání</h2>
      <p class="muted">Formáty, vlastní web s prezentací, co dělat, když se hra seká: <a href="/odevzdani">Jak odevzdat</a>.</p>
      <label>Název hry<input name="title" required maxlength="${LIMITS.title}" value="${esc(p.title)}"${dis}></label>
      <label>Téma<select name="theme"${dis}>${themeOptions(p.theme)}</select></label>
      <label>Jednostránka <span class="hint">Markdown: co to je, pro koho, jak se hraje, proč v 2027, na co ze strategie navazuje, co je nové</span>
        <textarea name="onepager" rows="14" maxlength="${LIMITS.onepager}" placeholder="## Co to je&#10;Jedna věta o hře.&#10;&#10;## Pro koho&#10;&#10;## Jak se hraje&#10;&#10;## Proč v roce 2027&#10;Na co navazuje ze strategie (Hex, strategie, reskin, CPI).&#10;&#10;## Co je nové&#10;Co vzniklo na jamu, z čeho jste vycházeli."${dis}>${esc(p.onepager)}</textarea></label>
      <h3 class="sub">Odkazy místo nahrání <span class="hint">volitelné, když je soubor jinde nebo hra běží hostovaná</span></h3>
      <label>Odkaz na hratelnou verzi <span class="hint">hostovaný web build, streamovaná session, itch.io, Drive se zipem</span><input name="build_url" type="url" value="${esc(p.build_url)}" placeholder="https://"${dis}></label>
      <label>Odkaz na APK <span class="hint">když APK nenahráváš vpravo</span><input name="apk_url" type="url" value="${esc(p.apk_url)}" placeholder="https://"${dis}></label>
      <label>Odkaz na video <span class="hint">třeba YouTube nebo Drive</span><input name="video_url" type="url" value="${esc(p.video_url)}" placeholder="https://"${dis}></label>
      <label>Odkaz na prezentaci <span class="hint">Google Slides, Figma, Drive</span><input name="deck_url" type="url" value="${esc(p.deck_url)}" placeholder="https://"${dis}></label>
      <button class="btn" type="submit"${dis}>Uložit</button>
    </form>

    <div class="stack">
      ${filePanel(c, p, 'build', uploadBlock)}
      ${filePanel(c, p, 'desktop', uploadBlock)}
      ${filePanel(c, p, 'apk', uploadBlock)}
      ${filePanel(c, p, 'video', uploadBlock)}
      ${filePanel(c, p, 'deck', uploadBlock)}
      <form method="post" action="/projekt/obrazek?project=${p.id}" enctype="multipart/form-data" class="form panel upload">
        <h2>Obrázek do galerie</h2>
        ${p.cover_key ? `<img class="cover-preview" src="${coverUrl(c.env, p)}" alt="Náhled hry ${esc(p.title)}">` : '<p class="muted">Screenshot nebo key art do galerie a výsledků.</p>'}
        ${uploadBlock ? '' : `<label>Obrázek <span class="hint">na šířku 16:9, ideálně 1920 × 1080 (aspoň 1280 × 720), hlavní motiv uprostřed, jiný poměr se ořízne. PNG, JPG, WebP nebo GIF do ${LIMITS.coverMB} MB</span><input type="file" name="file" accept="image/png,image/jpeg,image/webp,image/gif" required></label>
        <button class="btn ghost" type="submit">Nahrát obrázek</button><progress class="up-progress" max="100" value="0" hidden></progress><p class="up-status hint" aria-live="polite"></p>`}
      </form>
      <div class="panel">
        <h2>Odevzdání přes agenta</h2>
        <p class="muted">Při více hrách použij v MCP <code>project_id</code> pro tuto hru <code>${p.id}</code>. S MCP jamu z <a href="/profil">profilu</a> zvládne Claude Code vyplnit jednostránku i nahrát build sám: nástroje <code>update_submission</code>, <code>get_build_upload_url</code>, <code>get_desktop_upload_url</code>, <code>get_apk_upload_url</code>, <code>get_video_upload_url</code> a <code>get_deck_upload_url</code>. Soubory nad ${LIMITS.directMB} MB nahraje po částech podle návodu, který nástroj vrátí.</p>
      </div>
      <form method="post" action="/projekt/odejit?project=${p.id}" class="leave" data-confirm="Opravdu odejít z projektu? Pokud jsi poslední člen, projekt i build se smažou.">
        <button class="link danger" type="submit"${dis}>Odejít z projektu</button>
      </form>
    </div>
  </div>
</section>`;
  return page(c, 'Moje projekty', body, { ...fl, wide: true });
}

const GB = `${LIMITS.uploadMB / 1024} GB`;
type PanelKind = 'build' | MediaKind;
const PANELS: Record<PanelKind, { title: string; empty: string; label: string; accept: string; button: string; done: string; ratio?: string }> = {
  build: { title: 'Web build', empty: 'Zatím nic. ZIP obsahu složky <code>moje_hra/.nox/web</code> z <code>nox build web</code>. Hraje se přímo v prohlížeči na webu jamu.', label: 'ZIP s web buildem', accept: '.zip,application/zip', button: 'Nahrát build', done: 'Build nahrán' },
  desktop: { title: 'Desktop build', empty: 'Build pro Windows nebo Mac zabalený do ZIPu ke stažení. Hodí se, když web build nejde nebo je hra velká.', label: 'ZIP s desktop buildem', accept: '.zip,application/zip', button: 'Nahrát desktop build', done: 'Desktop build nahrán' },
  apk: { title: 'APK pro Android', empty: 'Hratelná verze pro telefon. Hodí se, když hra potřebuje dotyk nebo výkon, nebo když web build nejde.', label: 'Soubor APK', accept: '.apk,application/vnd.android.package-archive', button: 'Nahrát APK', done: 'APK nahráno' },
  video: { title: 'Video', empty: 'Gameplay nebo pitch video, třeba z Remotion. Přehraje se na stránce hry.', label: 'Video MP4, WebM nebo MOV', accept: 'video/mp4,video/webm,video/quicktime,.mp4,.webm,.mov,.m4v', button: 'Nahrát video', done: 'Video nahráno', ratio: 'na výšku 9:16 (1080 × 1920) pro mobilní hry, na šířku 16:9 (1920 × 1080) pro PC a web, stačí 720p, ' },
  deck: { title: 'Prezentace', empty: 'Slidy k představení hry: PDF se otevře v prohlížeči, PPTX nebo Keynote se stáhne.', label: 'PDF, PPTX nebo Keynote', accept: '.pdf,.pptx,.key,.zip,application/pdf', button: 'Nahrát prezentaci', done: 'Prezentace nahrána', ratio: 'slidy 16:9, ' },
};

function filePanel(c: Ctx, p: Project, kind: PanelKind, uploadBlock: string | null): string {
  const m = PANELS[kind];
  let current: string;
  if (kind === 'build') {
    current = p.build_version ? `<p>Nahráno ${esc(pragueTime(p.build_at))}, ${p.build_files} souborů, ${mb(p.build_bytes)}. <a href="${playUrl(c.env, p)}" target="_blank" rel="noopener">Zahrát</a></p>` : `<p class="muted">${m.empty}</p>`;
  } else {
    const key = p[`${kind}_key`];
    const url = mediaUrl(c.env, key);
    current = key
      ? (kind === 'video' ? `<video class="cover-preview" src="${url}" controls preload="metadata" playsinline></video>` : '') +
        `<p>Nahráno, ${mb(p[`${kind}_bytes`])}. <a href="${url}"${kind === 'video' || kind === 'deck' ? ' target="_blank" rel="noopener"' : ''}>${kind === 'video' || (kind === 'deck' && key.endsWith('.pdf')) ? 'Otevřít' : 'Stáhnout'}</a>${uploadBlock ? '' : ` · <button class="link danger" type="submit" form="rm-${kind}">Smazat</button>`}</p>`
      : `<p class="muted">${m.empty}</p>`;
  }
  const action = kind === 'build' ? 'build' : kind;
  const rm = kind !== 'build' && p[`${kind}_key`] && !uploadBlock ? `<form id="rm-${kind}" method="post" action="/projekt/${kind}/smazat?project=${p.id}" hidden></form>` : '';
  return `<form method="post" action="/projekt/${action}?project=${p.id}" enctype="multipart/form-data" class="form panel upload" data-kind="${kind}" data-project="${p.id}" data-done="${m.done}">
        <h2>${m.title}</h2>
        ${current}
        ${uploadBlock ? (kind === 'build' ? `<p class="hint">${esc(uploadBlock)}</p>` : '') : `<label>${m.label} <span class="hint">${m.ratio || ''}do ${GB}, nové nahrání nahradí staré</span><input type="file" name="file" accept="${m.accept}" required></label>
        <button class="btn${kind === 'build' ? '' : ' ghost'}" type="submit">${m.button}</button><progress class="up-progress" max="100" value="0" hidden></progress><p class="up-status hint" aria-live="polite"></p>`}
      </form>${rm}`;
}

const projectId = (c: Ctx) => c.url.searchParams.get('project') || undefined;
const projectUrl = (id?: string) => id ? `/projekt?project=${encodeURIComponent(id)}` : '/projekt';
const KIND_WORD: Record<MediaKind, string> = { video: 'Video', apk: 'APK', deck: 'Prezentace', desktop: 'Desktop build' };

async function doMedia(c: Ctx, kind: MediaKind): Promise<Response> {
  const p = await projectOf(c.env, c.user!.id, projectId(c));
  if (!p) return back(projectUrl(projectId(c)), 'Vyber svou hru v Moje projekty.', 'err');
  const block = await editBlock(c.env, c.user!, 'upload');
  if (block) return back(projectUrl(projectId(c)), block, 'err');
  const file = (await c.req.formData()).get('file');
  if (!file || typeof file === 'string') return back(projectUrl(projectId(c)), 'Vyber soubor.', 'err');
  const f = file as File;
  const r = await storeMedia(c.env, p.id, kind, f, f.size, f.name);
  return typeof r === 'string' ? back(projectUrl(projectId(c)), r, 'err') : back(projectUrl(projectId(c)), `${PANELS[kind].done}, ${mb(r.bytes)}.`);
}

async function doRemoveMedia(c: Ctx, kind: MediaKind): Promise<Response> {
  const p = await projectOf(c.env, c.user!.id, projectId(c));
  if (!p) return back(projectUrl(projectId(c)), 'Vyber svou hru v Moje projekty.', 'err');
  const block = await editBlock(c.env, c.user!, 'upload');
  if (block) return back(projectUrl(projectId(c)), block, 'err');
  await removeMedia(c.env, p.id, kind);
  return back(projectUrl(projectId(c)), `${KIND_WORD[kind]}: smazáno.`);
}

/** Browser chunked upload: one-off token for this project and kind plus an open multipart upload. */
async function doStartUpload(c: Ctx): Promise<Response> {
  const f = await c.req.formData();
  const kind = String(f.get('kind') || '') as UploadKind;
  if (!['build', 'video', 'apk', 'deck', 'desktop'].includes(kind)) return json({ error: 'Neznámý druh souboru.' }, 400);
  const t = await createUploadToken(c.env, c.user!, kind, projectId(c));
  if (typeof t === 'string') return json({ error: t }, 400);
  const token = t.url.split('/').pop()!;
  const r = await startMultipart(c.env, token, kind, String(f.get('name') || ''), Number(f.get('size') || 0));
  if (typeof r === 'string') return json({ error: r }, 400);
  return json({ path: new URL(t.url).pathname, ...r });
}

async function doCreate(c: Ctx): Promise<Response> {
  const f = await c.req.formData();
  const r = await createProject(c.env, c.user!, String(f.get('title') || ''), String(f.get('theme') || 'volne'));
  return typeof r === 'string' ? back(projectUrl(projectId(c)), r, 'err') : back(projectUrl(r.id), `Projekt založen. Kód týmu ${r.team_code} pošli kolegům, pokud jdete v týmu.`);
}

async function doJoin(c: Ctx): Promise<Response> {
  const f = await c.req.formData();
  const r = await joinTeam(c.env, c.user!, String(f.get('code') || ''));
  return typeof r === 'string' ? back(projectUrl(projectId(c)), r, 'err') : back(projectUrl(r.id), `Jsi v týmu projektu ${r.title}.`);
}

async function doUpdate(c: Ctx): Promise<Response> {
  const f = await c.req.formData();
  const r = await updateSubmission(c.env, c.user!, {
    title: f.get('title') ?? undefined, theme: f.get('theme') ?? undefined, onepager: f.get('onepager') ?? undefined,
    apk_url: f.get('apk_url') ?? undefined, video_url: f.get('video_url') ?? undefined,
    build_url: f.get('build_url') ?? undefined, deck_url: f.get('deck_url') ?? undefined,
  }, projectId(c));
  return typeof r === 'string' ? back(projectUrl(projectId(c)), r, 'err') : back(projectUrl(projectId(c)), 'Uloženo.');
}

async function doLeave(c: Ctx): Promise<Response> {
  const err = await leaveProject(c.env, c.user!, projectId(c));
  return err ? back(projectUrl(projectId(c)), err, 'err') : back('/projekt', 'Odešel jsi z projektu.');
}

async function doBuild(c: Ctx): Promise<Response> {
  const p = await projectOf(c.env, c.user!.id, projectId(c));
  if (!p) return back(projectUrl(projectId(c)), 'Vyber svou hru v Moje projekty.', 'err');
  const block = await editBlock(c.env, c.user!, 'upload');
  if (block) return back(projectUrl(projectId(c)), block, 'err');
  const file = (await c.req.formData()).get('file');
  if (!file || typeof file === 'string') return back(projectUrl(projectId(c)), 'Vyber ZIP s buildem.', 'err');
  const r = await storeBuild(c.env, p.id, file as File, (file as File).size);
  return typeof r === 'string' ? back(projectUrl(projectId(c)), r, 'err') : back(projectUrl(projectId(c)), `Build nahrán: ${r.files} souborů, ${mb(r.bytes)}.`);
}

async function doCover(c: Ctx): Promise<Response> {
  const p = await projectOf(c.env, c.user!.id, projectId(c));
  if (!p) return back(projectUrl(projectId(c)), 'Vyber svou hru v Moje projekty.', 'err');
  const block = await editBlock(c.env, c.user!, 'upload');
  if (block) return back(projectUrl(projectId(c)), block, 'err');
  const file = (await c.req.formData()).get('file');
  if (!file || typeof file === 'string') return back(projectUrl(projectId(c)), 'Vyber obrázek.', 'err');
  const f = file as File;
  const err = await storeCover(c.env, p.id, new Uint8Array(await f.arrayBuffer()), f.type);
  return err ? back(projectUrl(projectId(c)), err, 'err') : back(projectUrl(projectId(c)), 'Obrázek nahrán.');
}

async function upload(req: Request, env: Env, url: URL, kind: UploadKind, token: string, action?: string, part = 0): Promise<Response> {
  const size = Number(req.headers.get('content-length') || 0);
  if (action === 'start' || action === 'complete') {
    if (req.method !== 'POST') return json({ error: 'Použij POST.' }, 405, { allow: 'POST' });
    if (action === 'start') {
      const r = await startMultipart(env, token, kind, url.searchParams.get('name') || '', Number(url.searchParams.get('size') || 0));
      if (typeof r === 'string') return json({ error: r }, 400);
      const base = `${env.PUBLIC_URL}/upload/${kind}/${token}`;
      return json({ ok: true, ...r, part_url: `${base}/part/{n}`, complete_url: `${base}/complete` });
    }
    const r = await completeMultipart(env, token, kind);
    if (typeof r === 'string') return json({ error: r }, 400);
    const p = await projectById(env, r.project_id);
    if (r.build) return json({ ok: true, ...r.build, play_url: p ? playUrl(env, p) : null, message: `${PANELS.build.done}: ${r.build.files} souborů, ${mb(r.build.bytes)}.` });
    return json({ ok: true, ...r.media, url: p ? mediaUrl(env, p[`${kind as MediaKind}_key`]) : null, message: `${PANELS[kind as MediaKind].done}, ${mb(r.media!.bytes)}.` });
  }
  if (req.method !== 'PUT' && req.method !== 'POST') return json({ error: 'Použij PUT s obsahem souboru v těle.' }, 405, { allow: 'PUT' });
  if (action) {
    if (!req.body || !size) return json({ error: 'Chybí obsah části nebo hlavička content-length.' }, 411);
    const r = await uploadPart(env, token, kind, part, req.body, size);
    return typeof r === 'string' ? json({ error: r }, 400) : json({ ok: true, ...r });
  }
  const t = await consumeUploadToken(env, token, kind);
  if (!t) return json({ error: 'Adresa pro nahrání neplatí, vypršela nebo už byla použitá. Vyžádej si novou.' }, 403);
  const block = await editBlock(env, t.user, 'upload');
  if (block) return json({ error: block }, 403);
  if (kind === 'cover') {
    const err = await storeCover(env, t.project_id, new Uint8Array(await req.arrayBuffer()), req.headers.get('content-type') || '');
    return err ? json({ error: err }, 400) : json({ ok: true });
  }
  if (!req.body || !size) return json({ error: 'Chybí obsah souboru nebo hlavička content-length. Nahraj přes curl -X PUT --data-binary @soubor "<url>".' }, 411);
  if (kind === 'build') {
    const r = await storeBuild(env, t.project_id, req.body, size);
    if (typeof r === 'string') return json({ error: r }, 400);
    const p = await projectById(env, t.project_id);
    return json({ ok: true, ...r, play_url: p ? playUrl(env, p) : null });
  }
  const r = await storeMedia(env, t.project_id, kind, req.body, size, url.searchParams.get('name') || '');
  if (typeof r === 'string') return json({ error: r }, 400);
  const p = await projectById(env, t.project_id);
  return json({ ok: true, ...r, url: p ? mediaUrl(env, p[`${kind}_key`]) : null });
}

/* ---------- profile / MCP tokens ---------- */

async function profilePage(c: Ctx, fresh: string | null = null): Promise<Response> {
  const tokens = await c.env.DB.prepare('SELECT token_hash, hint, created_at, last_used_at FROM mcp_tokens WHERE user_id = ? ORDER BY created_at DESC')
    .bind(c.user!.id).all<{ token_hash: string; hint: string; created_at: string; last_used_at: string | null }>();
  const fl = flashOf(c);
  const mcpUrl = `${c.env.PUBLIC_URL}/mcp`;
  const cmd = (t: string) => `claude mcp add --transport http gamejam ${mcpUrl} --header "Authorization: Bearer ${t}"`;
  const body = `
<section class="narrow">
  <h1>Profil a MCP</h1>
  <p class="lead">${esc(c.user!.name)} <span class="muted">(${esc(c.user!.username)})</span></p>
  <h2>MCP jamu pro Claude Code</h2>
  <p>S tímhle MCP agent čte pravidla, témata a dokumentaci NoxEngine, spravuje tvůj projekt a tým, vyplní jednostránku a nahraje build. Token je osobní, nesdílej ho.</p>
  ${fresh ? `<div class="token-box" role="status"><p><b>Nový token.</b> Zobrazí se jen teď, po obnovení stránky už ne. Zkopíruj si příkaz:</p><pre><code>${esc(cmd(fresh))}</code></pre><button class="btn small copy" type="button" data-copy="${esc(cmd(fresh))}">Zkopírovat příkaz</button></div>` : ''}
  <form method="post" action="/profil/token"><button class="btn" type="submit">${tokens.results.length ? 'Vygenerovat další token' : 'Vygenerovat token'}</button></form>
  ${tokens.results.length ? `<div class="table"><table><thead><tr><th>Token</th><th>Vytvořen</th><th>Naposledy použit</th><th><span class="sr">Akce</span></th></tr></thead><tbody>${tokens.results.map((t) => `<tr><td><code>${esc(t.hint)}…</code></td><td>${esc(pragueTime(t.created_at))}</td><td>${esc(pragueTime(t.last_used_at)) || 'zatím ne'}</td><td><form method="post" action="/profil/token/smazat" data-confirm="Zrušit tenhle token? Agent, který ho používá, ztratí přístup."><input type="hidden" name="id" value="${esc(t.token_hash)}"><button class="link danger" type="submit">Zrušit</button></form></td></tr>`).join('')}</tbody></table></div>` : ''}
  <h2>Co agent umí</h2>
  <dl class="tools">
    <div><dt><code>jam_info</code>, <code>jam_rules</code>, <code>jam_submit_guide</code>, <code>jam_themes</code></dt><dd>stav jamu, pravidla, návod k odevzdání, témata</dd></div>
    <div><dt><code>engine_docs</code></dt><dd>rychlý start, Engine Guide, Agent Guide, CPI Asset Guide</dd></div>
    <div><dt><code>my_project</code>, <code>create_project</code>, <code>join_team</code></dt><dd>projekt, tým, co ještě chybí</dd></div>
    <div><dt><code>update_submission</code></dt><dd>název, téma, jednostránka, odkazy na hostovanou hru, APK, video a prezentaci</dd></div>
    <div><dt><code>get_build_upload_url</code>, <code>get_desktop_upload_url</code>, <code>get_apk_upload_url</code>, <code>get_video_upload_url</code>, <code>get_deck_upload_url</code>, <code>get_cover_upload_url</code></dt><dd>adresa pro nahrání přes curl, soubory do 1 GB (nad ${LIMITS.directMB} MB po částech podle návodu)</dd></div>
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
  return secretRedirect('/profil', token);
}

async function deleteToken(c: Ctx): Promise<Response> {
  const id = String((await c.req.formData()).get('id') || '');
  await c.env.DB.prepare('DELETE FROM mcp_tokens WHERE token_hash = ? AND user_id = ?').bind(id, c.user!.id).run();
  return back('/profil', 'Token zrušen.');
}

/* ---------- gallery, voting, results ---------- */

async function galleryPage(c: Ctx): Promise<Response> {
  const items = await gallery(c.env);
  const mine = new Set((await projectsOf(c.env, c.user!.id)).map(p => p.id));
  const voting = c.phase === 'hlasovani';
  const body = `
<section>
  <div class="page-head"><h1>Hry</h1><p class="muted">${items.length ? plural(items.length, 'projekt', 'projekty', 'projektů') : ''}</p></div>
  ${voting ? '<p class="flash ok">Hlasování běží. <a href="/hlasovani">Dát body</a></p>' : ''}
  ${items.length ? `<ul class="gallery">${items.map((p) => `<li><a href="/hry/${p.id}">
    <div class="thumb">${p.cover_key ? `<img src="${coverUrl(c.env, p)}" alt="" loading="lazy">` : `<span>${esc(p.title.slice(0, 1).toUpperCase())}</span>`}</div>
    <b>${esc(p.title)}</b><span class="muted">${esc(themeLabel(p.theme))} · ${esc(p.members || '')}</span>
    ${p.build_version ? '<span class="tag">hratelné v prohlížeči</span>' : hasPlayable(p) ? '<span class="tag">ke stažení nebo odkaz</span>' : voting && p.votable ? '<span class="tag dim">bez hratelné verze</span>' : ''}${mine.has(p.id) ? '<span class="tag mine">tvůj projekt</span>' : ''}</a></li>`).join('')}</ul>`
    : `<p class="empty">Zatím tu žádný projekt není. ${c.phase === 'registrace' || c.phase === 'jam' ? '<a href="/projekt">Založ první.</a>' : ''}</p>`}
</section>`;
  return page(c, 'Hry', body, { wide: true });
}

async function gamePage(c: Ctx, id: string, error = ''): Promise<Response> {
  const p = await projectById(c.env, id);
  if (!p) return notFound(c);
  const members = await membersOf(c.env, p.id);
  const play = playUrl(c.env, p);
  const one = p.onepager ? renderMarkdown(p.onepager).html : '<p class="muted">Jednostránka zatím chybí.</p>';
  const link = (href: string, label: string, download = false) => `<a class="btn small ghost" href="${esc(href)}"${download ? '' : ' target="_blank" rel="noopener"'}>${label}</a>`;
  const actions = [
    play ? `<button class="btn small ghost" type="button" data-fullscreen="player">Celá obrazovka</button>${link(play, 'Nové okno')}` : '',
    p.build_url ? link(p.build_url, 'Hrát (hostovaná verze)') : '',
    p.desktop_key ? `${link(mediaUrl(c.env, p.desktop_key), 'Stáhnout desktop build', true)} <a href="/odevzdani#jak-pustit-desktop-build">Jak ho pustit</a>` : '',
    p.apk_key ? link(mediaUrl(c.env, p.apk_key), 'Stáhnout APK', true) : p.apk_url ? link(p.apk_url, 'APK') : '',
    !p.video_key && p.video_url ? link(p.video_url, 'Video') : '',
    p.deck_url ? link(p.deck_url, 'Prezentace') : '',
    p.deck_key ? link(mediaUrl(c.env, p.deck_key), p.deck_url ? 'Prezentace (soubor)' : 'Prezentace', !p.deck_key.endsWith('.pdf')) : '',
  ].join('');
  const mine = (await projectsOf(c.env, c.user!.id)).some((x) => x.id === p.id);
  const rating = c.phase === 'hlasovani' ? await ratingForm(c, p, mine, error) : '';
  const body = `
<article class="game">
  <p class="crumbs"><a href="/hry">Hry</a></p>
  <div class="game-head">
    <div><h1>${esc(p.title)}</h1><p class="muted">${esc(themeLabel(p.theme))} · ${members.map((m) => esc(m.name)).join(', ')}</p></div>
    <div class="game-actions">${actions}</div>
  </div>
  ${c.phase === 'hlasovani' ? `<p class="game-vote top"><a class="btn small" href="/hlasovani">Dát body v hlasování</a>${mine ? '' : '<a class="btn small ghost" href="#hodnoceni">Ohodnotit hru</a>'}</p>` : ''}
  ${play ? `<div class="player" id="player" data-src="${play}" data-title="Hra ${esc(p.title)}"${p.cover_key ? ` style="background-image:url('${coverUrl(c.env, p)}')"` : ''}><button class="player-start" type="button" data-play><span>Spustit hru</span><small>web build ${mb(p.build_bytes)}, načte se až po kliknutí</small></button><noscript><a class="btn" href="${play}" target="_blank" rel="noopener">Spustit hru</a></noscript></div>` : p.cover_key ? `<img class="cover" src="${coverUrl(c.env, p)}" alt="Náhled hry ${esc(p.title)}">` : p.video_key ? '' : `<p class="empty">${hasPlayable(p) ? 'Hra nemá web build, zahraj si ji přes tlačítka nahoře.' : 'Hra zatím nemá hratelnou verzi.'}</p>`}
  ${p.video_key ? `<video class="game-video" src="${mediaUrl(c.env, p.video_key)}" controls preload="metadata" playsinline${p.cover_key ? ` poster="${coverUrl(c.env, p)}"` : ''}></video>` : ''}
  <div class="doc onepager">${one}</div>
  ${rating}
  ${c.phase === 'hlasovani' ? '<p class="game-vote"><a class="btn" href="/hlasovani">Dát body v hlasování</a></p>' : ''}
  ${await commentsBlock(c, p)}
</article>`;
  return page(c, p.title, body, { wide: true, ...(error ? { flash: error, flashKind: 'err' as const } : flashOf(c)) });
}

async function ratingForm(c: Ctx, p: Project, mine: boolean, error: string): Promise<string> {
  if (mine) return '<section class="rating" id="hodnoceni"><h2>Hodnocení</h2><p class="muted">Na téhle hře pracuješ, takže ji nehodnotíš.</p></section>';
  const g = (await gallery(c.env)).find((x) => x.id === p.id);
  if (!g?.votable) return '';
  const prev = (await myRatings(c.env, c.user!.id))[p.id] || {};
  const sent = error ? Object.fromEntries(RATING_CATS.map((cat) => [cat.id, Number(c.url.searchParams.get(cat.id)) || prev[cat.id]])) : prev;
  const done = RATING_CATS.every((cat) => prev[cat.id]);
  return `<section class="rating" id="hodnoceni">
    <h2>Hodnocení v deseti kategoriích</h2>
    <p class="muted">1 je nejhorší, 10 nejlepší. Součet dá skóre 10 až 100 a z něj je žebříček všech her. Za žebříček nejsou odměny, ceny se dál rozdávají podle bodů v <a href="/hlasovani">hlasování</a>. Hodnocení můžeš měnit, dokud hlasování běží.</p>
    ${done ? `<p class="flash ok">Hodnocení máš uložené: ${RATING_CATS.reduce((n, cat) => n + prev[cat.id], 0)} ze 100.</p>` : ''}
    <form method="post" action="/hry/${p.id}/hodnotit" class="rate-form">
      ${RATING_CATS.map((cat) => `<fieldset class="rate-row"><legend><b>${cat.label}</b><span class="hint">${cat.hint}</span></legend><span class="rate-scale">${Array.from({ length: 10 }, (_, i) => i + 1).map((n) => `<label class="pt"><input type="radio" name="${cat.id}" value="${n}"${sent[cat.id] === n ? ' checked' : ''} required><span>${n}</span><span class="sr"> z 10</span></label>`).join('')}</span></fieldset>`).join('')}
      <div class="vote-bar"><p class="rate-sum" aria-live="polite"></p><button class="btn" type="submit">${done ? 'Změnit hodnocení' : 'Uložit hodnocení'}</button></div>
    </form>
  </section>`;
}

async function commentsBlock(c: Ctx, p: Project): Promise<string> {
  const list = await commentsOf(c.env, p.id);
  const items = list.map((x) => {
    const own = x.user_id === c.user!.id || c.user!.is_admin;
    const del = own ? `<form method="post" action="/hry/${p.id}/komentar/${x.id}/smazat" class="comment-del"><button type="submit" class="link">Smazat</button></form>` : '';
    return `<li class="comment" id="k-${x.id}"><div class="comment-meta"><b>${esc(x.name)}</b><span class="muted">${esc(pragueTime(x.created_at))}</span>${del}</div><p>${esc(x.body)}</p></li>`;
  }).join('');
  return `<section class="comments" id="komentare">
    <h2>Komentáře${list.length ? ` <span class="muted">(${list.length})</span>` : ''}</h2>
    ${items ? `<ol class="comment-list">${items}</ol>` : '<p class="muted">Zatím žádný komentář. Napiš týmu, co tě bavilo a co bys změnil.</p>'}
    <form method="post" action="/hry/${p.id}/komentar" class="comment-form">
      <label><span class="sr">Tvůj komentář</span><textarea name="body" rows="3" maxlength="${COMMENT_MAX}" required placeholder="Co tě bavilo, co nefungovalo, co bys změnil…"></textarea></label>
      <button class="btn small" type="submit">Přidat komentář</button>
    </form>
  </section>`;
}

async function doComment(c: Ctx, id: string): Promise<Response> {
  const f = await c.req.formData();
  const err = await addComment(c.env, c.user!, id, f.get('body'));
  if (err) return redirect(`/hry/${id}?err=${encodeURIComponent(err)}#komentare`);
  return redirect(`/hry/${id}?ok=${encodeURIComponent('Komentář přidán.')}#komentare`);
}

async function doDeleteComment(c: Ctx, id: string, commentId: string): Promise<Response> {
  const ok = await deleteComment(c.env, c.user!, commentId);
  return redirect(`/hry/${id}?${ok ? 'ok=' + encodeURIComponent('Komentář smazán.') : 'err=' + encodeURIComponent('Tenhle komentář smazat nemůžeš.')}#komentare`);
}

async function doRate(c: Ctx, id: string): Promise<Response> {
  const f = await c.req.formData();
  const scores = Object.fromEntries(RATING_CATS.map((cat) => [cat.id, f.get(cat.id)]));
  const err = await rateGame(c.env, c.user!, id, scores);
  if (err) return redirect(`/hry/${id}?err=${encodeURIComponent(err)}#hodnoceni`);
  return redirect(`/hry/${id}?ok=${encodeURIComponent('Hodnocení uloženo.')}#hodnoceni`);
}

async function votePage(c: Ctx, error = ''): Promise<Response> {
  const fl = error ? { flash: error, flashKind: 'err' as const } : flashOf(c);
  if (c.phase !== 'hlasovani') {
    return page(c, 'Hlasování', `<section class="narrow"><h1>Hlasování</h1><p class="lead">Hlasování se otevře v pátek 18. 12. na večírku, po ukázkách her.</p></section>`, fl);
  }
  const items = (await gallery(c.env)).filter((p) => p.votable);
  const mine = new Set((await projectsOf(c.env, c.user!.id)).map(p => p.id));
  const votes = await myVotes(c.env, c.user!.id);
  const catVotes = await myCategoryVotes(c.env, c.user!.id);
  const rated = await myRatings(c.env, c.user!.id);
  if (!items.some((p) => !mine.has(p.id))) return page(c, 'Hlasování', `<section class="narrow"><h1>Hlasování</h1><p class="lead">Zatím není pro co hlasovat: žádná jiná hra nemá jednostránku, build ani video.</p></section>`, fl);
  const options = items.filter((p) => !mine.has(p.id));
  const pts = [3, 2, 1].slice(0, Math.min(3, options.length));
  const voted = Object.keys(votes).length > 0;
  const body = `
<section class="vote-page">
  <h1>Hlasování</h1>
  <p class="lead">Rozdej ${pts.length === 3 ? '3, 2 a 1 bod třem různým hrám' : pts.length === 2 ? '3 a 2 body dvěma různým hrám' : '3 body jedné hře'}. Myslí se na zábavu, napojení na strategii 2027, proveditelnost a potenciál pro CPI test. Pak vyber vítěze tří kategorií. Všechny hry, na kterých pracuješ, jsou z tvého výběru vyřazené. Pořadí se počítá jako průměr bodů od lidí, kteří pro hru hlasovat mohli, takže tým tří lidí není znevýhodněný proti jednotlivci.</p>
  ${voted && !fl.flash ? '<p class="flash ok">Hlas máš odevzdaný. Do konce hlasování ho můžeš změnit.</p>' : ''}
  <form method="post" action="/hlasovani" class="vote" data-points="${pts.join(',')}">
    <fieldset>
      <legend class="sr">Body pro hry</legend>
      <ul class="ballot">${options.map((p) => `<li>
        <a class="ballot-game" href="/hry/${p.id}" target="_blank" rel="noopener" title="Otevře se v nové záložce, body ti zůstanou"><span class="thumb">${p.cover_key ? `<img src="${coverUrl(c.env, p)}" alt="" loading="lazy">` : `<span>${esc(p.title.slice(0, 1).toUpperCase())}</span>`}</span><span><b>${esc(p.title)}</b><span class="muted">${esc(themeLabel(p.theme))} · ${esc(p.members || '')}</span></span></a>
        <span class="ballot-pts" role="group" aria-label="Body pro ${esc(p.title)}">${pts.map((pt) => `<label class="pt"><input type="radio" name="p${pt}" value="${p.id}"${votes[pt] === p.id ? ' checked' : ''} required><span>${pt}</span><span class="sr"> ${pt === 1 ? 'bod' : 'body'}</span></label>`).join('')}</span>
      </li>`).join('')}</ul>
    </fieldset>
    <fieldset class="cats">
      <legend><h2>Kategorie</h2><span class="muted">V každé kategorii vyber jednu hru. Rozhoduje podíl hlasů od oprávněných hlasujících. Může to být i hra, které jsi dal body.</span></legend>
      ${CATEGORIES.map((cat) => `<label>${cat.label}<select name="c_${cat.id}" required><option value="">Vyber hru</option>${options.map((p) => `<option value="${p.id}"${catVotes[cat.id] === p.id ? ' selected' : ''}>${esc(p.title)}</option>`).join('')}</select></label>`).join('')}
    </fieldset>
    <div class="vote-bar"><p class="vote-sum" aria-live="polite">Klikni u hry na počet bodů.</p><button class="btn" type="submit">${voted ? 'Změnit hlas' : 'Odevzdat hlas'}</button></div>
  </form>
  <section class="rate-overview">
    <h2>Hodnocení her <span class="tag dim">bez odměn</span></h2>
    <p class="muted">Navíc k bodům můžeš každou hru ohodnotit 1 až 10 v deseti kategoriích (${RATING_CATS.map((cat) => cat.label.toLowerCase()).join(', ')}). Ze součtu vznikne žebříček všech her se skóre 10 až 100. Ohodnoceno ${Object.keys(rated).filter((id) => options.some((o) => o.id === id)).length} z ${options.length}.</p>
    <ul class="rate-list">${options.map((p) => { const r = rated[p.id]; const total = r ? RATING_CATS.reduce((n, cat) => n + (r[cat.id] || 0), 0) : 0; return `<li><a href="/hry/${p.id}#hodnoceni" target="_blank" rel="noopener"><b>${esc(p.title)}</b><span class="${total ? 'tag' : 'tag dim'}">${total ? `${total} / 100` : 'ohodnotit'}</span></a></li>`; }).join('')}</ul>
  </section>
</section>`;
  return page(c, 'Hlasování', body, fl);
}

async function doVote(c: Ctx): Promise<Response> {
  const f = await c.req.formData();
  const cats = Object.fromEntries(CATEGORIES.map((cat) => [cat.id, String(f.get(`c_${cat.id}`) || '')])) as Record<Category, string>;
  const err = await castVotes(c.env, c.user!, { 3: String(f.get('p3') || ''), 2: String(f.get('p2') || ''), 1: String(f.get('p1') || '') }, cats);
  return err ? votePage(c, err) : back('/hlasovani', 'Díky, hlas je uložený.');
}

const avgFmt = (n: number) => n.toFixed(2).replace('.', ',');
const ptsWord = (n: number) => (n === 1 ? 'bod' : n >= 2 && n <= 4 ? 'body' : 'bodů');
const votedLine = (voters: number) => `${voters === 1 ? 'Hlasoval 1 člověk' : voters >= 2 && voters <= 4 ? `Hlasovali ${voters} lidé` : `Hlasovalo ${voters} lidí`}. Pořadí je podle průměru bodů od lidí, kteří pro hru hlasovat mohli (bez jejího týmu), při shodě rozhoduje celkové hodnocení ze 100.`;
const ratingNote = (rating: number) => (rating > 0 ? `, hodnocení ${avg1(rating)} ze 100` : '');
const scoreCell = (r: { avg: number; points: number; eligible: number; rating: number }) => `<span class="score"><b>${avgFmt(r.avg)}</b> Ø<small>${r.points} ${ptsWord(r.points)} od ${r.eligible}${ratingNote(r.rating)}</small></span>`;

async function resultsTable(c: Ctx, opts: { hero?: boolean } = {}): Promise<string> {
  const { rows, voters } = await results(c.env);
  if (!rows.length) return '<p class="empty">Žádné projekty.</p>';
  const ranked = rows.filter((r) => r.points > 0);
  const items = await gallery(c.env);
  const cover = (id: string) => { const g = items.find((x) => x.id === id); return g?.cover_key ? coverUrl(c.env, g) : ''; };
  const same = (a: number, b: number) => Math.abs(a - b) < 1e-9;
  // average points first, the overall rating breaks ties; equal in both = shared rank
  const level = (a: { avg: number; rating: number }, b: { avg: number; rating: number }) => same(a.avg, b.avg) && same(a.rating, b.rating);
  const rank = (r: { avg: number; rating: number }) => rows.findIndex((row) => level(row, r)) + 1;
  const tied = opts.hero && ranked.length > 1 && level(ranked[1], ranked[0]) ? ranked.filter((r) => level(r, ranked[0])) : [];
  if (tied.length) {
    const rest = rows.filter((r) => !tied.some((t) => t.id === r.id));
    return `<div class="winner tie"><p class="winner-label">Shoda na prvním místě · průměr ${avgFmt(tied[0].avg)}</p><ul class="tie-list">${tied.map((t) => `<li><div class="winner-art">${cover(t.id) ? `<img src="${cover(t.id)}" alt="">` : ''}</div><h2><a href="/hry/${t.id}">${esc(t.title)}</a></h2><p class="winner-team">${esc(t.members || '')} · ${t.points} ${ptsWord(t.points)} od ${t.eligible}${ratingNote(t.rating)}</p></li>`).join('')}</ul><p class="muted">Shoda i v celkovém hodnocení, o vítězi rozhodne exekutiva.</p></div>
<p class="muted">${votedLine(voters)}</p><ol class="results">${rest.map((r) => `<li><span class="rank">${rank(r)}.</span><a href="/hry/${r.id}"><b>${esc(r.title)}</b><span class="muted">${esc(r.members || '')}</span></a>${scoreCell(r)}</li>`).join('')}</ol>`;
  }
  const win = opts.hero ? ranked[0] : undefined;
  const hero = win ? `<div class="winner"><div class="winner-art">${cover(win.id) ? `<img src="${cover(win.id)}" alt="">` : ''}</div><div class="winner-text"><p class="winner-label">Vítěz GameJamu 2026</p><h2><a href="/hry/${win.id}">${esc(win.title)}</a></h2><p class="winner-team">${esc(win.members || '')}</p><p class="winner-pts"><b>${avgFmt(win.avg)}</b> bodu průměrně na hlasujícího</p><p class="muted">${win.points} ${ptsWord(win.points)} od ${win.eligible} lidí, kteří pro hru hlasovat mohli${ratingNote(win.rating)}.</p></div></div>` : '';
  const list = win ? rows.filter((r) => r.id !== win.id) : rows;
  return `${hero}<p class="muted">${votedLine(voters)}</p><ol class="results">${list.map((r) => `<li class="${!win && rank(r) === 1 && r.points > 0 ? 'win' : ''}"><span class="rank">${rank(r)}.</span><a href="/hry/${r.id}"><b>${esc(r.title)}</b><span class="muted">${esc(r.members || '')}</span></a>${scoreCell(r)}</li>`).join('')}</ol>`;
}

async function awardsBlock(c: Ctx): Promise<string> {
  const cats = await categoryResults(c.env);
  const jirka = await getJirkaPrize(c.env);
  const cell = (label: string, body: string) => `<div class="award"><p class="award-label">${label}</p>${body}</div>`;
  const game = (id: string, title: string, members: string, extra = '') => `<h3><a href="/hry/${id}">${esc(title)}</a></h3><p class="muted">${esc(members || '')}${extra}</p>`;
  const catCells = cats.map((cat) => cell(cat.label, cat.leaders.length
    ? cat.leaders.map((l) => game(l.id, l.title, l.members, ` · ${plural(l.votes, 'hlas', 'hlasy', 'hlasů')} z ${l.eligible} možných (${Math.round(l.share * 100)} %)`)).join('') + (cat.leaders.length > 1 ? '<p class="hint">Shoda i v celkovém hodnocení, rozhodne exekutiva.</p>' : '')
    : '<p class="muted">Zatím bez hlasů.</p>'));
  const jirkaCell = cell('Cena Jirky · lahev slivovice', jirka ? game(jirka.id, jirka.title, (await membersOf(c.env, jirka.id)).map((m) => m.name).join(', ')) : '<p class="muted">Jirka ještě nevybral.</p>');
  return `<h2>Kategorie a cena Jirky</h2><div class="awards">${catCells.join('')}${jirkaCell}</div>`;
}

async function resultsPage(c: Ctx): Promise<Response> {
  if (c.phase !== 'vysledky' && !c.user?.is_admin) return page(c, 'Výsledky', '<section class="narrow"><h1>Výsledky</h1><p class="lead">Výsledky vyhlásíme na večírku 18. 12.</p></section>');
  const banner = c.phase !== 'vysledky' ? '<p class="flash err" role="status">Průběžné výsledky, vidí je jen admin. Nepromítat, dokud nepřepneš fázi na Výsledky.</p>' : '';
  return page(c, 'Výsledky', `<section class="results-page">${banner}<h1>Výsledky</h1><p class="lead">Při shodě bodů rozhoduje celkové hodnocení v 10 kategoriích.</p>${await resultsTable(c, { hero: true })}${await awardsBlock(c)}${await ratingBlock(c)}</section>`, { wide: true });
}

const avg1 = (n: number) => n.toFixed(1).replace('.', ',');

async function ratingBlock(c: Ctx): Promise<string> {
  const { rows, raters } = await ratingBoard(c.env);
  if (!rows.length) return '';
  let rank = 0, prev = -1;
  const body = rows.map((r, i) => {
    if (r.raters && Math.abs(r.total - prev) > 1e-9) { rank = i + 1; prev = r.total; }
    return `<tr><td class="num">${r.raters ? `${rank}.` : ''}</td><th scope="row"><a href="/hry/${r.id}">${esc(r.title)}</a><span class="muted">${esc(r.members)}</span></th><td class="num total">${r.raters ? `<b>${avg1(r.total)}</b>` : '<span class="muted">bez hodnocení</span>'}</td><td class="num">${r.raters}</td>${RATING_CATS.map((cat) => `<td class="num">${r.raters && r.cats[cat.id] ? avg1(r.cats[cat.id]) : ''}</td>`).join('')}</tr>`;
  }).join('');
  return `<h2>Žebříček hodnocení <span class="tag dim">bez odměn</span></h2>
  <p class="muted">Průměrný součet deseti kategorií po 1 až 10 bodech, tedy 10 až 100. Hodnotilo ${plural(raters, 'člověk', 'lidé', 'lidí')}, vlastní tým se nepočítá. Na ceny nemá vliv.</p>
  <div class="table rating-board"><table><thead><tr><th class="num">#</th><th>Hra</th><th class="num">Skóre</th><th class="num">Hodnotilo</th>${RATING_CATS.map((cat) => `<th class="num" title="${esc(cat.hint)}">${cat.label}</th>`).join('')}</tr></thead><tbody>${body}</tbody></table></div>`;
}

/* ---------- admin ---------- */

async function adminPage(c: Ctx, notice = ''): Promise<Response> {
  const users = await c.env.DB.prepare(
    `SELECT u.name, u.username, u.created_at, p.title, p.id AS pid FROM users u LEFT JOIN members m ON m.user_id = u.id LEFT JOIN projects p ON p.id = m.project_id ORDER BY u.created_at`,
  ).all<{ name: string; username: string; created_at: string; title: string | null; pid: string | null }>();
  const items = await gallery(c.env);
  const jirka = await getJirkaPrize(c.env);
  const body = `
<section>
  <h1>Admin</h1>
  <h2>Fáze jamu</h2>
  <form method="post" action="/admin/faze" class="phases" data-confirm-phase>${PHASES.map((p, i) => { const cur = PHASES.findIndex((x) => x.id === c.phase); return `<button type="submit" name="phase" value="${p.id}" class="phase-btn${i === cur ? ' on' : i === cur + 1 ? ' next' : ''}"${i === cur ? ' aria-pressed="true"' : ''}><em>${i === cur ? 'teď' : i === cur + 1 ? 'další krok' : ''}</em><b>${p.label}</b><span>${p.hint}</span></button>`; }).join('')}</form>
  <p class="muted">Start ${esc(pragueTime(c.env.JAM_START))}, uzávěrka ${esc(pragueTime(c.env.JAM_DEADLINE))} (nahrávání se po ní zavře samo, admini mohou dál). Kód jamu je secret JAM_CODE.</p>
  <div class="admin-grid">
    <div><h2>Účastníci (${new Set(users.results.map(u => u.username)).size})</h2><div class="table"><table><thead><tr><th>Jméno</th><th>Login</th><th>Projekt</th><th><span class="sr">Heslo</span></th></tr></thead><tbody>${users.results.map((u) => `<tr><td>${esc(u.name)}</td><td><code>${esc(u.username)}</code></td><td>${u.pid ? `<a href="/hry/${u.pid}">${esc(u.title)}</a>` : '<span class="muted">bez projektu</span>'}</td><td><form method="post" action="/admin/heslo" data-confirm="Vygenerovat nové heslo pro ${esc(u.username)}? Staré přestane platit a uživatel se odhlásí."><input type="hidden" name="username" value="${esc(u.username)}"><button class="link" type="submit">Nové heslo</button></form></td></tr>`).join('')}</tbody></table></div></div>
    <div><h2>Projekty (${items.length})</h2><div class="table"><table><thead><tr><th>Hra</th><th>Jednostránka</th><th>Build</th><th>Desktop</th><th>APK</th><th>Video</th><th>Prezentace</th></tr></thead><tbody>${items.map((p) => `<tr><td><a href="/hry/${p.id}">${esc(p.title)}</a><br><span class="muted">${esc(p.members || '')}</span></td><td>${p.onepager ? 'ano' : '<span class="muted">ne</span>'}</td><td>${p.build_version ? esc(pragueTime(p.build_at)) : p.build_url ? 'odkaz' : '<span class="muted">ne</span>'}</td><td>${p.desktop_key ? mb(p.desktop_bytes) : '<span class="muted">ne</span>'}</td><td>${p.apk_key ? mb(p.apk_bytes) : p.apk_url ? 'odkaz' : '<span class="muted">ne</span>'}</td><td>${p.video_key ? mb(p.video_bytes) : p.video_url ? 'odkaz' : '<span class="muted">ne</span>'}</td><td>${p.deck_key ? mb(p.deck_bytes) : p.deck_url ? 'odkaz' : '<span class="muted">ne</span>'}</td></tr>`).join('')}</tbody></table></div></div>
  </div>
  <h2>Cena Jirky</h2>
  <form method="post" action="/admin/cena-jirky" class="form inline-form">
    <label>Hra, která se nejvíc líbí Jirkovi<select name="project"><option value="">Zatím nevybráno</option>${items.map((p) => `<option value="${p.id}"${jirka?.id === p.id ? ' selected' : ''}>${esc(p.title)}</option>`).join('')}</select></label>
    <button class="btn" type="submit">Uložit</button>
  </form>
  <h2>Průběžné výsledky</h2>
  <p class="muted">Vidí je jen admin, dokud nepřepneš fázi na Výsledky. Pro projekci: <a href="/vysledky">stránka Výsledky</a> (otevři ji na projektoru po přepnutí fáze).</p>
  ${await resultsTable(c)}
  ${await awardsBlock(c)}
  ${await ratingBlock(c)}
</section>`;
  return page(c, 'Admin', body, { ...(notice ? { flash: notice, flashKind: 'ok' as const } : flashOf(c)), wide: true });
}

async function resetPassword(c: Ctx): Promise<Response> {
  const username = cleanText((await c.req.formData()).get('username'), 24).toLowerCase();
  const u = await c.env.DB.prepare('SELECT id FROM users WHERE username = ?').bind(username).first<{ id: string }>();
  if (!u) return back('/admin', 'Uživatel neexistuje.', 'err');
  const pw = randomId(10);
  await c.env.DB.batch([
    c.env.DB.prepare('UPDATE users SET pw = ? WHERE id = ?').bind(await hashPassword(pw), u.id),
    c.env.DB.prepare('DELETE FROM sessions WHERE user_id = ?').bind(u.id),
  ]);
  return secretRedirect('/admin', `Nové heslo pro ${username}: ${pw} (předej ho osobně, zobrazí se jen teď)`);
}

async function doPhase(c: Ctx): Promise<Response> {
  const phase = String((await c.req.formData()).get('phase') || '') as Phase;
  if (!PHASES.some((p) => p.id === phase)) return back('/admin', 'Neznámá fáze.', 'err');
  await setPhase(c.env, phase);
  return back('/admin', `Fáze nastavena: ${PHASES.find((p) => p.id === phase)!.label}.`);
}

async function doJirka(c: Ctx): Promise<Response> {
  const id = String((await c.req.formData()).get('project') || '');
  if (id && !(await projectById(c.env, id))) return back('/admin', 'Hra neexistuje.', 'err');
  await setJirkaPrize(c.env, id);
  return back('/admin', id ? 'Cena Jirky uložena.' : 'Cena Jirky zrušena.');
}
