#!/usr/bin/env node
// Fast headless Chrome CDP visual + perf capture for Short #2 (1080x1920, scale=1, zero dependencies).
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawn } from 'node:child_process';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT_DIR = path.join(ROOT, process.argv[2] || 'qa/stills_v1');
fs.mkdirSync(OUT_DIR, { recursive: true });

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js':   'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.css':  'text/css; charset=utf-8',
  '.jpg':  'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png':  'image/png',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.wav':  'audio/wav',
};

// 1) Local static server
const srv = http.createServer((req, res) => {
  const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
  const full = path.join(ROOT, urlPath);
  if (!full.startsWith(ROOT) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) {
    res.writeHead(404); res.end('Not found'); return;
  }
  const ext = path.extname(full).toLowerCase();
  res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
  fs.createReadStream(full).pipe(res);
});
await new Promise(r => srv.listen(0, '127.0.0.1', r));
const port = srv.address().port;

// 2) Headless Chrome (isolated temp profile so it never collides with user's Chrome)
const CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const tmpProfile = fs.mkdtempSync(path.join(os.tmpdir(), 'wa_qa_chrome_'));
const chrome = spawn(CHROME, [
  '--headless=new',
  `--user-data-dir=${tmpProfile}`,
  '--remote-debugging-port=0',
  '--disable-background-timer-throttling',
  '--disable-renderer-backgrounding',
  '--window-size=1080,1920',
  '--hide-scrollbars',
  '--no-first-run',
  '--no-default-browser-check',
  'about:blank',
], { stdio: ['ignore', 'pipe', 'pipe'] });

const wsUrl = await new Promise((resolve, reject) => {
  let buf = '';
  const timer = setTimeout(() => reject(new Error('Chrome startup timeout: ' + buf)), 15000);
  chrome.stderr.on('data', chunk => {
    buf += chunk.toString();
    const m = buf.match(/DevTools listening on (ws:\/\/[^\s]+)/);
    if (m) { clearTimeout(timer); resolve(m[1]); }
  });
  chrome.on('exit', c => { clearTimeout(timer); reject(new Error('Chrome exited ' + c + ': ' + buf)); });
});

// 3) Minimal CDP client over built-in WebSocket
const ws = new WebSocket(wsUrl);
await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
let nextId = 1;
const pending = new Map();
const errors = [];
ws.onmessage = ev => {
  const msg = JSON.parse(ev.data);
  if (msg.id && pending.has(msg.id)) {
    const p = pending.get(msg.id); pending.delete(msg.id);
    if (msg.error) p.rej(new Error(msg.error.message)); else p.res(msg.result);
  } else if (msg.method === 'Runtime.exceptionThrown') {
    errors.push('EXCEPTION: ' + JSON.stringify(msg.params.exceptionDetails?.text || msg.params));
  } else if (msg.method === 'Runtime.consoleAPICalled' && (msg.params.type === 'error' || msg.params.type === 'warning')) {
    const txt = (msg.params.args || []).map(a => a.value ?? a.description ?? '').join(' ');
    errors.push(`${msg.params.type.toUpperCase()}: ${txt}`);
  }
};
const send = (method, params = {}, sessionId = undefined) => new Promise((res, rej) => {
  const id = nextId++;
  pending.set(id, { res, rej });
  const payload = { id, method, params };
  if (sessionId) payload.sessionId = sessionId;
  ws.send(JSON.stringify(payload));
});

const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
await send('Page.enable', {}, sessionId);
await send('Runtime.enable', {}, sessionId);
await send('Emulation.setDeviceMetricsOverride', {
  width: 1080, height: 1920, deviceScaleFactor: 1, mobile: false,
}, sessionId);

const tNav = performance.now();
await send('Page.navigate', { url: `http://127.0.0.1:${port}/scenes/dancing_plague.html?t=0` }, sessionId);

// Wait for window.ready
const readyRes = await send('Runtime.evaluate', {
  expression: `(async () => {
    while (!window.ready) await new Promise(r => setTimeout(r, 20));
    await window.ready;
    return { total: window.TOTAL, events: (window.EVENTS || []).length };
  })()`,
  awaitPromise: true, returnByValue: true,
}, sessionId);
const readyMs = Math.round(performance.now() - tNav);
console.log(`READY in ${readyMs} ms:`, readyRes.result.value);

// Shot hero frames (1 per shot + key beat frames)
const SHOTS = [
  ['01_s01_lane',      48],
  ['02_s02_did',       75],
  ['03_s03_year',     172],
  ['04_s04_street',   228],
  ['05_s05_dance',    278],
  ['06_s06_bust_a',   358],
  ['06b_s06_odo',     408],
  ['07_s07_dozens',   456],
  ['08_s08_crowd',    518],
  ['09_s09_doctor',   582],
  ['10_s10_hall',     645],
  ['11_s11_stage',    708],
  ['12_s12_music',    756],
  ['13_s13_spread',   868],
  ['14_s14_freeze',   902],
  ['14b_s14_apart',   934],
  ['15_s15_decree',  1008],
  ['16_s16_wagon',   1056],
  ['17_s17_map',     1132],
  ['18_s18_shrine',  1198],
  ['19_s19_shoes',   1236],
  ['20_s20_faded',   1288],
  ['21_s21_death',   1372],
  ['22_s22_record',  1428],
  ['23_s23_waller',  1530],
  ['24_s24_famine',  1586],
  ['25_s25_curse',   1654],
  ['26_s26_ergot',   1714],
  ['27_s27_fear',    1825],
  ['28_s28_cta',     1925],
];

// Transition check frames (covering ALL 21 inter-set BND cuts: pre, cut, post)
const TRANS = [
  ['tr_b03_dark_pre',     89], ['tr_b03_dark_cut',     91], ['tr_b03_dark_post',     93],
  ['tr_b04_smoke_pre',   191], ['tr_b04_smoke_cut',   194], ['tr_b04_smoke_post',   197],
  ['tr_b06_push_cut',    294],
  ['tr_b07_pull_pre',    421], ['tr_b07_pull_cut',    423], ['tr_b07_pull_post',    425],
  ['tr_b09_rot_cut',     547],
  ['tr_b10_whip_pre',    598], ['tr_b10_whip_cut',    600], ['tr_b10_whip_post',    602],
  ['tr_b11_pull_cut',    666],
  ['tr_b15_pull_cut',    949],
  ['tr_b16_smoke_pre',  1022], ['tr_b16_smoke_cut',  1025], ['tr_b16_smoke_post',  1028],
  ['tr_b17_whip_pre',   1075], ['tr_b17_whip_cut',   1077], ['tr_b17_whip_post',   1079],
  ['tr_b18_push_cut',   1148],
  ['tr_b19_push_pre',   1207], ['tr_b19_push_cut',   1209], ['tr_b19_push_post',   1211],
  ['tr_b20_smoke_pre',  1247], ['tr_b20_smoke_cut',  1250], ['tr_b20_smoke_post',  1253],
  ['tr_b21_dark_cut',   1309],
  ['tr_b22_whip_pre',   1383], ['tr_b22_whip_cut',   1385], ['tr_b22_whip_post',   1387],
  ['tr_b23_rot_cut',    1457],
  ['tr_b24_pull_pre',   1553], ['tr_b24_pull_cut',   1555], ['tr_b24_pull_post',   1557],
  ['tr_b25_push_pre',   1598], ['tr_b25_push_cut',   1600], ['tr_b25_push_post',   1602],
  ['tr_b26_whip_pre',   1665], ['tr_b26_whip_cut',   1667], ['tr_b26_whip_post',   1669],
  ['tr_b27_dark_cut',   1737],
  ['tr_b28_box_a',      1852], ['tr_b28_box_b',      1858], ['tr_b28_box_c',      1865],
];

async function snap(name, frame) {
  await send('Runtime.evaluate', {
    expression: `window.renderAt(${frame} / 30); window.__LAST_PERF;`,
    returnByValue: true,
  }, sessionId);
  const { data } = await send('Page.captureScreenshot', { format: 'jpeg', quality: 86 }, sessionId);
  fs.writeFileSync(path.join(OUT_DIR, `${name}_f${frame}.jpg`), Buffer.from(data, 'base64'));
}

for (const [name, f] of [...SHOTS, ...TRANS]) {
  await snap(name, f);
}
console.log(`Captured ${SHOTS.length + TRANS.length} stills -> ${OUT_DIR}`);

// 4) 200-frame performance sweep across the full 1992-frame timeline
const perfRes = await send('Runtime.evaluate', {
  expression: `(() => {
    const out = [];
    // Warm 3 frames
    window.renderAt(0); window.renderAt(20); window.renderAt(40);
    for (let i = 0; i < 200; i++) {
      const f = Math.round(i * 1990 / 199);
      window.renderAt(f / 30);
      out.push(window.__LAST_PERF);
    }
    return out;
  })()`,
  returnByValue: true,
}, sessionId);

const arr = perfRes.result.value;
const totals = arr.map(x => x.total).sort((a, b) => a - b);
const avg = totals.reduce((a, b) => a + b, 0) / totals.length;
const p50 = totals[Math.floor(totals.length * 0.50)];
const p95 = totals[Math.floor(totals.length * 0.95)];
const worst = arr.reduce((a, b) => (b.total > a.total ? b : a), arr[0]);
console.log(`PERF (200 frames @ 1080x1920): avg=${avg.toFixed(2)}ms  P50=${p50.toFixed(2)}ms  P95=${p95.toFixed(2)}ms  worst=${worst.total}ms @ f${worst.tg} (s:${worst.set} f:${worst.fog} o:${worst.overlay} t:${worst.type})`);
console.log(`ERRORS (${errors.length}):`, errors.length ? errors.join('\n') : 'NONE');

fs.writeFileSync(path.join(OUT_DIR, 'perf_report.json'), JSON.stringify({ readyMs, avg, p50, p95, worst, errors, samples: arr }, null, 2));

ws.close();
chrome.kill();
srv.close();
try { fs.rmSync(tmpProfile, { recursive: true, force: true }); } catch {}
if (errors.length > 0) process.exit(2);
