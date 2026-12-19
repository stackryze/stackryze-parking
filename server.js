const http = require('node:http');

const PORT = Number(process.env.PORT || 80);

const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function parseHost(raw) {
    const host = String(raw || '').split(':')[0].trim().toLowerCase().replace(/^www\./, '');
    return /^[a-z0-9.-]{1,253}$/.test(host) ? host : 'this domain';
}

function renderPage(domain) {
    const safeDomain = esc(domain);
    return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="robots" content="noindex, nofollow" />
  <title>${safeDomain} — Registered at Stackryze Domains</title>
  <style>
    :root {
      color-scheme: light dark;
      --bg: #ffffff;
      --fg: #09090b;
      --muted: #71717a;
      --card: #fafafa;
      --border: #e4e4e7;
      --accent: #18181b;
      --accent-fg: #ffffff;
    }
    @media (prefers-color-scheme: dark) {
      :root {
        --bg: #09090b;
        --fg: #fafafa;
        --muted: #a1a1aa;
        --card: #111113;
        --border: #27272a;
        --accent: #fafafa;
        --accent-fg: #09090b;
      }
    }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      display: grid;
      place-items: center;
      padding: 24px;
      background: var(--bg);
      color: var(--fg);
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, sans-serif;
      -webkit-font-smoothing: antialiased;
    }
    main {
      width: 100%;
      max-width: 560px;
      background: var(--card);
      border: 1px solid var(--border);
      border-radius: 16px;
      padding: 36px 32px;
    }
    .badge {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      font-size: 12px;
      font-weight: 500;
      color: var(--muted);
      border: 1px solid var(--border);
      border-radius: 999px;
      padding: 4px 12px;
      margin-bottom: 20px;
    }
    .dot {
      width: 7px;
      height: 7px;
      border-radius: 50%;
      background: #22c55e;
    }
    h1 {
      margin: 0 0 10px;
      font-size: 26px;
      line-height: 1.25;
      letter-spacing: -0.02em;
      word-break: break-word;
    }
    p {
      margin: 0 0 24px;
      font-size: 15px;
      line-height: 1.6;
      color: var(--muted);
    }
    .steps {
      border-top: 1px solid var(--border);
      padding-top: 20px;
      margin-bottom: 24px;
      font-size: 14px;
      line-height: 1.6;
      color: var(--muted);
    }
    .steps strong { color: var(--fg); font-weight: 600; }
    .actions {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
    }
    a.btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 10px 16px;
      border-radius: 10px;
      font-size: 14px;
      font-weight: 500;
      text-decoration: none;
      border: 1px solid var(--border);
      color: var(--fg);
      transition: opacity 0.15s ease;
    }
    a.btn.primary {
      background: var(--accent);
      color: var(--accent-fg);
      border-color: var(--accent);
    }
    a.btn:hover { opacity: 0.85; }
    footer {
      margin-top: 24px;
      padding-top: 16px;
      border-top: 1px solid var(--border);
      display: flex;
      justify-content: space-between;
      font-size: 12px;
      color: var(--muted);
    }
    footer a { color: var(--muted); text-decoration: none; }
    footer a:hover { text-decoration: underline; }
  </style>
</head>
<body>
  <main>
    <div class="badge"><span class="dot"></span>Registered at Stackryze Domains</div>
    <h1>${safeDomain}</h1>
    <p>This domain is registered through Stackryze Domains and is currently using Stackryze's default nameservers without an active DNS zone.</p>
    <div class="steps">
      <strong>Are you the owner?</strong> Point your nameservers to your preferred DNS provider in the Domains dashboard, or add this domain in Stackryze DNS to start adding records.
    </div>
    <div class="actions">
      <a class="btn primary" href="https://dns.stackryze.com">Manage in Stackryze DNS</a>
      <a class="btn" href="https://domain.stackryze.com">Stackryze Domains</a>
    </div>
    <footer>
      <span>Stackryze</span>
      <a href="https://status.stackryze.com">System Status</a>
    </footer>
  </main>
</body>
</html>`;
}

const server = http.createServer((req, res) => {
    if (req.url === '/health') {
        res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('ok');
        return;
    }
    const domain = parseHost(req.headers.host);
    const html = renderPage(domain);
    res.writeHead(200, {
        'Content-Type': 'text/html; charset=utf-8',
        'X-Robots-Tag': 'noindex, nofollow',
        'Cache-Control': 'no-store'
    });
    res.end(html);
});

server.listen(PORT, '0.0.0.0', () => {
    console.log(`[stackryze-parking] listening on :${PORT}`);
});
