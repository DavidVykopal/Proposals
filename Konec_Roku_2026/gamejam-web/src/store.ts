import { Unzip, UnzipInflate } from 'fflate';
import { cleanText, cleanUrl, randomId, sha256, secretToken, teamCode, type Env, type User } from './util.ts';

export type Phase = 'registrace' | 'jam' | 'uzavreno' | 'hlasovani' | 'vysledky';
export const PHASES: { id: Phase; label: string; hint: string }[] = [
  { id: 'registrace', label: 'Registrace', hint: 'účty a týmy, jam ještě nezačal' },
  { id: 'jam', label: 'Jam běží', hint: 'vývoj a odevzdávání do uzávěrky' },
  { id: 'uzavreno', label: 'Odevzdání uzavřeno', hint: 'po uzávěrce, před hlasováním' },
  { id: 'hlasovani', label: 'Hlasování', hint: 'večírek 18. 12., každý rozdá 3, 2 a 1 bod' },
  { id: 'vysledky', label: 'Výsledky', hint: 'pořadí je vidět všem' },
];

export const THEMES: { id: string; label: string; hint: string }[] = [
  { id: 'hex', label: 'Obnova Hexu', hint: 'tweak formule Hexapolisu: jiná mapa, kratší partie, PvP twist, nová frakce, City V2' },
  { id: 'strategie', label: 'Strategické hry', hint: 'rychlá strategie s PvP přesahem, hry mezi Hexem a MF, lane battler, idle strategie' },
  { id: 'reskin', label: 'Reskiny a twisty MF-branch', hint: 'nový žánrový háček na metě MF nebo Sector Defense, jiné téma, nový styl' },
  { id: 'cpi', label: 'Low CPI styly', hint: 'cartoon a doodle grafika, kostičkový styl, casual meta' },
  { id: 'volne', label: 'Volné', hint: 'cokoliv, co obhájí přínos pro rok 2027' },
];
export const themeLabel = (id: string) => THEMES.find((t) => t.id === id)?.label || 'Volné';

// One request body stays under the Workers limit (100 MB): bigger files go to R2 as a multipart upload in partMB chunks.
export const LIMITS = { teamSize: 3, uploadMB: 1024, directMB: 95, partMB: 50, buildFiles: 3000, buildUnzippedMB: 2048, coverMB: 4, onepager: 8000, title: 80 };
export const UPLOAD_HOURS = 3;

export const CATEGORIES: { id: Category; label: string }[] = [
  // ids stay as created in migration 0002; labels follow the printed award cards
  { id: 'potencial', label: 'Best Concept' },
  { id: 'hratelnost', label: 'Best Gameplay' },
  { id: 'vizual', label: 'Best Execution' },
];
export type Category = 'vizual' | 'hratelnost' | 'potencial';

/** 1-10 ratings per game, summed to 10-100. Leaderboard only, no prizes. */
export const RATING_CATS: { id: string; label: string; hint: string }[] = [
  { id: 'vizual', label: 'Vizuál', hint: 'grafika, styl, čitelnost obrazovky' },
  { id: 'hratelnost', label: 'Hratelnost', hint: 'ovládání, core loop, pocit ze hry' },
  { id: 'byznys', label: 'Obchodní příležitost', hint: 'trh, monetizace, šance na nízké CPI' },
  { id: 'napad', label: 'Nápad', hint: 'originalita, háček, proč právě tahle hra' },
  { id: 'zabava', label: 'Zábava', hint: 'chce se mi hrát dál' },
  { id: 'provedeni', label: 'Provedení', hint: 'dotaženost, bugy, výkon za týden práce' },
  { id: 'strategie', label: 'Napojení na strategii 2027', hint: 'Hex, strategie, reskiny MF, low CPI' },
  { id: 'srozumitelnost', label: 'Srozumitelnost', hint: 'pochopím hru do minuty bez vysvětlování' },
  { id: 'znovuhratelnost', label: 'Znovuhratelnost', hint: 'meta, progrese, důvod se vrátit' },
  { id: 'prezentace', label: 'Prezentace', hint: 'pitch, jednostránka, video, slidy' },
];

export type MediaKind = 'video' | 'apk' | 'deck' | 'desktop';
export const MEDIA_KINDS: MediaKind[] = ['video', 'apk', 'deck', 'desktop'];
const FILES: Record<MediaKind, { dir: string; exts: Record<string, string>; inline?: string[]; bad: string }> = {
  video: { dir: 'videos', exts: { mp4: 'video/mp4', webm: 'video/webm', mov: 'video/quicktime', m4v: 'video/mp4' }, inline: ['mp4', 'webm', 'mov', 'm4v'], bad: 'Video musí být MP4, WebM nebo MOV.' },
  apk: { dir: 'apks', exts: { apk: 'application/vnd.android.package-archive' }, bad: 'Soubor není APK (Android balíček).' },
  deck: {
    dir: 'decks', exts: { pdf: 'application/pdf', pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation', key: 'application/vnd.apple.keynote', zip: 'application/zip' },
    inline: ['pdf'], bad: 'Prezentace musí být PDF, PPTX, Keynote nebo ZIP.',
  },
  desktop: { dir: 'desktops', exts: { zip: 'application/zip' }, bad: 'Desktop build musí být ZIP.' },
};

export interface Project {
  id: string; title: string; theme: string; onepager: string; apk_url: string; video_url: string; team_code: string; owner_id: string;
  build_version: string | null; build_files: number; build_bytes: number; build_at: string | null; cover_key: string | null; created_at: string; updated_at: string;
  video_key: string | null; video_bytes: number; apk_key: string | null; apk_bytes: number;
  build_url: string; deck_url: string; deck_key: string | null; deck_bytes: number; desktop_key: string | null; desktop_bytes: number;
}

/** Anything a voter can look at: a build, a file, a link or the one-pager. */
export const HAS_ENTRY = (p = 'p') =>
  `(${p}.build_version IS NOT NULL OR ${p}.onepager <> '' OR ${p}.video_key IS NOT NULL OR ${p}.apk_key IS NOT NULL OR ${p}.apk_url <> '' OR ${p}.video_url <> '' OR ${p}.build_url <> '' OR ${p}.desktop_key IS NOT NULL OR ${p}.deck_key IS NOT NULL OR ${p}.deck_url <> '')`;
export const hasPlayable = (p: Project) => !!(p.build_version || p.apk_key || p.apk_url || p.build_url || p.desktop_key);
export interface Member { id: string; name: string; username: string }

export async function getPhase(env: Env): Promise<Phase> {
  const row = await env.DB.prepare("SELECT value FROM settings WHERE key = 'phase'").first<{ value: string }>();
  return (PHASES.find((p) => p.id === row?.value)?.id || 'registrace') as Phase;
}

export async function setPhase(env: Env, phase: Phase): Promise<void> {
  await env.DB.prepare("INSERT INTO settings (key, value) VALUES ('phase', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value").bind(phase).run();
}

export function deadlinePassed(env: Env, now = Date.now()): boolean {
  return now >= Date.parse(env.JAM_DEADLINE);
}

/** Can this user change submission content right now? Returns an error text or null. */
export async function editBlock(env: Env, user: User, kind: 'text' | 'upload'): Promise<string | null> {
  if (user.is_admin) return null;
  const phase = await getPhase(env);
  if (phase === 'uzavreno' || phase === 'hlasovani' || phase === 'vysledky' || deadlinePassed(env)) return 'Odevzdání je uzavřené (uzávěrka byla v pá 18. 12. v 9:00).';
  if (kind === 'upload' && Date.now() < Date.parse(env.JAM_START)) return 'Build jde nahrát až od startu jamu ve st 9. 12. v 10:00. Jednostránku a název můžeš vyplnit už teď.';
  return null;
}

export async function projectsOf(env: Env, userId: string): Promise<Project[]> {
  const rows = await env.DB.prepare('SELECT p.* FROM projects p JOIN members m ON m.project_id = p.id WHERE m.user_id = ? ORDER BY m.joined_at, p.id').bind(userId).all<Project>();
  return rows.results;
}

// Old clients can omit the id only when there is exactly one possible target.
export async function projectOf(env: Env, userId: string, id?: string): Promise<Project | null> {
  const all = await projectsOf(env, userId);
  return id ? all.find(p => p.id === id) ?? null : all.length === 1 ? all[0] : null;
}

async function teamBlock(env: Env, user: User) {
  const phase = await getPhase(env);
  if (phase === 'hlasovani' || phase === 'vysledky') return 'Během hlasování ani po něm už týmy neměníme.';
  return editBlock(env, user, 'text');
}

export async function projectById(env: Env, id: string): Promise<Project | null> {
  return env.DB.prepare('SELECT * FROM projects WHERE id = ?').bind(id).first<Project>();
}

export async function membersOf(env: Env, projectId: string): Promise<Member[]> {
  const r = await env.DB.prepare('SELECT u.id, u.name, u.username FROM members m JOIN users u ON u.id = m.user_id WHERE m.project_id = ? ORDER BY m.joined_at').bind(projectId).all<Member>();
  return r.results;
}

export async function createProject(env: Env, user: User, title: string, theme: string): Promise<Project | string> {
  const block = await teamBlock(env, user);
  if (block) return block;
  const t = cleanText(title, LIMITS.title) || `Hra ${user.name}`;
  const th = THEMES.some((x) => x.id === theme) ? theme : 'volne';
  const id = randomId(10);
  const code = teamCode();
  await env.DB.batch([
    env.DB.prepare('INSERT INTO projects (id, title, theme, team_code, owner_id) VALUES (?, ?, ?, ?, ?)').bind(id, t, th, code, user.id),
    env.DB.prepare('INSERT INTO members (user_id, project_id) VALUES (?, ?)').bind(user.id, id),
  ]);
  return (await projectById(env, id))!;
}

export async function joinTeam(env: Env, user: User, code: string): Promise<Project | string> {
  const block = await teamBlock(env, user);
  if (block) return block;
  const p = await env.DB.prepare('SELECT * FROM projects WHERE team_code = ?').bind(cleanText(code, 12).toUpperCase()).first<Project>();
  if (!p) return 'Tým s tímhle kódem neexistuje. Zkontroluj ho u toho, kdo projekt založil.';
  const inserted = await env.DB.prepare(
    'INSERT OR IGNORE INTO members (user_id, project_id) SELECT ?, ? WHERE (SELECT COUNT(*) FROM members WHERE project_id = ?) < ?'
  ).bind(user.id, p.id, p.id, LIMITS.teamSize).run();
  if (!inserted.meta.changes) return (await projectOf(env, user.id, p.id)) ? 'V tomhle týmu už jsi.' : `Tým je plný (nejvýš ${LIMITS.teamSize} lidé).`;
  return p;
}

/** Leaves the project; the last member leaving deletes it (with its build). */
export async function leaveProject(env: Env, user: User, id?: string): Promise<string | null> {
  const p = await projectOf(env, user.id, id);
  if (!p) return 'Vyber svou hru v Moje projekty. V MCP zadej project_id z my_project.';
  const block = await teamBlock(env, user);
  if (block) return block;
  const actions = await env.DB.batch([
    env.DB.prepare('DELETE FROM upload_tokens WHERE user_id = ? AND project_id = ?').bind(user.id, p.id),
    env.DB.prepare('DELETE FROM members WHERE user_id = ? AND project_id = ?').bind(user.id, p.id),
    env.DB.prepare('DELETE FROM projects WHERE id = ? AND NOT EXISTS (SELECT 1 FROM members WHERE project_id = ?)').bind(p.id, p.id),
    env.DB.prepare('UPDATE projects SET owner_id = (SELECT user_id FROM members WHERE project_id = ? ORDER BY joined_at, user_id LIMIT 1) WHERE id = ? AND owner_id = ?').bind(p.id, p.id, user.id),
  ]);
  if (actions[2].meta.changes) {
    for (const prefix of ['builds', 'covers', 'uploads', ...MEDIA_KINDS.map((k) => FILES[k].dir)]) await deletePrefix(env, `${prefix}/${p.id}/`);
  }
  return null;
}

export interface SubmissionPatch { title?: unknown; theme?: unknown; onepager?: unknown; apk_url?: unknown; video_url?: unknown; build_url?: unknown; deck_url?: unknown }

export async function updateSubmission(env: Env, user: User, patch: SubmissionPatch, id?: string): Promise<Project | string> {
  const p = await projectOf(env, user.id, id);
  if (!p) return 'Vyber svou hru v Moje projekty. V MCP zadej project_id z my_project.';
  const block = await editBlock(env, user, 'text');
  if (block) return block;
  const next = {
    title: patch.title !== undefined ? cleanText(patch.title, LIMITS.title) || p.title : p.title,
    theme: patch.theme !== undefined && THEMES.some((t) => t.id === patch.theme) ? String(patch.theme) : p.theme,
    onepager: patch.onepager !== undefined ? cleanText(patch.onepager, LIMITS.onepager) : p.onepager,
    apk_url: patch.apk_url !== undefined ? cleanUrl(patch.apk_url) : p.apk_url,
    video_url: patch.video_url !== undefined ? cleanUrl(patch.video_url) : p.video_url,
    build_url: patch.build_url !== undefined ? cleanUrl(patch.build_url) : p.build_url,
    deck_url: patch.deck_url !== undefined ? cleanUrl(patch.deck_url) : p.deck_url,
  };
  await env.DB.prepare("UPDATE projects SET title = ?, theme = ?, onepager = ?, apk_url = ?, video_url = ?, build_url = ?, deck_url = ?, updated_at = datetime('now') WHERE id = ?")
    .bind(next.title, next.theme, next.onepager, next.apk_url, next.video_url, next.build_url, next.deck_url, p.id).run();
  return (await projectById(env, p.id))!;
}

const TYPES: Record<string, string> = {
  html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', mjs: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8',
  json: 'application/json', wasm: 'application/wasm', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif',
  svg: 'image/svg+xml', ico: 'image/x-icon', mp3: 'audio/mpeg', ogg: 'audio/ogg', wav: 'audio/wav', mp4: 'video/mp4', webm: 'video/webm',
  ttf: 'font/ttf', otf: 'font/otf', woff: 'font/woff', woff2: 'font/woff2', txt: 'text/plain; charset=utf-8', bin: 'application/octet-stream', glb: 'model/gltf-binary',
};
export const typeOf = (path: string) => TYPES[path.split('.').pop()?.toLowerCase() || ''] || 'application/octet-stream';

const MB = 1024 * 1024;

interface ZipEntry { name: string; size: number }

/** Reads the ZIP central directory from R2 with two range reads, so a 1 GB archive is never held in memory. */
async function zipEntries(env: Env, key: string, size: number): Promise<ZipEntry[] | string> {
  const tailLen = Math.min(size, 65557);
  const tailObj = await env.BUCKET.get(key, { range: { offset: size - tailLen, length: tailLen } });
  if (!tailObj) return 'Nahraný ZIP se nenašel, zkus to znovu.';
  const tail = new Uint8Array(await tailObj.arrayBuffer());
  const tv = new DataView(tail.buffer, tail.byteOffset, tail.byteLength);
  let eocd = -1;
  for (let i = tail.length - 22; i >= 0; i--) if (tv.getUint32(i, true) === 0x06054b50) { eocd = i; break; }
  if (eocd < 0) return 'ZIP nejde přečíst. Zkus ho zabalit znovu (zip -r build.zip .).';
  const cdSize = tv.getUint32(eocd + 12, true), cdOffset = tv.getUint32(eocd + 16, true);
  if (cdOffset === 0xffffffff || cdOffset + cdSize > size) return 'ZIP64 nepodporujeme. Zabal build běžným zip -r (do 1 GB).';
  const cdObj = await env.BUCKET.get(key, { range: { offset: cdOffset, length: cdSize } });
  if (!cdObj) return 'ZIP nejde přečíst.';
  const cd = new Uint8Array(await cdObj.arrayBuffer());
  const dv = new DataView(cd.buffer, cd.byteOffset, cd.byteLength);
  const dec = new TextDecoder();
  const out: ZipEntry[] = [];
  for (let i = 0; i + 46 <= cd.length && dv.getUint32(i, true) === 0x02014b50;) {
    const nameLen = dv.getUint16(i + 28, true), extraLen = dv.getUint16(i + 30, true), commentLen = dv.getUint16(i + 32, true);
    out.push({ name: dec.decode(cd.subarray(i + 46, i + 46 + nameLen)), size: dv.getUint32(i + 24, true) });
    i += 46 + nameLen + extraLen + commentLen;
  }
  return out;
}

/** Unpacks a NoxEngine web build ZIP (the .nox/web folder) stored in R2 and makes it the project's current build. Streams, so up to LIMITS.uploadMB works. */
export async function extractBuild(env: Env, projectId: string, zipKey: string, size: number): Promise<{ files: number; bytes: number; version: string } | string> {
  try {
    if (size > LIMITS.uploadMB * MB) return `ZIP je větší než ${LIMITS.uploadMB / 1024} GB.`;
    const head = await env.BUCKET.get(zipKey, { range: { offset: 0, length: 2 } });
    const hb = head ? new Uint8Array(await head.arrayBuffer()) : new Uint8Array();
    if (hb[0] !== 0x50 || hb[1] !== 0x4b) return 'Soubor není ZIP. Zabal obsah složky .nox/web (index.html a pkg/).';
    const entries = await zipEntries(env, zipKey, size);
    if (typeof entries === 'string') return entries;
    const ok = entries.filter((e) => !e.name.endsWith('/') && !e.name.includes('__MACOSX') && !e.name.endsWith('.DS_Store') && !e.name.split('/').includes('..'));
    const index = ok.map((e) => e.name).filter((p) => p === 'index.html' || p.endsWith('/index.html')).sort((a, b) => a.length - b.length)[0];
    if (!index) return 'V ZIPu chybí index.html. Zabal obsah složky .nox/web z nox build web.';
    const prefix = index.slice(0, -'index.html'.length);
    const files = ok.filter((e) => e.name.startsWith(prefix));
    if (files.length > LIMITS.buildFiles) return `Build má víc než ${LIMITS.buildFiles} souborů.`;
    const total = files.reduce((n, e) => n + e.size, 0);
    if (total > LIMITS.buildUnzippedMB * MB) return `Rozbalený build má víc než ${LIMITS.buildUnzippedMB / 1024} GB.`;
    const wanted = new Set(files.map((e) => e.name));
    const version = Date.now().toString(36);
    const base = `builds/${projectId}/${version}/`;
    const obj = await env.BUCKET.get(zipKey);
    if (!obj) return 'Nahraný ZIP se nenašel, zkus to znovu.';
    let pending: Promise<unknown>[] = [], pendingBytes = 0, stored = 0, bytes = 0, fail = '';
    const uz = new Unzip((file) => {
      const keep = wanted.has(file.name);
      const chunks: Uint8Array[] = [];
      file.ondata = (err, data, final) => {
        if (err) { fail = `Soubor ${file.name} v ZIPu je poškozený.`; return; }
        if (!keep) return;
        chunks.push(data);
        if (!final) return;
        const len = chunks.reduce((n, c) => n + c.length, 0);
        const buf = chunks.length === 1 ? chunks[0] : new Uint8Array(len);
        if (chunks.length > 1) { let o = 0; for (const c of chunks) { buf.set(c, o); o += c.length; } }
        pending.push(env.BUCKET.put(base + file.name.slice(prefix.length), buf, { httpMetadata: { contentType: typeOf(file.name) } }));
        pendingBytes += len; bytes += len; stored++;
      };
      file.start();
    });
    uz.register(UnzipInflate);
    const reader = obj.body.getReader();
    for (;;) {
      const { done, value } = await reader.read();
      uz.push(done ? new Uint8Array(0) : value, done);
      if (fail) break;
      if (pending.length >= 16 || pendingBytes > 48 * MB) { await Promise.all(pending); pending = []; pendingBytes = 0; }
      if (done) break;
    }
    await Promise.all(pending);
    if (fail || !stored) { await deletePrefix(env, base); return fail || 'ZIP je prázdný.'; }
    const old = await env.DB.prepare('SELECT build_version FROM projects WHERE id = ?').bind(projectId).first<{ build_version: string | null }>();
    await env.DB.prepare("UPDATE projects SET build_version = ?, build_files = ?, build_bytes = ?, build_at = datetime('now'), updated_at = datetime('now') WHERE id = ?")
      .bind(version, stored, bytes, projectId).run();
    if (old?.build_version) await deletePrefix(env, `builds/${projectId}/${old.build_version}/`);
    return { files: stored, bytes, version };
  } finally {
    await env.BUCKET.delete(zipKey);
  }
}

/** Web build that arrives in one request (form without JS, or curl PUT up to LIMITS.directMB). */
export async function storeBuild(env: Env, projectId: string, body: Blob | ReadableStream | Uint8Array, size: number): Promise<{ files: number; bytes: number; version: string } | string> {
  if (!size) return 'Soubor je prázdný.';
  if (size > LIMITS.directMB * MB) return `Jedním požadavkem jde nahrát nejvýš ${LIMITS.directMB} MB. Větší build nahraj po částech (web to dělá sám, agent podle návodu z get_build_upload_url).`;
  const key = `uploads/${projectId}/${Date.now().toString(36)}.zip`;
  await env.BUCKET.put(key, fixed(body, size));
  return extractBuild(env, projectId, key, size);
}

function fixed(body: Blob | ReadableStream | Uint8Array, size: number): Blob | ReadableStream | Uint8Array {
  if (!(body instanceof ReadableStream)) return body;
  const f = new FixedLengthStream(size);
  body.pipeTo(f.writable).catch(() => {});
  return f.readable;
}

export async function storeCover(env: Env, projectId: string, data: Uint8Array, contentType: string): Promise<string | null> {
  if (data.byteLength > LIMITS.coverMB * 1024 * 1024) return `Obrázek je větší než ${LIMITS.coverMB} MB.`;
  const ext = ({ 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp', 'image/gif': 'gif' } as Record<string, string>)[contentType.split(';')[0].trim()];
  if (!ext) return 'Obrázek musí být PNG, JPG, WebP nebo GIF.';
  const key = `covers/${projectId}/${Date.now().toString(36)}.${ext}`;
  await env.BUCKET.put(key, data, { httpMetadata: { contentType: typeOf(key) } });
  const old = await env.DB.prepare('SELECT cover_key FROM projects WHERE id = ?').bind(projectId).first<{ cover_key: string | null }>();
  await env.DB.prepare("UPDATE projects SET cover_key = ?, updated_at = datetime('now') WHERE id = ?").bind(key, projectId).run();
  if (old?.cover_key) await env.BUCKET.delete(old.cover_key);
  return null;
}

const slug = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'hra';

function sniffVideo(head: Uint8Array): string | null {
  if (head[0] === 0x1a && head[1] === 0x45 && head[2] === 0xdf && head[3] === 0xa3) return 'webm';
  if (String.fromCharCode(...head.slice(4, 8)) === 'ftyp') return String.fromCharCode(...head.slice(8, 12)) === 'qt  ' ? 'mov' : 'mp4';
  return null;
}

const isZip = (h: Uint8Array) => h[0] === 0x50 && h[1] === 0x4b;
const isPdf = (h: Uint8Array) => String.fromCharCode(...h.slice(0, 4)) === '%PDF';

/** File extension from the name the uploader gave, or from the first bytes when there is no usable name. */
export function extFor(kind: MediaKind, name: string, head?: Uint8Array): string | null {
  const ext = (name.includes('.') ? name.split('.').pop() || '' : '').toLowerCase();
  if (FILES[kind].exts[ext]) return ext;
  if (!head) return Object.keys(FILES[kind].exts).length === 1 ? Object.keys(FILES[kind].exts)[0] : null;
  if (kind === 'video') return sniffVideo(head);
  if (kind === 'deck') return isPdf(head) ? 'pdf' : isZip(head) ? 'pptx' : null;
  return isZip(head) ? Object.keys(FILES[kind].exts)[0] : null;
}

function headFits(kind: MediaKind, ext: string, head: Uint8Array): boolean {
  if (kind === 'video') return !!sniffVideo(head);
  if (kind === 'deck' && ext === 'pdf') return isPdf(head);
  return isZip(head);
}

export function mediaMeta(kind: MediaKind, ext: string, title: string): R2HTTPMetadata {
  const inline = FILES[kind].inline?.includes(ext);
  return { contentType: FILES[kind].exts[ext], ...(inline ? {} : { contentDisposition: `attachment; filename="${slug(title)}.${ext}"` }) };
}

export const mediaKey = (kind: MediaKind, projectId: string, ext: string) => `${FILES[kind].dir}/${projectId}/${Date.now().toString(36)}.${ext}`;

/** Checks a finished upload already at its final key and makes it the project's current file (the previous one is deleted). */
export async function finishMedia(env: Env, projectId: string, kind: MediaKind, key: string, size: number): Promise<{ bytes: number } | string> {
  const ext = key.split('.').pop() || '';
  const headObj = await env.BUCKET.get(key, { range: { offset: 0, length: 12 } });
  const head = headObj ? new Uint8Array(await headObj.arrayBuffer()) : new Uint8Array();
  if (!headFits(kind, ext, head)) { await env.BUCKET.delete(key); return FILES[kind].bad; }
  const p = await projectById(env, projectId);
  if (!p) { await env.BUCKET.delete(key); return 'Projekt neexistuje.'; }
  await env.DB.prepare(`UPDATE projects SET ${kind}_key = ?, ${kind}_bytes = ?, updated_at = datetime('now') WHERE id = ?`).bind(key, size, projectId).run();
  const old = p[`${kind}_key`];
  if (old && old !== key) await env.BUCKET.delete(old);
  return { bytes: size };
}

/** A file that arrives in one request (form without JS, or curl PUT up to LIMITS.directMB). */
export async function storeMedia(env: Env, projectId: string, kind: MediaKind, body: Blob | ReadableStream, size: number, name = ''): Promise<{ bytes: number } | string> {
  if (!size) return 'Soubor je prázdný.';
  if (size > LIMITS.directMB * MB) return `Jedním požadavkem jde nahrát nejvýš ${LIMITS.directMB} MB. Větší soubor (do ${LIMITS.uploadMB / 1024} GB) nahraj po částech: web to dělá sám, agent podle návodu z get_${kind}_upload_url.`;
  const p = await projectById(env, projectId);
  if (!p) return 'Projekt neexistuje.';
  const tmp = `uploads/${projectId}/${Date.now().toString(36)}.upload`;
  await env.BUCKET.put(tmp, fixed(body, size));
  const headObj = await env.BUCKET.get(tmp, { range: { offset: 0, length: 12 } });
  const head = headObj ? new Uint8Array(await headObj.arrayBuffer()) : new Uint8Array();
  const ext = extFor(kind, name, head);
  if (!ext || !headFits(kind, ext, head)) { await env.BUCKET.delete(tmp); return FILES[kind].bad; }
  const key = mediaKey(kind, projectId, ext);
  const obj = await env.BUCKET.get(tmp);
  if (!obj) return 'Nahrání selhalo, zkus to znovu.';
  await env.BUCKET.put(key, fixed(obj.body, size), { httpMetadata: mediaMeta(kind, ext, p.title) });
  await env.BUCKET.delete(tmp);
  return finishMedia(env, projectId, kind, key, size);
}

export async function removeMedia(env: Env, projectId: string, kind: MediaKind): Promise<void> {
  const p = await projectById(env, projectId);
  const old = p?.[`${kind}_key`];
  await env.DB.prepare(`UPDATE projects SET ${kind}_key = NULL, ${kind}_bytes = 0, updated_at = datetime('now') WHERE id = ?`).bind(projectId).run();
  if (old) await env.BUCKET.delete(old);
}

async function deletePrefix(env: Env, prefix: string): Promise<void> {
  let cursor: string | undefined;
  do {
    const list = await env.BUCKET.list({ prefix, cursor, limit: 1000 });
    if (list.objects.length) await env.BUCKET.delete(list.objects.map((o) => o.key));
    cursor = list.truncated ? list.cursor : undefined;
  } while (cursor);
}

export const playUrl = (env: Env, p: Pick<Project, 'id' | 'build_version'>) => (p.build_version ? `${env.PLAY_ORIGIN}/builds/${p.id}/${p.build_version}/index.html` : '');
export const coverUrl = (env: Env, p: Pick<Project, 'cover_key'>) => (p.cover_key ? `${env.PLAY_ORIGIN}/${p.cover_key}` : '');
export const videoFileUrl = (env: Env, p: Pick<Project, 'video_key'>) => (p.video_key ? `${env.PLAY_ORIGIN}/${p.video_key}` : '');
export const apkFileUrl = (env: Env, p: Pick<Project, 'apk_key'>) => (p.apk_key ? `${env.PLAY_ORIGIN}/${p.apk_key}` : '');
export const mediaUrl = (env: Env, key: string | null) => (key ? `${env.PLAY_ORIGIN}/${key}` : '');

export type UploadKind = 'build' | 'cover' | MediaKind;

export async function createUploadToken(env: Env, user: User, kind: UploadKind, id?: string): Promise<{ url: string; expires_at: string } | string> {
  const p = await projectOf(env, user.id, id);
  if (!p) return 'Vyber svou hru v Moje projekty. V MCP zadej project_id z my_project.';
  const block = await editBlock(env, user, 'upload');
  if (block) return block;
  const token = secretToken('up_');
  const exp = Date.now() + UPLOAD_HOURS * 3600 * 1000;
  await env.DB.batch([
    env.DB.prepare('DELETE FROM upload_tokens WHERE expires_at < ?').bind(Date.now()),
    env.DB.prepare('INSERT INTO upload_tokens (token_hash, project_id, user_id, kind, expires_at) VALUES (?, ?, ?, ?, ?)').bind(await sha256(token), p.id, user.id, kind, exp),
  ]);
  return { url: `${env.PUBLIC_URL}/upload/${kind}/${token}`, expires_at: new Date(exp).toISOString() };
}

interface TokenRow { hash: string; project_id: string; expires_at: number; mp_id: string | null; mp_key: string | null; mp_size: number | null; user: User }

async function tokenRow(env: Env, token: string, kind: string): Promise<TokenRow | null> {
  const hash = await sha256(token);
  const row = await env.DB.prepare('SELECT t.project_id, t.expires_at, t.mp_id, t.mp_key, t.mp_size, u.id, u.username, u.name, u.is_admin FROM upload_tokens t JOIN users u ON u.id = t.user_id JOIN members m ON m.user_id = t.user_id AND m.project_id = t.project_id WHERE t.token_hash = ? AND t.kind = ?')
    .bind(hash, kind).first<{ project_id: string; expires_at: number; mp_id: string | null; mp_key: string | null; mp_size: number | null } & User>();
  if (!row || row.expires_at < Date.now()) return null;
  return { hash, project_id: row.project_id, expires_at: row.expires_at, mp_id: row.mp_id, mp_key: row.mp_key, mp_size: row.mp_size, user: { id: row.id, username: row.username, name: row.name, is_admin: row.is_admin } };
}

/** One-shot upload: the token is spent by the first request. */
export async function consumeUploadToken(env: Env, token: string, kind: string): Promise<{ project_id: string; user: User } | null> {
  const row = await tokenRow(env, token, kind);
  if (!row || row.mp_id) return null;
  const used = await env.DB.prepare('DELETE FROM upload_tokens WHERE token_hash = ? AND mp_id IS NULL').bind(row.hash).run();
  if (!used.meta.changes) return null;
  return { project_id: row.project_id, user: row.user };
}

const BAD_TOKEN = 'Adresa pro nahrání neplatí, vypršela nebo už byla použitá. Vyžádej si novou.';

/** Multipart step 1: opens an R2 multipart upload for a file up to LIMITS.uploadMB. Deadline is checked here; parts of an upload started in time are accepted. */
export async function startMultipart(env: Env, token: string, kind: UploadKind, name: string, size: number): Promise<{ part_size: number; parts: number } | string> {
  if (kind === 'cover') return 'Obrázek nahraj jedním požadavkem.';
  const row = await tokenRow(env, token, kind);
  if (!row) return BAD_TOKEN;
  const block = await editBlock(env, row.user, 'upload');
  if (block) return block;
  if (!Number.isFinite(size) || size <= 0) return 'Pošli velikost souboru v bajtech (size).';
  if (size > LIMITS.uploadMB * MB) return `Soubor je větší než ${LIMITS.uploadMB / 1024} GB.`;
  const partSize = LIMITS.partMB * MB;
  const parts = Math.ceil(size / partSize);
  if (row.mp_id) return { part_size: partSize, parts };
  const p = await projectById(env, row.project_id);
  if (!p) return 'Projekt neexistuje.';
  let key: string, meta: R2HTTPMetadata;
  if (kind === 'build') {
    key = `uploads/${p.id}/${Date.now().toString(36)}.zip`; meta = { contentType: 'application/zip' };
  } else {
    const ext = extFor(kind, name);
    if (!ext) return FILES[kind].bad;
    key = mediaKey(kind, p.id, ext); meta = mediaMeta(kind, ext, p.title);
  }
  const mp = await env.BUCKET.createMultipartUpload(key, { httpMetadata: meta });
  const set = await env.DB.prepare('UPDATE upload_tokens SET mp_id = ?, mp_key = ?, mp_size = ? WHERE token_hash = ? AND mp_id IS NULL').bind(mp.uploadId, key, size, row.hash).run();
  if (!set.meta.changes) { await mp.abort(); return BAD_TOKEN; }
  return { part_size: partSize, parts };
}

/** Multipart step 2: one part (all parts except the last have exactly part_size bytes). */
export async function uploadPart(env: Env, token: string, kind: UploadKind, n: number, body: ReadableStream | Uint8Array, size: number): Promise<{ part: number; bytes: number } | string> {
  const row = await tokenRow(env, token, kind);
  if (!row || !row.mp_id || !row.mp_key) return row ? 'Nejdřív zavolej /start.' : BAD_TOKEN;
  const parts = Math.ceil((row.mp_size || 0) / (LIMITS.partMB * MB));
  if (!Number.isInteger(n) || n < 1 || n > parts) return `Číslo části musí být 1 až ${parts}.`;
  const expected = n < parts ? LIMITS.partMB * MB : (row.mp_size || 0) - (parts - 1) * LIMITS.partMB * MB;
  if (size !== expected) return `Část ${n} má mít ${expected} bajtů, přišlo ${size}.`;
  const up = env.BUCKET.resumeMultipartUpload(row.mp_key, row.mp_id);
  const part = await up.uploadPart(n, fixed(body, size) as ReadableStream);
  await env.DB.prepare('INSERT INTO upload_parts (token_hash, part, etag, bytes) VALUES (?, ?, ?, ?) ON CONFLICT(token_hash, part) DO UPDATE SET etag = excluded.etag, bytes = excluded.bytes')
    .bind(row.hash, n, part.etag, size).run();
  return { part: n, bytes: size };
}

/** Multipart step 3: joins the parts, then unpacks the web build or checks and publishes the file. Spends the token. */
export async function completeMultipart(env: Env, token: string, kind: UploadKind): Promise<{ project_id: string; build?: { files: number; bytes: number; version: string }; media?: { bytes: number } } | string> {
  const row = await tokenRow(env, token, kind);
  if (!row || !row.mp_id || !row.mp_key) return row ? 'Nejdřív zavolej /start.' : BAD_TOKEN;
  const got = (await env.DB.prepare('SELECT part, etag, bytes FROM upload_parts WHERE token_hash = ? ORDER BY part').bind(row.hash).all<{ part: number; etag: string; bytes: number }>()).results;
  const parts = Math.ceil((row.mp_size || 0) / (LIMITS.partMB * MB));
  const missing = Array.from({ length: parts }, (_, i) => i + 1).filter((n) => !got.some((g) => g.part === n));
  if (missing.length) return `Chybí části ${missing.slice(0, 10).join(', ')}${missing.length > 10 ? '…' : ''}.`;
  const used = await env.DB.batch([
    env.DB.prepare('DELETE FROM upload_parts WHERE token_hash = ?').bind(row.hash),
    env.DB.prepare('DELETE FROM upload_tokens WHERE token_hash = ?').bind(row.hash),
  ]);
  if (!used[1].meta.changes) return BAD_TOKEN;
  const up = env.BUCKET.resumeMultipartUpload(row.mp_key, row.mp_id);
  await up.complete(got.map((g) => ({ partNumber: g.part, etag: g.etag })));
  const size = got.reduce((n, g) => n + g.bytes, 0);
  if (kind === 'build') {
    const r = await extractBuild(env, row.project_id, row.mp_key, size);
    return typeof r === 'string' ? r : { project_id: row.project_id, build: r };
  }
  const r = await finishMedia(env, row.project_id, kind as MediaKind, row.mp_key, size);
  return typeof r === 'string' ? r : { project_id: row.project_id, media: r };
}

export interface GalleryItem extends Project { members: string; votable: number }

export async function gallery(env: Env): Promise<GalleryItem[]> {
  const r = await env.DB.prepare(
    `SELECT p.*, (SELECT GROUP_CONCAT(u.name, ', ') FROM members m JOIN users u ON u.id = m.user_id WHERE m.project_id = p.id) AS members,
     ${HAS_ENTRY()} AS votable
     FROM projects p ORDER BY p.title COLLATE NOCASE`,
  ).all<GalleryItem>();
  return r.results;
}

export async function myVotes(env: Env, userId: string): Promise<Record<number, string>> {
  const r = await env.DB.prepare('SELECT points, project_id FROM votes WHERE voter_id = ?').bind(userId).all<{ points: number; project_id: string }>();
  return Object.fromEntries(r.results.map((v) => [v.points, v.project_id]));
}

export async function myCategoryVotes(env: Env, userId: string): Promise<Partial<Record<Category, string>>> {
  const r = await env.DB.prepare('SELECT category, project_id FROM category_votes WHERE voter_id = ?').bind(userId).all<{ category: Category; project_id: string }>();
  return Object.fromEntries(r.results.map((v) => [v.category, v.project_id]));
}

export async function castVotes(env: Env, user: User, picks: Record<number, string>, cats: Partial<Record<Category, string>> = {}): Promise<string | null> {
  if ((await getPhase(env)) !== 'hlasovani') return 'Hlasování teď neběží.';
  const mine = new Set((await projectsOf(env, user.id)).map(p => p.id));
  const options = (await gallery(env)).filter((p) => p.votable && !mine.has(p.id)).map((p) => p.id);
  const need = Math.min(3, options.length);
  if (!need) return 'Zatím není pro co hlasovat.';
  const points = [3, 2, 1].slice(0, need);
  const ids = points.map((pt) => picks[pt]);
  if (ids.some((x) => !x)) return need === 3 ? 'Vyber tři hry: za 3, 2 a 1 bod.' : `Vyber ${need === 1 ? 'hru' : 'dvě hry'} (víc jich v hlasování není).`;
  if (new Set(ids).size !== ids.length) return 'Každý bod musí jít jiné hře.';
  if (ids.some(id => mine.has(id))) return 'Pro vlastní hru hlasovat nejde.';
  if (ids.some((id) => !options.includes(id))) return 'Některá z vybraných her v hlasování není.';
  const missing = CATEGORIES.filter((c) => !cats[c.id]);
  if (missing.length) return `Vyber hru i v kategorii ${missing.map((c) => c.label.toLowerCase()).join(', ')}.`;
  if (CATEGORIES.some((c) => !options.includes(cats[c.id]!))) return Object.values(cats).some(id => mine.has(id)) ? 'V kategoriích nejde hlasovat pro vlastní hru.' : 'Některá hra v kategoriích v hlasování není.';
  await env.DB.batch([
    env.DB.prepare('DELETE FROM votes WHERE voter_id = ?').bind(user.id),
    env.DB.prepare('DELETE FROM category_votes WHERE voter_id = ?').bind(user.id),
    ...points.map((pt) => env.DB.prepare('INSERT INTO votes (voter_id, project_id, points) VALUES (?, ?, ?)').bind(user.id, picks[pt], pt)),
    ...CATEGORIES.map((c) => env.DB.prepare('INSERT INTO category_votes (voter_id, category, project_id) VALUES (?, ?, ?)').bind(user.id, c.id, cats[c.id])),
  ]);
  return null;
}

export interface Result { id: string; title: string; members: string; points: number; firsts: number; voters: number; eligible: number; avg: number; rating: number }

/** Overall rating per game (sum of the 10 category averages, 0 to 100, own team excluded). Breaks ties in points and categories. */
export async function ratingTotals(env: Env): Promise<Map<string, number>> {
  const r = await env.DB.prepare(
    `SELECT r.project_id, r.category, AVG(r.score) AS avg FROM ratings r
     WHERE NOT EXISTS (SELECT 1 FROM members m WHERE m.user_id = r.voter_id AND m.project_id = r.project_id) GROUP BY r.project_id, r.category`,
  ).all<{ project_id: string; category: string; avg: number }>();
  const out = new Map<string, number>();
  for (const x of r.results) if (RATING_CATS.some((c) => c.id === x.category)) out.set(x.project_id, (out.get(x.project_id) || 0) + x.avg);
  return out;
}

/** Voters who cast a ballot and are not on the game's team: the people who could vote for it. */
const ELIGIBLE = (table: string) => `(SELECT COUNT(DISTINCT x.voter_id) FROM ${table} x WHERE x.voter_id NOT IN (SELECT mm.user_id FROM members mm WHERE mm.project_id = p.id))`;

/** Ranking by average points per eligible voter, so a 3-person team (3 fewer possible voters) is not handicapped against a solo entry. */
export async function results(env: Env): Promise<{ rows: Result[]; voters: number }> {
  const r = await env.DB.prepare(
    `SELECT p.id, p.title, (SELECT GROUP_CONCAT(u.name, ', ') FROM members m JOIN users u ON u.id = m.user_id WHERE m.project_id = p.id) AS members,
     COALESCE(SUM(v.points), 0) AS points, COALESCE(SUM(v.points = 3), 0) AS firsts, COUNT(v.voter_id) AS voters, ${ELIGIBLE('votes')} AS eligible
     FROM projects p LEFT JOIN votes v ON v.project_id = p.id
       AND NOT EXISTS (SELECT 1 FROM members m WHERE m.user_id = v.voter_id AND m.project_id = p.id)
     WHERE ${HAS_ENTRY()}
     GROUP BY p.id`,
  ).all<Omit<Result, 'avg' | 'rating'>>();
  const ratings = await ratingTotals(env);
  const rows = r.results.map((x) => ({ ...x, avg: x.eligible ? x.points / x.eligible : 0, rating: ratings.get(x.id) || 0 }));
  rows.sort((a, b) => b.avg - a.avg || b.rating - a.rating || b.points - a.points || b.firsts - a.firsts || a.title.localeCompare(b.title, 'cs'));
  const v = await env.DB.prepare('SELECT COUNT(DISTINCT voter_id) AS n FROM votes').first<{ n: number }>();
  return { rows, voters: v?.n || 0 };
}

export interface CategoryResult { category: Category; label: string; leaders: { id: string; title: string; members: string; votes: number; eligible: number; share: number; rating: number }[]; total: number }

/** Winner(s) per category by share of votes from eligible voters (same fairness rule as the points), then overall rating; full ties listed together. */
export async function categoryResults(env: Env): Promise<CategoryResult[]> {
  const r = await env.DB.prepare(
    `SELECT cv.category, p.id, p.title, (SELECT GROUP_CONCAT(u.name, ', ') FROM members m JOIN users u ON u.id = m.user_id WHERE m.project_id = p.id) AS members,
     COUNT(*) AS votes, ${ELIGIBLE('category_votes')} AS eligible
     FROM category_votes cv JOIN projects p ON p.id = cv.project_id WHERE NOT EXISTS (SELECT 1 FROM members m WHERE m.user_id = cv.voter_id AND m.project_id = p.id) GROUP BY cv.category, p.id`,
  ).all<{ category: Category; id: string; title: string; members: string; votes: number; eligible: number }>();
  const ratings = await ratingTotals(env);
  const all = r.results.map((x) => ({ ...x, share: x.eligible ? x.votes / x.eligible : 0, rating: ratings.get(x.id) || 0 }));
  const eq = (a: number, b: number) => Math.abs(a - b) < 1e-9;
  return CATEGORIES.map((c) => {
    const rows = all.filter((x) => x.category === c.id).sort((a, b) => b.share - a.share || b.rating - a.rating || b.votes - a.votes);
    const top = rows[0];
    // equal share goes to the better overall rating; only an equal rating too stays a tie
    return { category: c.id, label: c.label, leaders: top && top.share > 0 ? rows.filter((x) => eq(x.share, top.share) && eq(x.rating, top.rating)) : [], total: rows.reduce((n, x) => n + x.votes, 0) };
  });
}

export async function getJirkaPrize(env: Env): Promise<Project | null> {
  const row = await env.DB.prepare("SELECT value FROM settings WHERE key = 'jirka_prize'").first<{ value: string }>();
  return row?.value ? projectById(env, row.value) : null;
}

export async function setJirkaPrize(env: Env, projectId: string): Promise<void> {
  if (!projectId) { await env.DB.prepare("DELETE FROM settings WHERE key = 'jirka_prize'").run(); return; }
  await env.DB.prepare("INSERT INTO settings (key, value) VALUES ('jirka_prize', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value").bind(projectId).run();
}

/* ---------- ratings: 10 categories, 1-10 each, total 10-100, leaderboard only ---------- */

export async function myRatings(env: Env, userId: string): Promise<Record<string, Record<string, number>>> {
  const r = await env.DB.prepare('SELECT project_id, category, score FROM ratings WHERE voter_id = ?').bind(userId).all<{ project_id: string; category: string; score: number }>();
  const out: Record<string, Record<string, number>> = {};
  for (const x of r.results) (out[x.project_id] ||= {})[x.category] = x.score;
  return out;
}

export async function rateGame(env: Env, user: User, projectId: string, scores: Record<string, unknown>): Promise<string | null> {
  if ((await getPhase(env)) !== 'hlasovani') return 'Hodnocení teď neběží, otevře se s hlasováním.';
  if ((await projectsOf(env, user.id)).some((p) => p.id === projectId)) return 'Vlastní hru hodnotit nejde.';
  const game = (await gallery(env)).find((p) => p.id === projectId);
  if (!game || !game.votable) return 'Tahle hra v hodnocení není.';
  const vals = RATING_CATS.map((c) => Number(scores[c.id]));
  const miss = RATING_CATS.filter((_, i) => !Number.isInteger(vals[i]) || vals[i] < 1 || vals[i] > 10);
  if (miss.length) return `Ohodnoť 1 až 10 všech deset kategorií. Chybí: ${miss.map((c) => c.label).join(', ')}.`;
  await env.DB.batch([
    env.DB.prepare('DELETE FROM ratings WHERE voter_id = ? AND project_id = ?').bind(user.id, projectId),
    ...RATING_CATS.map((c, i) => env.DB.prepare('INSERT INTO ratings (voter_id, project_id, category, score) VALUES (?, ?, ?, ?)').bind(user.id, projectId, c.id, vals[i])),
  ]);
  return null;
}

export interface RatingRow { id: string; title: string; members: string; raters: number; total: number; cats: Record<string, number> }

/** Every votable game with its average total (sum of the 10 category averages, 10-100); unrated games last. Own-team ratings never count. */
export async function ratingBoard(env: Env): Promise<{ rows: RatingRow[]; raters: number }> {
  const r = await env.DB.prepare(
    `SELECT r.project_id, r.category, AVG(r.score) AS avg, COUNT(DISTINCT r.voter_id) AS n FROM ratings r
     WHERE NOT EXISTS (SELECT 1 FROM members m WHERE m.user_id = r.voter_id AND m.project_id = r.project_id) GROUP BY r.project_id, r.category`,
  ).all<{ project_id: string; category: string; avg: number; n: number }>();
  const games = (await gallery(env)).filter((g) => g.votable);
  const rows = games.map((g) => {
    const mine = r.results.filter((x) => x.project_id === g.id);
    const cats = Object.fromEntries(mine.map((x) => [x.category, x.avg]));
    const raters = mine.reduce((n, x) => Math.max(n, x.n), 0);
    return { id: g.id, title: g.title, members: g.members || '', raters, cats, total: raters ? RATING_CATS.reduce((n, c) => n + (cats[c.id] || 0), 0) : 0 };
  });
  rows.sort((a, b) => b.total - a.total || b.raters - a.raters || a.title.localeCompare(b.title, 'cs'));
  const v = await env.DB.prepare('SELECT COUNT(DISTINCT voter_id) AS n FROM ratings').first<{ n: number }>();
  return { rows, raters: v?.n || 0 };
}

/* ---------- comments on games ---------- */

export interface Comment { id: string; user_id: string; name: string; body: string; created_at: string }
export const COMMENT_MAX = 2000;

export async function commentsOf(env: Env, projectId: string): Promise<Comment[]> {
  const r = await env.DB.prepare(
    'SELECT c.id, c.user_id, u.name, c.body, c.created_at FROM comments c JOIN users u ON u.id = c.user_id WHERE c.project_id = ? ORDER BY c.created_at, c.rowid',
  ).bind(projectId).all<Comment>();
  return r.results;
}

export async function addComment(env: Env, user: User, projectId: string, body: unknown): Promise<string | null> {
  const text = cleanText(body, COMMENT_MAX + 1);
  if (!text) return 'Komentář je prázdný.';
  if (text.length > COMMENT_MAX) return `Komentář může mít nejvýš ${COMMENT_MAX} znaků.`;
  if (!(await projectById(env, projectId))) return 'Hra neexistuje.';
  await env.DB.prepare('INSERT INTO comments (id, project_id, user_id, body) VALUES (?, ?, ?, ?)').bind(randomId(12), projectId, user.id, text).run();
  return null;
}

export async function deleteComment(env: Env, user: User, commentId: string): Promise<boolean> {
  const r = user.is_admin
    ? await env.DB.prepare('DELETE FROM comments WHERE id = ?').bind(commentId).run()
    : await env.DB.prepare('DELETE FROM comments WHERE id = ? AND user_id = ?').bind(commentId, user.id).run();
  return r.meta.changes > 0;
}
