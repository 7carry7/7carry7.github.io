const schema = [
  'CREATE TABLE IF NOT EXISTS views (path TEXT PRIMARY KEY, total INTEGER NOT NULL)',
  `CREATE TABLE IF NOT EXISTS view_totals (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    total INTEGER NOT NULL
  )`,
  `INSERT INTO view_totals (id, total)
    SELECT 1, (SELECT COALESCE(SUM(total), 0) FROM views)
    WHERE NOT EXISTS (SELECT 1 FROM view_totals WHERE id = 1)`,
  `CREATE TRIGGER IF NOT EXISTS views_total_after_insert
    AFTER INSERT ON views BEGIN
      UPDATE view_totals SET total = total + NEW.total WHERE id = 1;
    END`,
  `CREATE TRIGGER IF NOT EXISTS views_total_after_update
    AFTER UPDATE OF total ON views BEGIN
      UPDATE view_totals SET total = total + (NEW.total - OLD.total) WHERE id = 1;
    END`,
  `CREATE TRIGGER IF NOT EXISTS views_total_after_delete
    AFTER DELETE ON views BEGIN
      UPDATE view_totals SET total = total - OLD.total WHERE id = 1;
    END`,
];
const increment = `INSERT INTO views (path, total) VALUES (?, 1)
  ON CONFLICT(path) DO UPDATE SET total = total + 1 RETURNING path, total`;

function validPath(path) {
  return typeof path === 'string' && path.length <= 512 &&
    (path === '/' || path === '/resume/' || /^\/(blog|notes|projects)\/[\p{L}\p{M}\p{N}_.~-]+\/$/u.test(path));
}

async function query(db, hit, paths, includeSiteTotal) {
  const statements = [];
  if (hit) statements.push(db.prepare(increment).bind(hit));
  if (paths.length) {
    const slots = paths.map(() => '?').join(',');
    statements.push(db.prepare(`SELECT path, total FROM views WHERE path IN (${slots})`).bind(...paths));
  }
  if (includeSiteTotal) {
    statements.push(db.prepare("SELECT 'siteTotal' AS path, total FROM view_totals WHERE id = 1"));
  }
  const results = await db.batch(statements);
  const counts = Object.fromEntries(paths.map(path => [path, 0]));
  for (const { results: rows } of results) {
    for (const row of rows) counts[row.path] = row.total;
  }
  return counts;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = request.headers.get('Origin') || '';
    const local = ['127.0.0.1', 'localhost'].includes(url.hostname);
    const allowed = local ? /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin) : origin === env.SITE_ORIGIN;
    if (!allowed) return new Response(null, { status: 403 });
    const headers = {
      'Access-Control-Allow-Origin': origin,
      'Access-Control-Allow-Methods': 'POST',
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Max-Age': '600',
      'Cache-Control': 'no-store',
      'Vary': 'Origin',
    };
    const fail = status => new Response(null, { status, headers });
    if (url.pathname !== '/views') return fail(404);
    if (request.method === 'OPTIONS') return fail(204);
    if (request.method !== 'POST') return fail(405);
    if (request.headers.get('Content-Type') !== 'application/json') return fail(415);
    if (Number(request.headers.get('Content-Length')) > 65536) return fail(413);
    const body = await request.json().catch(() => null);
    const hit = body?.hit;
    const paths = body?.paths ?? [];
    const includeSiteTotal = body?.includeSiteTotal === true;
    if ((hit !== undefined && !validPath(hit)) || !Array.isArray(paths) ||
        paths.length > 50 || !paths.every(validPath) ||
        (!hit && !paths.length && !includeSiteTotal)) return fail(400);
    try {
      let counts;
      try {
        counts = await query(env.DB, hit, paths, includeSiteTotal);
      } catch (error) {
        // A failed batch rolls back the hit. Backfill once and install triggers in one transaction.
        if (!/no such table: (views|view_totals)\b/.test(String(error))) throw error;
        await env.DB.batch(schema.map(statement => env.DB.prepare(statement)));
        counts = await query(env.DB, hit, paths, includeSiteTotal);
      }
      return Response.json(counts, { headers });
    } catch (error) {
      console.error('View counter database error', error);
      return fail(503);
    }
  },
};
