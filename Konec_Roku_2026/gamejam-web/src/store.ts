import { unzipSync } from 'fflate';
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

// videoMB/apkMB stay under the Workers request body limit (100 MB)
export const LIMITS = { teamSize: 3, buildZipMB: 80, buildFiles: 3000, buildUnzippedMB: 200, coverMB: 4, videoMB: 95, apkMB: 95, onepager: 8000, title: 80 };

export const CATEGORIES: { id: Category; label: string }[] = [
  // ids stay as created in migration 0002; labels follow the printed award cards
  { id: 'potencial', label: 'Best Concept' },
  { id: 'hratelnost', label: 'Best Gameplay' },
  { id: 'vizual', label: 'Best Execution' },
];
export type Category = 'vizual' | 'hratelnost' | 'potencial';
export type MediaKind = 'video' | 'apk';

export interface Project {
  id: string; title: string; theme: string; onepager: string; apk_url: string; video_url: string; team_code: string; owner_id: string;
  build_version: string | null; build_files: number; build_bytes: number; build_at: string | null; cover_key: string | null; created_at: string; updated_at: string;
  video_key: string | null; video_bytes: number; apk_key: string | null; apk_bytes: number;
}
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
  if (phase === 'uzavreno' || phase === 'hlasovani' || phase === 'vysledky' || deadlinePassed(env)) return 'Odevzdání je uzavřené (uzávěrka byla ve čt 17. 12. v 18:00).';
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
    for (const prefix of ['builds','covers','videos','apks']) await deletePrefix(env, `${prefix}/${p.id}/`);
  }
  return null;
}

export interface SubmissionPatch { title?: unknown; theme?: unknown; onepager?: unknown; apk_url?: unknown; video_url?: unknown }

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
  };
  await env.DB.prepare("UPDATE projects SET title = ?, theme = ?, onepager = ?, apk_url = ?, video_url = ?, updated_at = datetime('now') WHERE id = ?")
    .bind(next.title, next.theme, next.onepager, next.apk_url, next.video_url, p.id).run();
  return (await projectById(env, p.id))!;
}

const TYPES: Record<string, string> = {
  html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', mjs: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8',
  json: 'application/json', wasm: 'application/wasm', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif',
  svg: 'image/svg+xml', ico: 'image/x-icon', mp3: 'audio/mpeg', ogg: 'audio/ogg', wav: 'audio/wav', mp4: 'video/mp4', webm: 'video/webm',
  ttf: 'font/ttf', otf: 'font/otf', woff: 'font/woff', woff2: 'font/woff2', txt: 'text/plain; charset=utf-8', bin: 'application/octet-stream', glb: 'model/gltf-binary',
};
export const typeOf = (path: string) => TYPES[path.split('.').pop()?.toLowerCase() || ''] || 'application/octet-stream';

/** Unzips a NoxEngine web build (the .nox/web folder) and stores it as the project's current build. */
export async function storeBuild(env: Env, projectId: string, zip: Uint8Array): Promise<{ files: number; bytes: number; version: string } | string> {
  if (zip.byteLength > LIMITS.buildZipMB * 1024 * 1024) return `ZIP je větší než ${LIMITS.buildZipMB} MB.`;
  if (zip[0] !== 0x50 || zip[1] !== 0x4b) return 'Soubor není ZIP. Zabal obsah složky .nox/web (index.html a pkg/).';
  let entries: Record<string, Uint8Array>;
  try {
    entries = unzipSync(zip);
  } catch {
    return 'ZIP nejde rozbalit. Zkus ho zabalit znovu (zip -r build.zip .).';
  }
  const paths = Object.keys(entries).filter((p) => !p.endsWith('/') && !p.includes('__MACOSX') && !p.endsWith('.DS_Store') && !p.split('/').includes('..'));
  const index = paths.filter((p) => p === 'index.html' || p.endsWith('/index.html')).sort((a, b) => a.length - b.length)[0];
  if (!index) return 'V ZIPu chybí index.html. Zabal obsah složky .nox/web z nox build web.';
  const prefix = index.slice(0, -'index.html'.length);
  const files = paths.filter((p) => p.startsWith(prefix));
  if (files.length > LIMITS.buildFiles) return `Build má víc než ${LIMITS.buildFiles} souborů.`;
  const bytes = files.reduce((n, p) => n + entries[p].byteLength, 0);
  if (bytes > LIMITS.buildUnzippedMB * 1024 * 1024) return `Rozbalený build má víc než ${LIMITS.buildUnzippedMB} MB.`;
  const version = Date.now().toString(36);
  const base = `builds/${projectId}/${version}/`;
  for (let i = 0; i < files.length; i += 20) {
    await Promise.all(files.slice(i, i + 20).map((p) => env.BUCKET.put(base + p.slice(prefix.length), entries[p], { httpMetadata: { contentType: typeOf(p) } })));
  }
  const old = await env.DB.prepare('SELECT build_version FROM projects WHERE id = ?').bind(projectId).first<{ build_version: string | null }>();
  await env.DB.prepare("UPDATE projects SET build_version = ?, build_files = ?, build_bytes = ?, build_at = datetime('now'), updated_at = datetime('now') WHERE id = ?")
    .bind(version, files.length, bytes, projectId).run();
  if (old?.build_version) await deletePrefix(env, `builds/${projectId}/${old.build_version}/`);
  return { files: files.length, bytes, version };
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

function sniffVideo(head: Uint8Array): { ext: string; type: string } | null {
  if (head[0] === 0x1a && head[1] === 0x45 && head[2] === 0xdf && head[3] === 0xa3) return { ext: 'webm', type: 'video/webm' };
  if (String.fromCharCode(...head.slice(4, 8)) === 'ftyp') {
    return String.fromCharCode(...head.slice(8, 12)) === 'qt  ' ? { ext: 'mov', type: 'video/quicktime' } : { ext: 'mp4', type: 'video/mp4' };
  }
  return null;
}

/** Stores an uploaded video (MP4, WebM, MOV) or Android APK for the project; replaces the previous one. */
export async function storeMedia(env: Env, projectId: string, kind: MediaKind, body: Blob | ReadableStream, size: number): Promise<{ bytes: number } | string> {
  const limit = kind === 'video' ? LIMITS.videoMB : LIMITS.apkMB;
  if (!size) return 'Soubor je prázdný.';
  if (size > limit * 1024 * 1024) return `Soubor je větší než ${limit} MB.${kind === 'video' ? ' Zkrať nebo zmenši video (stačí 720p).' : ''}`;
  const p = await projectById(env, projectId);
  if (!p) return 'Projekt neexistuje.';
  const tmp = `${kind}s/${projectId}/${Date.now().toString(36)}.upload`;
  let stream: Blob | ReadableStream = body;
  if (!(body instanceof Blob)) {
    const fixed = new FixedLengthStream(size);
    body.pipeTo(fixed.writable).catch(() => {});
    stream = fixed.readable;
  }
  await env.BUCKET.put(tmp, stream as ReadableStream);
  const headObj = await env.BUCKET.get(tmp, { range: { offset: 0, length: 12 } });
  const head = headObj ? new Uint8Array(await headObj.arrayBuffer()) : new Uint8Array();
  const fmt = kind === 'video' ? sniffVideo(head) : head[0] === 0x50 && head[1] === 0x4b ? { ext: 'apk', type: 'application/vnd.android.package-archive' } : null;
  if (!fmt) {
    await env.BUCKET.delete(tmp);
    return kind === 'video' ? 'Video musí být MP4, WebM nebo MOV.' : 'Soubor není APK (Android balíček).';
  }
  const key = tmp.replace(/\.upload$/, `.${fmt.ext}`);
  const obj = await env.BUCKET.get(tmp);
  if (!obj) return 'Nahrání selhalo, zkus to znovu.';
  await env.BUCKET.put(key, obj.body, {
    httpMetadata: { contentType: fmt.type, ...(kind === 'apk' ? { contentDisposition: `attachment; filename="${slug(p.title)}.apk"` } : {}) },
  });
  await env.BUCKET.delete(tmp);
  const old = kind === 'video' ? p.video_key : p.apk_key;
  await env.DB.prepare(`UPDATE projects SET ${kind}_key = ?, ${kind}_bytes = ?, updated_at = datetime('now') WHERE id = ?`).bind(key, size, projectId).run();
  if (old) await env.BUCKET.delete(old);
  return { bytes: size };
}

export async function removeMedia(env: Env, projectId: string, kind: MediaKind): Promise<void> {
  const p = await projectById(env, projectId);
  const old = kind === 'video' ? p?.video_key : p?.apk_key;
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

export type UploadKind = 'build' | 'cover' | MediaKind;

export async function createUploadToken(env: Env, user: User, kind: UploadKind, id?: string): Promise<{ url: string; expires_at: string } | string> {
  const p = await projectOf(env, user.id, id);
  if (!p) return 'Vyber svou hru v Moje projekty. V MCP zadej project_id z my_project.';
  const block = await editBlock(env, user, 'upload');
  if (block) return block;
  const token = secretToken('up_');
  const exp = Date.now() + 30 * 60 * 1000;
  await env.DB.batch([
    env.DB.prepare('DELETE FROM upload_tokens WHERE expires_at < ?').bind(Date.now()),
    env.DB.prepare('INSERT INTO upload_tokens (token_hash, project_id, user_id, kind, expires_at) VALUES (?, ?, ?, ?, ?)').bind(await sha256(token), p.id, user.id, kind, exp),
  ]);
  return { url: `${env.PUBLIC_URL}/upload/${kind}/${token}`, expires_at: new Date(exp).toISOString() };
}

export async function consumeUploadToken(env: Env, token: string, kind: string): Promise<{ project_id: string; user: User } | null> {
  const row = await env.DB.prepare('SELECT t.project_id, t.expires_at, u.id, u.username, u.name, u.is_admin FROM upload_tokens t JOIN users u ON u.id = t.user_id JOIN members m ON m.user_id = t.user_id AND m.project_id = t.project_id WHERE t.token_hash = ? AND t.kind = ?')
    .bind(await sha256(token), kind).first<{ project_id: string; expires_at: number } & User>();
  if (!row || row.expires_at < Date.now()) return null;
  const used = await env.DB.prepare('DELETE FROM upload_tokens WHERE token_hash = ?').bind(await sha256(token)).run();
  if (!used.meta.changes) return null;
  return { project_id: row.project_id, user: { id: row.id, username: row.username, name: row.name, is_admin: row.is_admin } };
}

export interface GalleryItem extends Project { members: string; votable: number }

export async function gallery(env: Env): Promise<GalleryItem[]> {
  const r = await env.DB.prepare(
    `SELECT p.*, (SELECT GROUP_CONCAT(u.name, ', ') FROM members m JOIN users u ON u.id = m.user_id WHERE m.project_id = p.id) AS members,
     (p.build_version IS NOT NULL OR p.onepager <> '' OR p.video_key IS NOT NULL OR p.apk_key IS NOT NULL OR p.apk_url <> '' OR p.video_url <> '') AS votable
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

export interface Result { id: string; title: string; members: string; points: number; firsts: number; voters: number; eligible: number; avg: number }

/** Voters who cast a ballot and are not on the game's team: the people who could vote for it. */
const ELIGIBLE = (table: string) => `(SELECT COUNT(DISTINCT x.voter_id) FROM ${table} x WHERE x.voter_id NOT IN (SELECT mm.user_id FROM members mm WHERE mm.project_id = p.id))`;

/** Ranking by average points per eligible voter, so a 3-person team (3 fewer possible voters) is not handicapped against a solo entry. */
export async function results(env: Env): Promise<{ rows: Result[]; voters: number }> {
  const r = await env.DB.prepare(
    `SELECT p.id, p.title, (SELECT GROUP_CONCAT(u.name, ', ') FROM members m JOIN users u ON u.id = m.user_id WHERE m.project_id = p.id) AS members,
     COALESCE(SUM(v.points), 0) AS points, COALESCE(SUM(v.points = 3), 0) AS firsts, COUNT(v.voter_id) AS voters, ${ELIGIBLE('votes')} AS eligible
     FROM projects p LEFT JOIN votes v ON v.project_id = p.id
       AND NOT EXISTS (SELECT 1 FROM members m WHERE m.user_id = v.voter_id AND m.project_id = p.id)
     WHERE p.build_version IS NOT NULL OR p.onepager <> '' OR p.video_key IS NOT NULL OR p.apk_key IS NOT NULL OR p.apk_url <> '' OR p.video_url <> ''
     GROUP BY p.id`,
  ).all<Omit<Result, 'avg'>>();
  const rows = r.results.map((x) => ({ ...x, avg: x.eligible ? x.points / x.eligible : 0 }));
  rows.sort((a, b) => b.avg - a.avg || b.points - a.points || b.firsts - a.firsts || a.title.localeCompare(b.title, 'cs'));
  const v = await env.DB.prepare('SELECT COUNT(DISTINCT voter_id) AS n FROM votes').first<{ n: number }>();
  return { rows, voters: v?.n || 0 };
}

export interface CategoryResult { category: Category; label: string; leaders: { id: string; title: string; members: string; votes: number; eligible: number; share: number }[]; total: number }

/** Winner(s) per category by share of votes from eligible voters (same fairness rule as the points), ties listed together. */
export async function categoryResults(env: Env): Promise<CategoryResult[]> {
  const r = await env.DB.prepare(
    `SELECT cv.category, p.id, p.title, (SELECT GROUP_CONCAT(u.name, ', ') FROM members m JOIN users u ON u.id = m.user_id WHERE m.project_id = p.id) AS members,
     COUNT(*) AS votes, ${ELIGIBLE('category_votes')} AS eligible
     FROM category_votes cv JOIN projects p ON p.id = cv.project_id WHERE NOT EXISTS (SELECT 1 FROM members m WHERE m.user_id = cv.voter_id AND m.project_id = p.id) GROUP BY cv.category, p.id`,
  ).all<{ category: Category; id: string; title: string; members: string; votes: number; eligible: number }>();
  const all = r.results.map((x) => ({ ...x, share: x.eligible ? x.votes / x.eligible : 0 }));
  return CATEGORIES.map((c) => {
    const rows = all.filter((x) => x.category === c.id).sort((a, b) => b.share - a.share || b.votes - a.votes);
    const top = rows[0]?.share || 0;
    return { category: c.id, label: c.label, leaders: rows.filter((x) => top > 0 && Math.abs(x.share - top) < 1e-9), total: rows.reduce((n, x) => n + x.votes, 0) };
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
