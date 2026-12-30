import cors from 'cors';
import express from 'express';
import rateLimit from 'express-rate-limit';
import fs from 'fs';
import helmet from 'helmet';
import path from 'path';
import { fileURLToPath } from 'url';
import { config } from './config.js';
import { apiRouter } from './routes/api.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const extensionDistDir = path.resolve(__dirname, '../../extension/.output/chrome-mv3');

export const app = express();

app.use(
  helmet({
    contentSecurityPolicy: false,
  })
);
app.use(cors({ origin: config.corsOrigin }));
app.use(express.json({ limit: '5mb' }));

app.use(
  '/api',
  rateLimit({
    windowMs: config.rateLimitWindowMs,
    max: config.rateLimitMaxRequests,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: 'Rate limit exceeded. Please wait before retrying.', code: 'RATE_LIMITED' },
  })
);

app.use('/api', apiRouter);

if (fs.existsSync(extensionDistDir)) {
  app.use(express.static(extensionDistDir));
}

app.get('/', (_req, res) => {
  const hasWebBuild = fs.existsSync(path.join(extensionDistDir, 'dashboard.html'));
  res.type('html').send(`<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>SmartRecap — Local Server</title>
  <style>
    body { font-family: Inter, system-ui, sans-serif; background: #f8fafc; color: #0f172a; margin: 0; padding: 40px 20px; }
    .card { max-width: 640px; margin: 0 auto; background: #fff; border: 1px solid #e2e8f0; border-radius: 16px; padding: 28px; box-shadow: 0 4px 16px rgba(15,23,42,0.04); }
    .badge { display: inline-block; background: #ecfdf5; color: #047857; font-size: 12px; font-weight: 600; padding: 4px 10px; border-radius: 999px; }
    h1 { margin: 12px 0 8px; font-size: 22px; }
    p { color: #475569; font-size: 14px; line-height: 1.6; }
    .btn { display: inline-block; margin-top: 12px; background: #4f46e5; color: #fff; text-decoration: none; padding: 10px 18px; border-radius: 10px; font-size: 14px; font-weight: 600; }
    .btn:hover { background: #4338ca; }
    code { background: #f1f5f9; padding: 2px 6px; border-radius: 6px; font-size: 12px; }
    ul { padding-left: 18px; color: #334155; font-size: 13px; line-height: 1.7; }
  </style>
</head>
<body>
  <div class="card">
    <span class="badge">Backend Online · Port ${config.port}</span>
    <h1>SmartRecap AI Backend & Local Preview</h1>
    <p>The Express AI API is running at <code>http://localhost:${config.port}/api</code>.</p>
    ${
      hasWebBuild
        ? `<a class="btn" href="/dashboard.html">Open SmartRecap Web Dashboard</a>`
        : `<p>Build the extension (<code>npm.cmd run build</code> in <code>extension/</code>) to enable the web dashboard preview.</p>`
    }
    <h3 style="margin-top:24px;font-size:14px;">Browser Extension Installation</h3>
    <ul>
      <li><strong>Chrome</strong>: Open <code>chrome://extensions</code> → Developer mode → Load unpacked → <code>extension/.output/chrome-mv3</code></li>
      <li><strong>Edge</strong>: Open <code>edge://extensions</code> → Developer mode → Load unpacked → <code>extension/.output/edge-mv3</code></li>
      <li><strong>API Health</strong>: <a href="/api/health">/api/health</a> · <a href="/api/providers/status">/api/providers/status</a></li>
    </ul>
  </div>
</body>
</html>`);
});

const isMainModule =
  process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/'));

if (isMainModule) {
  app.listen(config.port, () => {
    console.log(`SmartRecap backend listening on http://localhost:${config.port}`);
  });
}
