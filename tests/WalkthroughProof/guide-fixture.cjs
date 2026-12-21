// Minimal stand-in API for rendering the getting-started guide of a released frontend (Vite
// proxies /api to :8080). The guide screens are frontend code; the data here only decides
// badges such as "API key stored", so it mirrors the user in the 1.36.0 capture set: a stored
// Anthropic API key, no Codex login, no chat apps, auto-approve on by default.
// Unknown routes answer 404 and are logged, so a missing endpoint shows up instead of hiding.
const http = require('node:http');
let onboarding = null;
const routes = {
  'GET /api/config': { authority: '', version: '1.36.0', browserEnabled: true, telegramEnabled: false, slackEnabled: false, signalEnabled: false },
  'GET /api/sessions': [],
  'GET /api/shared/sessions': [],
  'GET /api/projects': [],
  'GET /api/needs-you': [],
  'GET /api/admin/access': { isAdmin: false },
  'GET /api/agents/allowed': { agents: ['Claude', 'Codex'] },
  'GET /api/credentials': { anthropicApiKey: true, claudeSubscription: false, openaiApiKey: false, codexSubscription: false },
  'GET /api/credentials/accounts': { Claude: [], Codex: [] },
  'GET /api/git/providers': [],
  'GET /api/session-defaults': { autoApprove: true },
  'GET /api/mcp-servers': [],
  'GET /api/usage/summary': {},
  'GET /api/usage/sessions': [],
  'GET /api/sessions/shared': [],
  'GET /api/session-organization/order': {}
};
http.createServer(async (req, res) => {
  const p = new URL(req.url, 'http://local').pathname;
  const key = `${req.method} ${p}`;
  let body = '';
  for await (const chunk of req) body += chunk;
  if (key === 'GET /api/me/onboarding') {
    if (!onboarding) { res.writeHead(204); return res.end(); }
    return send(res, onboarding);
  }
  if (key === 'PUT /api/me/onboarding') { onboarding = JSON.parse(body || 'null'); return send(res, onboarding); }
  if (key in routes) return send(res, routes[key]);
  console.log('unknown', key);
  res.writeHead(404); res.end();
}).listen(8080, '127.0.0.1', () => console.log('guide fixture on :8080'));
function send(res, data) { res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify(data)); }
