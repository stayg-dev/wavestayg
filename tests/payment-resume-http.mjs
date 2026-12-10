import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { once } from 'node:events';
import { spawn } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { fileURLToPath, pathToFileURL } from 'node:url';

// Only the payment routes and close/reopen UI; all PMS/PG calls stay in fixtures.
const project = randomUUID(), order = randomUUID(), application = randomUUID();
const token = 's'.repeat(43), key = 'local-payment-retry-test-key-not-real';
let status = 'awaiting_auth', resumes = 0, prepares = 0;
const expires = new Date(Date.now() + 900000).toISOString();
const prepared = () => ({ order_id: order, application_id: application, reservation_number: 'SDX26121001',
  status_token: token, expires_at: expires,
  fields: { Amt: '50000', MID: 'fixture00m', Moid: 'same-order', EdiDate: String(resumes), ReturnURL: 'http://127.0.0.1/unused' } });
const pms = createServer(async (req, res) => {
  const chunks = []; for await (const chunk of req) chunks.push(chunk);
  const body = JSON.parse(Buffer.concat(chunks).toString() || '{}');
  assert.equal(req.headers['x-website-key'], key);
  let data = {};
  if (req.url.endsWith('/lookup')) data = prepared();
  if (req.url.endsWith('/prepare')) { prepares++; res.writeHead(400, { 'Content-Type': 'application/json' }); res.end(JSON.stringify({ message: '예약자 연락처를 올바르게 입력해 주세요.' })); return; }
  if (req.url.endsWith('/resume')) {
    assert.equal(body.token, token); resumes++;
    if (status !== 'awaiting_auth') { res.writeHead(409, { 'Content-Type': 'application/json' }); res.end(JSON.stringify({ message: '현재 결제 상태에서는 다시 결제할 수 없습니다.' })); return; }
    data = prepared();
  }
  if (req.url.endsWith('/status')) data = { ...prepared(), fields: undefined, status_token: undefined, status, amount: 50000, refunded_amount: 0 };
  res.writeHead(200, { 'Content-Type': 'application/json' }); res.end(JSON.stringify({ code: 200, data }));
});
pms.listen(0, '127.0.0.1'); await once(pms, 'listening');
const reserve = createServer(); reserve.listen(0, '127.0.0.1'); await once(reserve, 'listening');
const port = reserve.address().port; await new Promise(resolve => reserve.close(resolve));
const origin = `http://127.0.0.1:${port}`;
const child = spawn(process.execPath, ['--import', new URL('./fixtures/redirect-pms-fetch.mjs', import.meta.url).href,
  'node_modules/next/dist/bin/next', 'dev', '--webpack', '--hostname', '127.0.0.1', '--port', String(port)], {
  cwd: fileURLToPath(new URL('../', import.meta.url)), windowsHide: true,
  env: { ...process.env, NODE_ENV: 'development', PMS_PROJECT_ID: project, PMS_API_KEY: key,
    WEBSITE_HTTP_TEST_TARGET: `http://127.0.0.1:${pms.address().port}/api` }, stdio: ['ignore', 'pipe', 'pipe'],
});
let logs = ''; child.stdout.on('data', c => logs += c); child.stderr.on('data', c => logs += c);
let browser;
const post = (path, body, cookie = '', source = origin) => fetch(`${origin}/api/payments/${path}/`, {
  method: 'POST', headers: { Origin: source, Cookie: cookie, 'Content-Type': 'application/json' }, body: JSON.stringify(body),
});
try {
  let ready = false;
  for (let i = 0; i < 120; i++) {
    if (child.exitCode !== null) throw new Error(logs);
    try { if ((await fetch(`${origin}/api/payments/config/`)).ok) { ready = true; break; } } catch {}
    await new Promise(resolve => setTimeout(resolve, 250));
  }
  assert.ok(ready, logs);
  assert.equal((await post(`${order}/resume`, {})).status, 401);
  const session = await post('lookup', { id: 'SDX26121001', password: 'fixture-password' });
  const cookie = session.headers.get('set-cookie').split(';')[0];
  assert.equal((await session.json()).status_token, undefined);
  assert.equal((await post(`${order}/resume`, {}, cookie, 'https://other.example')).status, 403);
  const resumed = await post(`${order}/resume`, {}, cookie);
  assert.equal(resumed.status, 200); assert.equal((await resumed.json()).status_token, undefined);
  const invalid = await post('prepare', { terms: true, payment_terms: true, adults: 2, children: 0 });
  assert.equal(invalid.status, 400); assert.match((await invalid.json()).error, /예약자 연락처/);
  const { chromium } = await import(pathToFileURL(process.env.SALES_PLAYWRIGHT_MODULE).href);
  browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  await context.addCookies([{ name: `wave_payment_${order}`, value: token, domain: '127.0.0.1', path: '/api/payments/', httpOnly: true }]);
  const page = await context.newPage();
  const errors = []; page.on('pageerror', e => errors.push(e.message));
  await page.route('https://pg-web.nicepay.co.kr/**', route => route.fulfill({ contentType: 'text/javascript',
    body: `window.launches = []; window.goPay = form => { window.launches.push({moid: form.elements.Moid.value, signatureDate: form.elements.EdiDate.value}); };` }));
  await page.goto(`${origin}/reservation/payment/?order=${order}`);
  await page.getByRole('button', { name: '다시 결제하기', exact: true }).click();
  await page.waitForFunction(() => window.launches?.length === 1);
  await page.evaluate(() => window.nicepayClose());
  const retry = page.getByRole('button', { name: 'NICEPAY 카드 결제창 열기', exact: true });
  await retry.click();
  await page.waitForFunction(() => window.launches.length === 2);
  const launches = await page.evaluate(() => window.launches);
  assert.equal(launches[0].moid, launches[1].moid);
  assert.notEqual(launches[0].signatureDate, launches[1].signatureDate);
  assert.equal(prepares, 1, 'reopening does not create another booking');
  await page.evaluate(() => window.nicepayClose());
  status = 'processing'; await retry.click();
  await page.getByRole('alert').filter({ hasText: '현재 결제 상태' }).waitFor();
  assert.equal(await page.evaluate(() => window.launches.length), 2, 'processing cannot launch another charge');
  status = 'expired'; await page.reload();
  await page.getByRole('link', { name: '객실·요금 다시 조회하기' }).waitFor();
  assert.equal(await page.getByRole('button', { name: '다시 결제하기', exact: true }).count(), 0);
  assert.deepEqual(errors, []);
  console.log('PASS payment resume: cookie/CSRF, clear validation, close/reopen same order, fresh fields, processing guard, expiry.');
} finally {
  await browser?.close(); child.kill(); if (child.exitCode === null) await once(child, 'exit');
  pms.closeAllConnections(); await new Promise(resolve => pms.close(resolve));
}
