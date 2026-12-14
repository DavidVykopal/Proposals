import { CONTENT } from './content.generated.ts';
import {
  apkFileUrl, createProject, createUploadToken, gallery, getPhase, joinTeam, leaveProject, LIMITS, membersOf, PHASES, playUrl, projectsOf, THEMES, themeLabel, updateSubmission, videoFileUrl,
  type Project,
} from './store.ts';
import { json, sha256, type Env, type User } from './util.ts';

const DOCS: Record<string, string> = {
  quickstart: 'NoxEngine: rychlý start pro GameJam (instalace, nox new, MCP, web build, odevzdání). Začni tady.',
  guide: 'NoxEngine Engine Guide 0.2: proč engine existuje, principy, editor, data, skiny, PvP, platformy.',
  agent_guide: 'NoxEngine Agent Guide: kompletní referenční příručka pro AI agenty (příkazy, game folders, systémy, UI, buildy). Dlouhá, čti po částech přes section.',
  cpi_assets: 'CPI Asset Guide: jak dělat assety a kreativy pro CPI testy.',
};

const project_id = { type: 'string', description: 'ID z my_project. Při více projektech je povinné.' };
type Args = Record<string, unknown>;
interface Tool { name: string; description: string; inputSchema: object; run: (env: Env, user: User, a: Args) => Promise<unknown> }

const str = (description: string) => ({ type: 'string', description });

async function projectView(env: Env, p: Project | null) {
  if (!p) return { project: null, hint: 'Nejsi v žádném projektu. Založ ho (create_project) nebo se přidej do týmu (join_team).' };
  const members = await membersOf(env, p.id);
  const missing = [!p.onepager && 'jednostránka (onepager)', !p.build_version && !p.apk_key && !p.apk_url && 'hratelná verze: web build (get_build_upload_url) nebo APK (get_apk_upload_url)', !p.video_key && !p.video_url && 'video, doporučené (get_video_upload_url)', !p.cover_key && 'obrázek do galerie (get_cover_upload_url)'].filter(Boolean);
  return {
    project: {
      id: p.id, title: p.title, theme: p.theme, theme_label: themeLabel(p.theme), team_code: p.team_code, members: members.map((m) => m.name),
      onepager: p.onepager, apk_url: p.apk_url, video_url: p.video_url,
      apk_file: p.apk_key ? { url: apkFileUrl(env, p), bytes: p.apk_bytes } : null, video_file: p.video_key ? { url: videoFileUrl(env, p), bytes: p.video_bytes } : null,
      build: p.build_version ? { play_url: playUrl(env, p), files: p.build_files, bytes: p.build_bytes, uploaded_at: p.build_at } : null,
      has_cover: !!p.cover_key, web_url: `${env.PUBLIC_URL}/projekt?project=${p.id}`,
    },
    missing,
  };
}

function section(md: string, wanted: string | undefined): string {
  if (!wanted) return md;
  const lines = md.split('\n');
  const start = lines.findIndex((l) => /^#{1,3} /.test(l) && l.toLowerCase().includes(wanted.toLowerCase()));
  if (start < 0) return `Sekce "${wanted}" nenalezena. Nadpisy:\n` + lines.filter((l) => /^#{1,3} /.test(l)).join('\n');
  const level = /^#+/.exec(lines[start])![0].length;
  let end = lines.findIndex((l, i) => i > start && new RegExp(`^#{1,${level}} `).test(l));
  if (end < 0) end = lines.length;
  return lines.slice(start, end).join('\n');
}

const TOOLS: Tool[] = [
  {
    name: 'jam_info',
    description: 'Stav GameJamu NOXGAMES 2026: fáze, harmonogram, uzávěrka, výhra, odkazy na web. Zavolej jako první.',
    inputSchema: { type: 'object', properties: {} },
    run: async (env) => {
      const phase = await getPhase(env);
      return {
        phase, phase_label: PHASES.find((p) => p.id === phase)?.label,
        start: env.JAM_START, deadline: env.JAM_DEADLINE, deadline_local: 'čt 17. 12. 2026 18:00 (Praha)',
        hard_rule: 'Výsledná hra musí běžet v NoxEngine. Pracovat se smí s čímkoliv (AI, asset packy, cokoliv).',
        teams: `jednotlivci nebo týmy do ${LIMITS.teamSize} lidí`,
        prize: '1. až 3. místo 10, 5 a 3 tis. Kč (tým dělí rovným dílem); kategorie Best Concept, Best Gameplay, Best Execution; cena Jirky (CEO): lahev slivovice; nejlepší hry slot v CPI pipeline v lednu',
        voting: 'pá 18. 12. na vánočním večírku, každý rozdá 3, 2 a 1 bod třem různým hrám, ne vlastní',
        web: env.PUBLIC_URL, rules_tool: 'jam_rules', docs_tool: 'engine_docs',
      };
    },
  },
  {
    name: 'jam_rules',
    description: 'Celá pravidla GameJamu v Markdownu (nebo jedna sekce podle části nadpisu).',
    inputSchema: { type: 'object', properties: { section: str('Volitelně část nadpisu, např. "Témata", "Odevzdání", "Hlasování".') } },
    run: async (_env, _u, a) => section(CONTENT.rules || '', a.section ? String(a.section) : undefined),
  },
  {
    name: 'jam_themes',
    description: 'Témata jamu s příklady. Body navíc dostane hra blízko produktové strategii 2027.',
    inputSchema: { type: 'object', properties: {} },
    run: async () => THEMES,
  },
  {
    name: 'engine_docs',
    description: 'Dokumentace NoxEngine. Bez parametru vrátí seznam dokumentů. doc = quickstart | guide | agent_guide | cpi_assets; section = část nadpisu (u agent_guide vždy používej).',
    inputSchema: { type: 'object', properties: { doc: { type: 'string', enum: Object.keys(DOCS) }, section: str('Volitelně část nadpisu.') } },
    run: async (_env, _u, a) => {
      if (!a.doc) return { docs: DOCS, tip: 'Začni dokumentem quickstart. Agent guide čti po sekcích (nadpisy dostaneš, když pošleš section, která neexistuje, např. "?").' };
      const md = CONTENT[String(a.doc)];
      if (md === undefined) return { error: `Neznámý dokument. Dostupné: ${Object.keys(DOCS).join(', ')}` };
      return section(md, a.section ? String(a.section) : undefined);
    },
  },
  {
    name: 'my_project',
    description: 'Všechny moje projekty a jejich ID, název, téma, tým a kód týmu, jednostránka, stav buildu a co ještě chybí k odevzdání.',
    inputSchema: { type: 'object', properties: {} },
    run: async (env, user) => {
      const projects = await projectsOf(env, user.id);
      const views = await Promise.all(projects.map(p => projectView(env, p)));
      return { user: user.name, projects: views.map(v => v.project), ...(projects.length <= 1 ? await projectView(env, projects[0] ?? null) : {}) };
    },
  },
  {
    name: 'create_project',
    description: 'Založí projekt (pro jednotlivce i tým). Vrátí kód týmu, který pošli kolegům, ať se přidají přes join_team.',
    inputSchema: { type: 'object', properties: { title: str('Název hry.'), theme: { type: 'string', enum: THEMES.map((t) => t.id) } }, required: ['title'] },
    run: async (env, user, a) => {
      const r = await createProject(env, user, String(a.title || ''), String(a.theme || 'volne'));
      return typeof r === 'string' ? { error: r } : projectView(env, r);
    },
  },
  {
    name: 'join_team',
    description: 'Přidá mě do existujícího týmu podle kódu týmu (6 znaků).',
    inputSchema: { type: 'object', properties: { code: str('Kód týmu.') }, required: ['code'] },
    run: async (env, user, a) => {
      const r = await joinTeam(env, user, String(a.code || ''));
      return typeof r === 'string' ? { error: r } : projectView(env, r);
    },
  },
  {
    name: 'leave_project',
    description: 'Odejde z projektu. Když odejde poslední člen, projekt i jeho build se smažou. Před voláním se zeptej uživatele.',
    inputSchema: { type: 'object', properties: { project_id, confirm: { type: 'boolean', description: 'Musí být true.' } }, required: ['confirm'] },
    run: async (env, user, a) => {
      if (a.confirm !== true) return { error: 'Pošli confirm: true, až to uživatel potvrdí.' };
      const err = await leaveProject(env, user, String(a.project_id || ''));
      return err ? { error: err } : { ok: true };
    },
  },
  {
    name: 'update_submission',
    description: `Upraví odevzdání: název, téma, jednostránku (Markdown do ${LIMITS.onepager} znaků: co to je, pro koho, jak se hraje, proč v 2027, na co ze strategie navazuje), odkaz na APK nebo video. Posílej jen pole, která měníš.`,
    inputSchema: {
      type: 'object',
      properties: { project_id, title: str('Název hry.'), theme: { type: 'string', enum: THEMES.map((t) => t.id) }, onepager: str('Jednostránka v Markdownu.'), apk_url: str('Odkaz na APK (https).'), video_url: str('Odkaz na video (https).') },
    },
    run: async (env, user, a) => {
      const r = await updateSubmission(env, user, a, String(a.project_id || ''));
      return typeof r === 'string' ? { error: r } : projectView(env, r);
    },
  },
  {
    name: 'get_build_upload_url',
    description: 'Vrátí jednorázovou adresu (platí 30 min) pro nahrání web buildu: ZIP obsahu složky <hra>/.nox/web z `nox build web`. Nahraj přes curl -X PUT --data-binary @build.zip "<url>". Platí poslední nahraná verze.',
    inputSchema: { type: 'object', properties: { project_id } },
    run: async (env, user, a) => {
      const r = await createUploadToken(env, user, 'build', String(a.project_id || ''));
      if (typeof r === 'string') return { error: r };
      return { ...r, how: `cd <hra>/.nox/web && zip -qr /tmp/build.zip . && curl -sS -X PUT --data-binary @/tmp/build.zip "${r.url}"`, limit_mb: LIMITS.buildZipMB };
    },
  },
  {
    name: 'get_cover_upload_url',
    description: 'Vrátí jednorázovou adresu (30 min) pro obrázek do galerie (PNG, JPG, WebP, GIF do 4 MB, ideálně 16:9). Nahraj: curl -X PUT -H "content-type: image/png" --data-binary @cover.png "<url>".',
    inputSchema: { type: 'object', properties: { project_id } },
    run: async (env, user, a) => {
      const r = await createUploadToken(env, user, 'cover', String(a.project_id || ''));
      return typeof r === 'string' ? { error: r } : r;
    },
  },
  {
    name: 'get_apk_upload_url',
    description: `Vrátí jednorázovou adresu (30 min) pro nahrání Android APK (do ${LIMITS.apkMB} MB). Nahraj: curl -X PUT --data-binary @hra.apk "<url>". Nové APK nahradí staré.`,
    inputSchema: { type: 'object', properties: { project_id } },
    run: async (env, user, a) => {
      const r = await createUploadToken(env, user, 'apk', String(a.project_id || ''));
      return typeof r === 'string' ? { error: r } : { ...r, how: `curl -sS -X PUT --data-binary @hra.apk "${r.url}"`, limit_mb: LIMITS.apkMB };
    },
  },
  {
    name: 'get_video_upload_url',
    description: `Vrátí jednorázovou adresu (30 min) pro nahrání videa hry: MP4, WebM nebo MOV do ${LIMITS.videoMB} MB (stačí 720p). Nahraj: curl -X PUT --data-binary @video.mp4 "<url>". Nové video nahradí staré.`,
    inputSchema: { type: 'object', properties: { project_id } },
    run: async (env, user, a) => {
      const r = await createUploadToken(env, user, 'video', String(a.project_id || ''));
      return typeof r === 'string' ? { error: r } : { ...r, how: `curl -sS -X PUT --data-binary @video.mp4 "${r.url}"`, limit_mb: LIMITS.videoMB };
    },
  },
  {
    name: 'list_projects',
    description: 'Seznam všech projektů na jamu (název, téma, tým, jestli má build).',
    inputSchema: { type: 'object', properties: {} },
    run: async (env) => (await gallery(env)).map((p) => ({ title: p.title, theme: themeLabel(p.theme), members: p.members, has_build: !!p.build_version, has_apk: !!(p.apk_key || p.apk_url), has_video: !!(p.video_key || p.video_url), play_url: playUrl(env, p) || null })),
  },
];

async function auth(req: Request, env: Env): Promise<User | null> {
  const m = /^Bearer\s+(\S+)$/i.exec(req.headers.get('authorization') || '');
  if (!m) return null;
  const hash = await sha256(m[1]);
  const user = await env.DB.prepare('SELECT u.id, u.username, u.name, u.is_admin FROM mcp_tokens t JOIN users u ON u.id = t.user_id WHERE t.token_hash = ?').bind(hash).first<User>();
  if (user) await env.DB.prepare("UPDATE mcp_tokens SET last_used_at = datetime('now') WHERE token_hash = ?").bind(hash).run();
  return user;
}

interface Rpc { jsonrpc: '2.0'; id?: string | number | null; method: string; params?: Args }

export async function handleMcp(req: Request, env: Env): Promise<Response> {
  if (req.method === 'GET') return json({ name: 'nox-gamejam', transport: 'streamable-http (POST JSON-RPC)', auth: 'Authorization: Bearer <token z profilu na webu jamu>' }, 405, { allow: 'POST' });
  if (req.method !== 'POST') return new Response(null, { status: 405, headers: { allow: 'POST' } });
  const user = await auth(req, env);
  if (!user) return json({ jsonrpc: '2.0', id: null, error: { code: -32001, message: 'Chybí nebo neplatí token. Vygeneruj ho na webu jamu v Profilu.' } }, 401, { 'www-authenticate': 'Bearer' });
  let body: Rpc | Rpc[];
  try {
    body = await req.json();
  } catch {
    return json({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } }, 400);
  }
  const batch = Array.isArray(body) ? body : [body];
  const out = (await Promise.all(batch.map((m) => dispatch(env, user, m)))).filter(Boolean);
  if (!out.length) return new Response(null, { status: 202 });
  return json(Array.isArray(body) ? out : out[0]);
}

async function dispatch(env: Env, user: User, m: Rpc): Promise<object | null> {
  const id = m.id ?? null;
  const ok = (result: unknown) => ({ jsonrpc: '2.0', id, result });
  if (m.id === undefined) return null;
  switch (m.method) {
    case 'initialize':
      return ok({
        protocolVersion: String(m.params?.protocolVersion || '2025-06-18'),
        capabilities: { tools: {} },
        serverInfo: { name: 'nox-gamejam', version: '1.0.0' },
        instructions: 'MCP webu GameJamu NOXGAMES 2026. Začni jam_info, pak my_project. Při více projektech zadej při úpravách a nahrávání project_id. Hra musí běžet v NoxEngine (dokumentace: engine_docs). Odevzdání: update_submission + get_build_upload_url (web) nebo get_apk_upload_url (APK), k tomu get_video_upload_url a get_cover_upload_url.',
      });
    case 'ping':
      return ok({});
    case 'tools/list':
      return ok({ tools: TOOLS.map(({ name, description, inputSchema }) => ({ name, description, inputSchema })) });
    case 'tools/call': {
      const tool = TOOLS.find((t) => t.name === m.params?.name);
      if (!tool) return { jsonrpc: '2.0', id, error: { code: -32602, message: `Neznámý nástroj ${String(m.params?.name)}` } };
      try {
        const res = await tool.run(env, user, (m.params?.arguments as Args) || {});
        const isError = typeof res === 'object' && res !== null && 'error' in res;
        return ok({ content: [{ type: 'text', text: typeof res === 'string' ? res : JSON.stringify(res, null, 2) }], isError });
      } catch (e) {
        return ok({ content: [{ type: 'text', text: `Chyba: ${(e as Error).message}` }], isError: true });
      }
    }
    default:
      return { jsonrpc: '2.0', id, error: { code: -32601, message: `Metoda ${m.method} není podporovaná` } };
  }
}
