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

export const LIMITS = { teamSize: 3, buildZipMB: 80, buildFiles: 3000, buildUnzippedMB: 200, coverMB: 4, onepager: 8000, title: 80 };

export interface Project {
  id: string; title: string; theme: string; onepager: string; apk_url: string; video_url: string; team_code: string; owner_id: string;
  build_version: string | null; build_files: number; build_bytes: number; build_at: string | null; cover_key: string | null; created_at: string; updated_at: string;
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

export async function projectOf(env: Env, userId: string): Promise<Project | null> {
  return env.DB.prepare('SELECT p.* FROM projects p JOIN members m ON m.project_id = p.id WHERE m.user_id = ?').bind(userId).first<Project>();
}

export async function projectById(env: Env, id: string): Promise<Project | null> {
  return env.DB.prepare('SELECT * FROM projects WHERE id = ?').bind(id).first<Project>();
}

export async function membersOf(env: Env, projectId: string): Promise<Member[]> {
  const r = await env.DB.prepare('SELECT u.id, u.name, u.username FROM members m JOIN users u ON u.id = m.user_id WHERE m.project_id = ? ORDER BY m.joined_at').bind(projectId).all<Member>();
  return r.results;
}

export async function createProject(env: Env, user: User, title: string, theme: string): Promise<Project | string> {
  if (await projectOf(env, user.id)) return 'Už jsi v projektu. Nejdřív z něj odejdi.';
  const block = await editBlock(env, user, 'text');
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
  if (await projectOf(env, user.id)) return 'Už jsi v projektu. Nejdřív z něj odejdi.';
  const block = await editBlock(env, user, 'text');
  if (block) return block;
  const p = await env.DB.prepare('SELECT * FROM projects WHERE team_code = ?').bind(cleanText(code, 12).toUpperCase()).first<Project>();
  if (!p) return 'Tým s tímhle kódem neexistuje. Zkontroluj ho u toho, kdo projekt založil.';
  const count = await env.DB.prepare('SELECT COUNT(*) AS n FROM members WHERE project_id = ?').bind(p.id).first<{ n: number }>();
  if ((count?.n || 0) >= LIMITS.teamSize) return `Tým je plný (nejvýš ${LIMITS.teamSize} lidé).`;
  await env.DB.prepare('INSERT INTO members (user_id, project_id) VALUES (?, ?)').bind(user.id, p.id).run();
  return p;
}

/** Leaves the project; the last member leaving deletes it (with its build). */
export async function leaveProject(env: Env, user: User): Promise<string | null> {
  const p = await projectOf(env, user.id);
  if (!p) return 'Nejsi v žádném projektu.';
  const block = await editBlock(env, user, 'text');
  if (block) return block;
  await env.DB.prepare('DELETE FROM members WHERE user_id = ?').bind(user.id).run();
  const rest = await membersOf(env, p.id);
  if (!rest.length) {
    await env.DB.prepare('DELETE FROM projects WHERE id = ?').bind(p.id).run();
    await deletePrefix(env, `builds/${p.id}/`);
    await deletePrefix(env, `covers/${p.id}/`);
  } else if (p.owner_id === user.id) {
    await env.DB.prepare('UPDATE projects SET owner_id = ? WHERE id = ?').bind(rest[0].id, p.id).run();
  }
  return null;
}

export interface SubmissionPatch { title?: unknown; theme?: unknown; onepager?: unknown; apk_url?: unknown; video_url?: unknown }

export async function updateSubmission(env: Env, user: User, patch: SubmissionPatch): Promise<Project | string> {
  const p = await projectOf(env, user.id);
  if (!p) return 'Nejdřív založ projekt nebo se přidej do týmu.';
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

export async function createUploadToken(env: Env, user: User, kind: 'build' | 'cover'): Promise<{ url: string; expires_at: string } | string> {
  const p = await projectOf(env, user.id);
  if (!p) return 'Nejdřív založ projekt nebo se přidej do týmu.';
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
  const row = await env.DB.prepare('SELECT t.project_id, t.expires_at, u.id, u.username, u.name, u.is_admin FROM upload_tokens t JOIN users u ON u.id = t.user_id WHERE t.token_hash = ? AND t.kind = ?')
    .bind(await sha256(token), kind).first<{ project_id: string; expires_at: number } & User>();
  if (!row || row.expires_at < Date.now()) return null;
  await env.DB.prepare('DELETE FROM upload_tokens WHERE token_hash = ?').bind(await sha256(token)).run();
  return { project_id: row.project_id, user: { id: row.id, username: row.username, name: row.name, is_admin: row.is_admin } };
}

export interface GalleryItem extends Project { members: string; votable: number }

export async function gallery(env: Env): Promise<GalleryItem[]> {
  const r = await env.DB.prepare(
    `SELECT p.*, (SELECT GROUP_CONCAT(u.name, ', ') FROM members m JOIN users u ON u.id = m.user_id WHERE m.project_id = p.id) AS members,
     (p.build_version IS NOT NULL OR p.onepager <> '') AS votable
     FROM projects p ORDER BY p.title COLLATE NOCASE`,
  ).all<GalleryItem>();
  return r.results;
}

export async function myVotes(env: Env, userId: string): Promise<Record<number, string>> {
  const r = await env.DB.prepare('SELECT points, project_id FROM votes WHERE voter_id = ?').bind(userId).all<{ points: number; project_id: string }>();
  return Object.fromEntries(r.results.map((v) => [v.points, v.project_id]));
}

export async function castVotes(env: Env, user: User, picks: Record<number, string>): Promise<string | null> {
  if ((await getPhase(env)) !== 'hlasovani') return 'Hlasování teď neběží.';
  const mine = await projectOf(env, user.id);
  const options = (await gallery(env)).filter((p) => p.votable && p.id !== mine?.id).map((p) => p.id);
  const need = Math.min(3, options.length);
  if (!need) return 'Zatím není pro co hlasovat.';
  const points = [3, 2, 1].slice(0, need);
  const ids = points.map((pt) => picks[pt]);
  if (ids.some((x) => !x)) return need === 3 ? 'Vyber tři hry: za 3, 2 a 1 bod.' : `Vyber ${need === 1 ? 'hru' : 'dvě hry'} (víc jich v hlasování není).`;
  if (new Set(ids).size !== ids.length) return 'Každý bod musí jít jiné hře.';
  if (mine && ids.includes(mine.id)) return 'Pro vlastní hru hlasovat nejde.';
  if (ids.some((id) => !options.includes(id))) return 'Některá z vybraných her v hlasování není.';
  await env.DB.batch([
    env.DB.prepare('DELETE FROM votes WHERE voter_id = ?').bind(user.id),
    ...points.map((pt) => env.DB.prepare('INSERT INTO votes (voter_id, project_id, points) VALUES (?, ?, ?)').bind(user.id, picks[pt], pt)),
  ]);
  return null;
}

export interface Result { id: string; title: string; members: string; points: number; firsts: number; voters: number }

export async function results(env: Env): Promise<{ rows: Result[]; voters: number }> {
  const r = await env.DB.prepare(
    `SELECT p.id, p.title, (SELECT GROUP_CONCAT(u.name, ', ') FROM members m JOIN users u ON u.id = m.user_id WHERE m.project_id = p.id) AS members,
     COALESCE(SUM(v.points), 0) AS points, COALESCE(SUM(v.points = 3), 0) AS firsts, COUNT(v.voter_id) AS voters
     FROM projects p LEFT JOIN votes v ON v.project_id = p.id GROUP BY p.id ORDER BY points DESC, firsts DESC, p.title COLLATE NOCASE`,
  ).all<Result>();
  const v = await env.DB.prepare('SELECT COUNT(DISTINCT voter_id) AS n FROM votes').first<{ n: number }>();
  return { rows: r.results, voters: v?.n || 0 };
}
