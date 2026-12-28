import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { once } from "node:events";
import { fileURLToPath, pathToFileURL } from "node:url";
import { randomUUID } from "node:crypto";
import { mkdir } from "node:fs/promises";
import {
  hashAdminPassword,
  issueAdminSession,
} from "../src/lib/admin-security.ts";

const key = "local-http-fixture-key-not-a-real-credential";
const secret = "local-admin-session-fixture-secret-32-characters";
const hash = await hashAdminPassword("local-test-password");
const project = "7b85fd96-06a0-42f3-bfb9-cbe14c55718a";
const calls = [];
const bonusOwner = { id: project, login_id: '1614', name: '추가 박수 테스트', phone: '', room_type_name: 'DDM', is_active: true, benefit_year: 2026, annual_nights: 8, carryover_nights: 0, carryover_editable: false, next_benefit_year: 2027, next_year_advance_nights: 0, next_year_remaining_nights: 15, annual_bonus_nights: 0 };
const applications = Array.from({ length: 55 }, (_, index) => ({
  id: randomUUID(), kind: 'general', status: 'registered',
  check_in: `2026-11-${String(1 + index % 27).padStart(2, '0')}`,
  check_out: `2026-11-${String(2 + index % 27).padStart(2, '0')}`,
  room_type_name: 'DDM', room_count: 1, guest_name: `정렬 테스트 ${index}`,
  phone: index === 0 ? '010-1234-5678' : '', guest_count: 2, quoted_amount: 25000, report_ids: [],
}));
const roomTypeId = randomUUID();
const paymentOrder = randomUUID(), applicationId = randomUUID(), statusToken = 's'.repeat(43), callbackToken = 'c'.repeat(43);
const reservationNumber = 'DDM26101401';
let paymentStatus = 'awaiting_auth';
let inquiryState = null;
let inventoryOpen = true;
let failPaymentPrepare = false;
const fixturePrice = () => ({ base_amount: 65000, discount_amount: 0, sale_amount: 65000 });
let sales = { revision: randomUUID(), room_types: [{ id: roomTypeId, name: "DDM" }], config: {
  is_enabled: true, is_general_enabled: true, is_owner_enabled: true, message: "", valid_from: "2026-01-01", valid_to: "2027-12-31",
  tariffs: [{ room_type_id: roomTypeId, name: "DDM", weekday: fixturePrice(), friday: fixturePrice(), saturday: fixturePrice() }],
  overrides: [], blocks: [], services: { general_guest: 22000, general_bedding: 22000, owner_guest: 11000, owner_bedding: 11000, extra_hour: 11000 },
} };
const pms = createServer(async (req, res) => {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const body = chunks.length
    ? JSON.parse(Buffer.concat(chunks).toString())
    : undefined;
  calls.push({ url: req.url, headers: req.headers, body });
  if (
    req.headers["x-website-key"] !== key ||
    !req.url.startsWith(`/api/projects/${project}/website/`)
  ) {
    res.writeHead(401);
    res.end("{}");
    return;
  }
  let data = req.url.endsWith("/login")
    ? { token: "owner-fixture-token" }
    : req.url.endsWith("/quote")
      ? { total: 25000 }
      : { items: [], total: 0, page: 1 };
  const url = new URL(req.url, "http://127.0.0.1");
  if (url.pathname.endsWith('/admin/owners')) data = { items: [bonusOwner], total: 1, page: 1 };
  if (url.pathname.endsWith(`/admin/owners/${project}`) && typeof body?.extra_fee_exempt === 'boolean') {
    bonusOwner.extra_fee_exempt = body.extra_fee_exempt;
    data = {};
  }
  if (url.pathname.endsWith(`/admin/owners/${project}/balance`) && body.annual_bonus_nights !== undefined) {
    Object.assign(bonusOwner, { annual_nights: body.annual_nights, annual_bonus_nights: body.annual_bonus_nights, next_year_remaining_nights: 15 + body.annual_bonus_nights });
    data = bonusOwner;
  }
  if (url.pathname.endsWith('/admin/applications')) {
    const order = url.searchParams.get('stay_order');
    const rows = [...applications].reverse();
    if (order) rows.sort((a, b) => a.check_in.localeCompare(b.check_in) * (order === 'asc' ? 1 : -1));
    const page = Number(url.searchParams.get('page') ?? 1);
    data = { items: rows.slice((page - 1) * 50, page * 50), total: rows.length, page };
  }
  if (url.pathname.endsWith('/payments/prepare') && failPaymentPrepare) {
    failPaymentPrepare = false;
    res.writeHead(500, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ message: 'Internal database error' }));
    return;
  }
  if (url.pathname.endsWith('/payments/config')) data = { enabled: true, ready: true, policy_version: 'test-v1', policy_text: '테스트 취소 규정입니다.' };
  else if (url.pathname.endsWith('/payments/prepare') || url.pathname.endsWith('/resume')) data = { order_id: paymentOrder, application_id: applicationId, expires_at: new Date(Date.now() + 900000).toISOString(), status_token: statusToken, fields: { MID: 'fixture00m', Moid: 'Wfixture', Amt: '25000', PayMethod: 'CARD', ReturnURL: `${origin}/api/payments/return/?order=${paymentOrder}&token=${callbackToken}` } };
  else if (url.pathname.endsWith('/authenticate')) { paymentStatus = 'paid'; data = { order_id: paymentOrder, status_token: statusToken }; }
  else if (url.pathname.endsWith('/status')) { assert.equal(body.token, statusToken); data = { order_id: paymentOrder, application_id: applicationId, status: paymentStatus, amount: 25000, refunded_amount: 0, expires_at: new Date().toISOString(), created_at: new Date().toISOString(), environment: 'test' }; }
  else if (url.pathname.endsWith('/payments/lookup')) data = { order_id: paymentOrder, status_token: statusToken };
  else if (url.pathname.endsWith('/lookup')) {
    if (body.password !== 'fixture-password') { res.writeHead(401, { 'Content-Type': 'application/json' }); res.end(JSON.stringify({ message: '예약번호 또는 비밀번호를 확인해 주세요.' })); return; }
    data = { id: applicationId, kind: 'general', owner_id: null, status: 'registered', check_in: '2026-11-10', check_out: '2026-11-11', room_count: 1, room_type_name: 'DDM', guest_name: '투숙 테스트', phone: '01012345678', booker_name: '결제 테스트', booker_phone: '01012345678', guest_count: 2, quoted_amount: 25000, pricing: { room_amount: 25000, guest_fee: 0, bedding_fee: 0, total: 25000 }, note: '늦은 체크인 예정', admin_note: '', report_ids: [], is_peak: false, payment_order_id: paymentOrder };
  }
  else if (url.pathname.endsWith('/admin/payments')) data = { page: 1, total: 1, items: [{ order_id: paymentOrder, application_id: applicationId, status: paymentStatus, amount: 25000, refunded_amount: 0, expires_at: new Date().toISOString(), created_at: new Date().toISOString(), environment: 'test', provider: 'nicepay', mid: 'fixture00m', inquiry_state: inquiryState, moid: 'Wfixture', tid: 'fixture00m01012610131200000001', last_error: null, review_note: '', refunds: [] }] };
  else if (url.pathname.endsWith('/inquiry')) { inquiryState = 'queued'; data = { id: randomUUID(), status: 'pending', moid: 'Wfixture' }; }
  else if (url.pathname.endsWith('/refund')) { paymentStatus = 'refund_pending'; data = { id: randomUUID(), status: 'queued', moid: 'Rfixture' }; }
  else if (url.pathname.endsWith('/inventory')) data = [{ name: 'DDM', available: 2, is_open: inventoryOpen }];
  else if (url.pathname.endsWith('/quote')) data = { room_amount: 25000, upgrade_amount: 0, guest_fee: 0, bedding_fee: 0, total: 25000, owned_type: null, pricing_revision: sales.revision };
  if (url.pathname.endsWith("/admin/sales")) {
    if (req.method === "POST" && body.config?.tariffs) sales = { ...sales, config: structuredClone(body.config), revision: randomUUID() };
    data = sales;
  } else if (url.pathname.endsWith("/admin/sales/history")) data = [];
  else if (url.pathname.endsWith("/sales")) {
    const from = url.searchParams.get("from") ?? "2026-10-13", to = url.searchParams.get("to") ?? from;
    const dates = [];
    for (let d = Date.parse(`${from}T00:00:00Z`); d <= Date.parse(`${to}T00:00:00Z`) && dates.length < 31; d += 86400000) {
      const date = new Date(d).toISOString().slice(0, 10);
      dates.push({ date, ...(sales.config.tariffs[0]?.weekday ?? { base_amount: null, discount_amount: null, sale_amount: null }), is_open: sales.config.is_enabled && sales.config.tariffs.length > 0 && !sales.config.blocks.some(b => b.date === date), is_owner_open: true });
    }
    data = { ...sales.config, revision: sales.revision, rooms: [{ room_type_id: roomTypeId, name: "DDM", dates }] };
  }
  if (data.application_id === applicationId || data.id === applicationId) data.reservation_number = reservationNumber;
  for (const item of data.items ?? []) if (item.application_id === applicationId) item.reservation_number = reservationNumber;
  res.writeHead(200, { "Content-Type": "application/json" });
  res.end(JSON.stringify({ code: 200, data }));
});
pms.listen(0, "127.0.0.1");
await once(pms, "listening");
const reserve = createServer();
reserve.listen(0, "127.0.0.1");
await once(reserve, "listening");
const port = reserve.address().port;
await new Promise((resolve) => reserve.close(resolve));
const origin = `http://127.0.0.1:${port}`;
const child = spawn(
  process.execPath,
  [
    "--import",
    new URL("./fixtures/redirect-pms-fetch.mjs", import.meta.url).href,
    "node_modules/next/dist/bin/next",
    "start",
    "--hostname",
    "127.0.0.1",
    "--port",
    String(port),
  ],
  {
    cwd: fileURLToPath(new URL("../", import.meta.url)),
    windowsHide: true,
    env: {
      ...process.env,
      NODE_ENV: "production",
      WEBSITE_HTTP_TEST_TARGET: `http://127.0.0.1:${pms.address().port}/api`,
      PMS_API_URL: "",
      PMS_PROJECT_ID: project,
      PMS_API_KEY: key,
      ADMIN_PASSWORD_HASH: hash,
      ADMIN_SESSION_SECRET: secret,
    },
    stdio: ["ignore", "pipe", "pipe"],
  },
);
let logs = "";
child.stdout.on("data", (c) => {
  logs += c;
});
child.stderr.on("data", (c) => {
  logs += c;
});
async function call(
  path,
  method = "GET",
  body,
  cookie = "",
  source = origin,
  headers = {},
) {
  const [pathname, query] = path.split("?");
  return fetch(`${origin}/api/pms/${pathname}/${query ? `?${query}` : ""}`, {
    method,
    headers: {
      Origin: source,
      Cookie: cookie,
      "Content-Type": "application/json",
      ...headers,
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}
try {
  let ready = false;
  for (let i = 0; i < 100; i++) {
    if (child.exitCode !== null) throw new Error(logs);
    try {
      if ((await fetch(`${origin}/owners/`)).ok) {
        ready = true;
        break;
      }
    } catch {}
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  assert.ok(ready);
  assert.equal((await call("admin/applications")).status, 401);
  assert.equal(
    (await call("owner-applications", "POST", { terms: true })).status,
    401,
  );
  assert.equal(
    (await call("login", "POST", {}, "", "https://another.example")).status,
    403,
  );
  assert.equal((await call("admin/unknown", "POST", {})).status, 404);
  assert.equal(calls.length, 0, "rejected requests never reach PMS");
  const adminCookie = `wave_stayg_admin=${issueAdminSession(secret, hash)}`;
  assert.equal(
    (await call("admin/applications", "GET", undefined, adminCookie)).status,
    200,
  );
  const logged = await call("login", "POST", {
    login_id: "301",
    password: "test-password",
  });
  assert.equal(logged.status, 200);
  const header = logged.headers.get("set-cookie");
  assert.match(header, /HttpOnly/i);
  assert.match(header, /Secure/i);
  assert.match(header, /SameSite=strict/i);
  assert.deepEqual(
    await logged.json(),
    { authenticated: true },
    "owner token stays out of browser JS",
  );
  const cookie = header.split(";")[0];
  for (const path of ["admin/sales", "admin/sales/history"]) {
    assert.equal((await call(path)).status, 401);
    assert.equal((await call(path, "GET", undefined, cookie)).status, 401);
    assert.equal((await call(path, "GET", undefined, adminCookie)).status, 200);
  }
  const settings = { revision: null, request_id: project, config: {}, reason: "local fixture" };
  assert.equal((await call("admin/sales", "POST", settings, cookie)).status, 401);
  assert.equal((await call("admin/sales", "POST", settings, adminCookie, "https://another.example")).status, 403);
  assert.equal((await call("admin/sales", "POST", settings, adminCookie)).status, 200);
  assert.deepEqual(calls.at(-1).body, settings);
  assert.equal((await call("sales?from=2026-10-13&to=2026-10-19&internal=true")).status, 200);
  assert.ok(calls.at(-1).url.endsWith("sales?from=2026-10-13&to=2026-10-19"));
  assert.equal((await call("owner-inventory")).status, 401);
  assert.equal((await call("owner-inventory", "GET", undefined, cookie)).status, 200);
  assert.ok(calls.at(-1).url.endsWith("/inventory"));
  assert.equal(calls.at(-1).headers["x-owner-session"], "owner-fixture-token");
  const historicalInventory = "admin/inventory?check_in=2026-09-01&check_out=2026-09-02";
  assert.equal((await call(historicalInventory)).status, 401);
  assert.equal((await call(historicalInventory, "GET", undefined, cookie)).status, 401);
  assert.equal((await call(historicalInventory, "GET", undefined, adminCookie)).status, 200);
  assert.ok(calls.at(-1).url.endsWith(historicalInventory));
  assert.equal(calls.at(-1).headers["x-owner-session"], undefined);
  for (const path of ["admin/owner-quote", "admin/owner-applications"]) {
    const body = { owner_id: project, terms: true, adults: 2, children: 1, password: "discard-me" };
    const before = calls.length;
    assert.equal((await call(path, "POST", body)).status, 401);
    assert.equal((await call(path, "POST", body, cookie)).status, 401);
    assert.equal((await call(path, "POST", body, adminCookie, "https://another.example")).status, 403);
    assert.equal(calls.length, before, "manual booking requires administrator authentication and same origin");
    if (path.endsWith("applications")) {
      assert.equal((await call(path, "POST", { ...body, terms: false }, adminCookie)).status, 400);
    }
    assert.equal((await call(path, "POST", body, adminCookie)).status, 200);
    assert.equal(calls.at(-1).body.owner_id, project);
    assert.equal(calls.at(-1).headers["x-owner-session"], undefined);
    if (path.endsWith("applications")) {
      assert.equal(calls.at(-1).body.quoted_amount, 0);
      assert.equal(calls.at(-1).body.guest_count, 3);
      assert.equal(calls.at(-1).body.password, undefined);
      assert.equal(calls.at(-1).body.terms, undefined);
    }
  }
  const balancePath = `admin/owners/${project}/balance`;
  const balanceBody = {
    year: 2026,
    annual_nights: 8,
    carryover_nights: 0,
    expected_annual_nights: 5,
    expected_carryover_nights: 0,
  };
  assert.equal(
    (await call(balancePath, "POST", balanceBody, cookie)).status,
    401,
  );
  assert.equal(
    (
      await call(
        balancePath,
        "POST",
        balanceBody,
        adminCookie,
        "https://another.example",
      )
    ).status,
    403,
  );
  assert.equal(
    (await call(balancePath, "POST", balanceBody, adminCookie)).status,
    200,
  );
  assert.deepEqual(calls.at(-1).body, balanceBody);
  assert.equal(calls.at(-1).headers["x-owner-session"], undefined);
  assert.equal((await call("me", "GET", undefined, cookie)).status, 200);
  assert.equal(calls.at(-1).headers["x-owner-session"], "owner-fixture-token");
  const cancelPath = "owner-applications/11111111-1111-4111-8111-111111111111/cancellation";
  assert.equal((await call(cancelPath)).status, 401);
  assert.equal((await call(cancelPath, "POST", {})).status, 401);
  assert.equal((await call(cancelPath, "POST", {}, cookie, "https://another.example")).status, 403);
  assert.equal((await call(cancelPath, "GET", undefined, cookie)).status, 200);
  assert.equal(calls.at(-1).headers["x-owner-session"], "owner-fixture-token");
  assert.equal((await call(cancelPath, "POST", {}, cookie, origin, { "x-owner-session": "forged" })).status, 200);
  assert.equal(calls.at(-1).headers["x-owner-session"], "owner-fixture-token");
  assert.ok(calls.at(-1).url.endsWith(cancelPath));
  await call("quote", "POST", {}, cookie, origin, {
    "x-owner-session": "forged",
  });
  assert.equal(
    calls.at(-1).headers["x-owner-session"],
    undefined,
    "general requests cannot inherit or spoof owner identity",
  );
  await call("owner-quote", "POST", {}, cookie);
  assert.equal(calls.at(-1).headers["x-owner-session"], "owner-fixture-token");
  const response = await call(
    "applications",
    "POST",
    { terms: true, quoted_amount: 1, adults: 2, children: 1 },
    cookie,
  );
  assert.equal(response.status, 200);
  assert.equal(calls.at(-1).body.quoted_amount, 0, "PMS recomputes price");
  assert.equal(calls.at(-1).body.guest_count, 3);
  assert.equal(calls.at(-1).headers["x-owner-session"], undefined);
  assert.match(response.headers.get("cache-control"), /no-store/);
  assert.equal((await call("login", "DELETE", undefined, cookie)).status, 200);
  const paymentCall = (path, body, extra = {}) => fetch(`${origin}/api/payments/${path}/`, { method: body === undefined ? 'GET' : 'POST', headers: { Origin: origin, 'Content-Type': 'application/json', ...extra }, body: body === undefined ? undefined : JSON.stringify(body) });
  assert.equal((await paymentCall('prepare', { terms: true, payment_terms: true }, { Origin: 'https://other.test' })).status, 403);
  assert.equal((await paymentCall('prepare', { terms: true })).status, 400);
  assert.equal((await paymentCall(`${paymentOrder}/status`)).status, 401);
  const prepared = await paymentCall('prepare', { terms: true, payment_terms: true, adults: 2, children: 1, quoted_amount: 1 });
  const preparedBody = await prepared.json();
  assert.equal(prepared.status, 200); assert.equal(preparedBody.status_token, undefined);
  assert.equal(calls.at(-1).body.quoted_amount, 0); assert.equal(calls.at(-1).body.guest_count, 3);
  assert.equal(calls.at(-1).body.terms, undefined); assert.equal(calls.at(-1).body.payment_terms, undefined);
  const paymentCookie = prepared.headers.get('set-cookie'); assert.match(paymentCookie, /HttpOnly/i); assert.match(paymentCookie, /Secure/i);
  assert.equal((await paymentCall(`${paymentOrder}/status`, undefined, { Cookie: paymentCookie.split(';')[0] })).status, 200);
  // Mobile return is a cross-site POST without the original browser cookie.
  const returned = await fetch(`${origin}/api/payments/return/?order=${paymentOrder}&token=${callbackToken}`, { method: 'POST', redirect: 'manual', headers: { 'Content-Type': 'application/x-www-form-urlencoded', Origin: 'https://pg-web.nicepay.co.kr' }, body: 'AuthResultCode=0000&Amt=000000025000&AuthToken=test%2Btoken&AuthResultMsg=%C3%EB%BC%D2' });
  assert.equal(returned.status, 303); assert.equal(returned.headers.get('location'), `/reservation/payment/?order=${paymentOrder}`);
  assert.match(returned.headers.get('set-cookie'), /HttpOnly/i); assert.equal(calls.at(-1).body.fields.AuthToken, 'test+token');
  assert.equal(calls.at(-1).body.fields.Amt, '000000025000'); assert.equal(calls.at(-1).body.fields.AuthResultMsg, undefined);
  assert.equal((await call('admin/payments')).status, 401);
  assert.equal((await call(`admin/payments/${paymentOrder}/inquiry`, 'POST', {})).status, 401);
  assert.equal((await call(`admin/payments/${paymentOrder}/inquiry`, 'POST', {}, adminCookie, 'https://other.test')).status, 403);
  assert.equal((await call(`admin/payments/${paymentOrder}/refund`, 'POST', { request_id: randomUUID(), reason: '테스트' }, adminCookie, 'https://other.test')).status, 403);
  // Optional real-browser check, using an already installed Playwright runtime.
  if (process.env.SALES_PLAYWRIGHT_MODULE) {
    const { chromium } = await import(pathToFileURL(process.env.SALES_PLAYWRIGHT_MODULE).href);
    const browser = await chromium.launch({ headless: true });
    try {
      const context = await browser.newContext({ viewport: { width: 1440, height: 1000 } });
      await context.addCookies([{ name: "wave_stayg_admin", value: adminCookie.split("=")[1], url: origin, httpOnly: true, sameSite: "Strict" }]);
      const page = await context.newPage();
      // Booking fixtures use November 2026; keep browser validation independent of the wall clock.
      await page.clock.setFixedTime(new Date('2026-11-01T00:00:00+09:00'));
      async function reservationScreenshot(name) {
        await page.evaluate(async () => {
          window.scrollTo({ top: 0, behavior: 'instant' });
          await document.fonts.ready;
          await Promise.all([...document.images].map(image => { image.loading = 'eager'; return image.decode().catch(() => {}); }));
        });
        assert.deepEqual(await page.locator('main img').evaluateAll(images => images.filter(image => !image.complete || image.naturalWidth === 0).map(image => image.getAttribute('src'))), [], 'reservation images must load');
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), 'reservation has no horizontal overflow');
        await page.screenshot({ path: `design-reference/${name}.png`, fullPage: true });
      }
      const errors = [];
      page.on("pageerror", e => errors.push(e.message));
      await page.goto(`${origin}/admin/reservations/`);
      const reservations = page.getByRole('table', { name: '예약 신청 내역', exact: true });
      const sortedHeader = reservations.locator('th[aria-sort]');
      const sortButton = page.getByRole('button', { name: '숙박 일정 정렬', exact: true });
      async function visibleStayDates() {
        await reservations.locator('tbody tr td:nth-child(6)').first().waitFor();
        return reservations.locator('tbody tr td:nth-child(6)').evaluateAll(cells => cells.map(cell => cell.firstChild.textContent.trim()));
      }
      await visibleStayDates();
      const search = page.getByRole('searchbox', { name: '이름 / 전화번호' });
      await search.fill('테스트 0');
      assert.deepEqual(await visibleStayDates(), [applications[0].check_in]);
      await search.fill('1234 5678');
      assert.deepEqual(await visibleStayDates(), [applications[0].check_in]);
      await search.fill('9999');
      await reservations.getByText('표시할 예약 신청이 없습니다.').waitFor();
      await search.fill('정렬');
      await page.getByRole('button', { name: '다음', exact: true }).click();
      assert.equal((await visibleStayDates()).length, 5);
      await search.clear();
      assert.equal((await visibleStayDates()).length, 50);
      assert.equal(await sortedHeader.getAttribute('aria-sort'), 'none');
      await sortButton.click();
      const firstDates = await visibleStayDates();
      assert.equal(await sortedHeader.getAttribute('aria-sort'), 'ascending');
      await page.getByRole('button', { name: '다음', exact: true }).click();
      const ascendingDates = [...firstDates, ...await visibleStayDates()];
      assert.equal(ascendingDates.length, 55);
      assert.deepEqual(ascendingDates, applications.map(row => row.check_in).sort());
      await sortButton.click();
      assert.deepEqual(await visibleStayDates(), [...ascendingDates].reverse().slice(0, 50));
      assert.equal(await sortedHeader.getAttribute('aria-sort'), 'descending');
      assert.equal(await page.getByRole('button', { name: '이전', exact: true }).isDisabled(), true);
      await page.getByRole('button', { name: '새로고침', exact: true }).click();
      assert.deepEqual(await visibleStayDates(), [...ascendingDates].reverse().slice(0, 50));
      assert.ok(calls.some(call => call.url.includes('/admin/applications?page=2&stay_order=asc')));
      await mkdir('design-reference', { recursive: true });
      await reservations.locator('thead').screenshot({ path: 'design-reference/admin-stay-sort.png' });
      await page.getByRole('button', { name: '수분양자 명부', exact: true }).click();
      const exemption = page.getByRole('checkbox', { name: '1614호 추가비용 면제', exact: true });
      await exemption.click();
      await page.getByText('1614호 추가비용 면제를 적용했습니다. 이후 등록하는 예약부터 적용됩니다.', { exact: true }).waitFor();
      assert.equal(await exemption.isChecked(), true);
      assert.deepEqual(calls.filter(call => call.url.endsWith(`/admin/owners/${project}`)).at(-1).body, { extra_fee_exempt: true });
      await page.reload();
      await page.getByRole('button', { name: '수분양자 명부', exact: true }).click();
      await exemption.waitFor();
      assert.equal(await exemption.isChecked(), true);
      await page.route('**/api/pms/admin/inventory/**', route => route.fulfill({ contentType: 'application/json', body: JSON.stringify([{ name: 'PDO', available: 2 }]) }));
      await page.route('**/api/pms/admin/owner-quote/**', route => route.fulfill({ contentType: 'application/json', body: JSON.stringify({ extra_fee_exempt: true, room_amount: 0, upgrade_amount: 0, guest_fee: 0, bedding_fee: 0, total: 0, owned_type: 'DDM' }) }));
      await page.getByRole('button', { name: '수분양자 수동 예약', exact: true }).click();
      await page.getByRole('combobox', { name: /예약할 수분양자/ }).selectOption(project);
      const manual = page.getByRole('region', { name: '수분양자 수동 예약', exact: true });
      await manual.getByLabel('체크인', { exact: true }).fill('2026-12-20');
      await manual.getByRole('button', { name: '객실 확인', exact: true }).click();
      await manual.getByText('추가비용 면제 대상입니다.', { exact: false }).waitFor();
      await manual.getByLabel('4세 이상', { exact: true }).fill('3');
      await manual.getByLabel('추가 침구(세트)', { exact: true }).fill('1');
      await manual.getByRole('button', { name: '요금 확인', exact: true }).click();
      await manual.getByText('추가비용 면제 적용 ·', { exact: false }).waitFor();
      assert.match(await manual.getByRole('status').innerText(), /총 0원/);
      assert.doesNotMatch(await manual.innerText(), /차액의 50%가 추가/);
      await manual.screenshot({ path: 'design-reference/owner-fee-exemption.png' });
      await manual.getByRole('button', { name: '닫기', exact: true }).click();
      await page.unroute('**/api/pms/admin/inventory/**');
      await page.unroute('**/api/pms/admin/owner-quote/**');
      await exemption.click();
      await page.getByText('1614호 추가비용 면제를 해제했습니다. 이후 등록하는 예약부터 적용됩니다.', { exact: true }).waitFor();
      assert.equal(await exemption.isChecked(), false);
      await page.getByRole('button', { name: '1614호 잔여 박수 수정', exact: true }).click();
      const balanceForm = page.getByRole('form', { name: '1614호 잔여 박수 수정', exact: true });
      await balanceForm.getByLabel('매년 추가 박수 (2027년부터)', { exact: true }).fill('5');
      assert.equal(await balanceForm.getByLabel('올해', { exact: true }).inputValue(), '8');
      await balanceForm.screenshot({ path: 'design-reference/owner-annual-bonus.png' });
      await balanceForm.getByRole('button', { name: '저장', exact: true }).click();
      await page.getByText('매년 추가 5박 (2027년부터)', { exact: true }).waitFor();
      await page.getByText('2027년 선사용 0 · 예약 가능 20', { exact: true }).waitFor();
      const bonusCall = calls.filter(call => call.url.includes(`/admin/owners/${project}/balance`)).at(-1);
      assert.equal(bonusCall.body.annual_bonus_nights, 5);
      assert.equal(bonusCall.body.expected_annual_bonus_nights, 0);
      assert.equal(bonusCall.body.annual_nights, 8);
      await page.getByRole('button', { name: '1614호 잔여 박수 수정', exact: true }).click();
      assert.equal(await balanceForm.getByLabel('매년 추가 박수 (2027년부터)', { exact: true }).inputValue(), '5');
      await balanceForm.getByRole('button', { name: '취소', exact: true }).click();
      // Static guides remain usable even when the live pricing API is unavailable.
      let guidePriceRequests = 0;
      await page.route('**/api/pms/sales/**', route => {
        guidePriceRequests++;
        return route.fulfill({ status: 503, contentType: 'application/json', body: JSON.stringify({ error: 'Pricing unavailable' }) });
      });
      await page.route('**/api/pms/me/', route => route.fulfill({ contentType: 'application/json', body: JSON.stringify({ id: project, login_id: '301', name: '안내 검증', room_type_name: 'DDM', annual_nights: 5, carryover_nights: 0 }) }));
      await mkdir('design-reference', { recursive: true });
      for (const path of ['/rooms/', '/owners/']) {
        await page.goto(`${origin}${path}`);
        const guide = page.locator('#room-rates');
        await guide.getByRole('tab', { name: '비수기', exact: true }).waitFor();
        assert.equal(await guide.locator('tbody tr').count(), 11);
        const standard = guide.getByRole('row').filter({ has: page.getByRole('rowheader', { name: '스탠다드 더블 X', exact: true }) });
        assert.equal(await standard.locator('td').first().locator('s').textContent(), '55,000');
        assert.equal(await standard.locator('td').first().locator('strong').textContent(), '50,000');
        assert.equal(await guide.locator('input[type=date]').count(), 0);
        assert.doesNotMatch(await guide.innerText(), /요금 미설정|접수 중지|확인 중|Pricing unavailable/);
        const guest = guide.locator('.service-rate-guide p').first();
        assert.match(await guest.innerText(), path === '/owners/' ? /11,000/ : /22,000/);
        await guide.getByRole('tab', { name: '준성수기', exact: true }).click();
        assert.equal(await standard.locator('td').first().textContent(), '75,000');
        await guide.getByRole('tab', { name: '성수기', exact: true }).click();
        assert.equal(await standard.locator('td').count(), 6);
        assert.equal(await standard.locator('td').first().textContent(), '125,000');
        assert.equal(await standard.locator('td').nth(3).textContent(), '178,000');
        await guide.screenshot({ path: `design-reference/static-rates-${path.includes('owners') ? 'owners' : 'rooms'}-desktop.png` });
        await page.setViewportSize({ width: 390, height: 844 });
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), 'static guide has no mobile page overflow');
        await guide.screenshot({ path: `design-reference/static-rates-${path.includes('owners') ? 'owners' : 'rooms'}-mobile.png` });
        await page.setViewportSize({ width: 1440, height: 1000 });
      }
      assert.equal(guidePriceRequests, 0, 'room and owner guides do not request configured sales prices');
      await page.unroute('**/api/pms/sales/**');
      await page.unroute('**/api/pms/me/');
      const savedSales = structuredClone(sales);
      sales = { ...sales, revision: null, config: { ...sales.config, tariffs: [], is_enabled: false } };
      await page.goto(`${origin}/admin/settings/`);
      await page.getByLabel("디럭스 더블 마운틴 주중 정상가", { exact: true }).waitFor();
      assert.equal(await page.getByLabel("디럭스 더블 마운틴 주중 정상가", { exact: true }).inputValue(), "65000");
      assert.equal(await page.getByLabel("디럭스 더블 마운틴 금요일 정상가", { exact: true }).inputValue(), "85000");
      assert.equal(await page.getByLabel("디럭스 더블 마운틴 토요일·공휴일 전일 실제 판매가", { exact: true }).textContent(), "100,000원");
      assert.equal(sales.config.tariffs.length, 0, "initial values remain an unsaved draft");
      await page.getByLabel("변경 사유", { exact: true }).fill("금액표 초기값 설정");
      await page.getByRole("button", { name: "PMS에 설정 저장", exact: true }).click();
      await page.getByText("PMS에 저장했습니다. 새 견적과 예약에 바로 적용됩니다.").waitFor();
      assert.equal(sales.config.is_enabled, false);
      assert.deepEqual(sales.config.tariffs[0].friday, { base_amount: 85000, discount_amount: 5000, sale_amount: 80000 });
      await page.reload();
      await page.getByLabel("디럭스 더블 마운틴 금요일 정상가", { exact: true }).waitFor();
      assert.equal(await page.getByLabel("디럭스 더블 마운틴 금요일 정상가", { exact: true }).inputValue(), "85000");
      sales = savedSales;
      await page.goto(`${origin}/admin/settings/`);
      await page.getByLabel("디럭스 더블 마운틴 주중 할인액", { exact: true }).waitFor();
      assert.equal(await page.getByLabel("디럭스 더블 마운틴 주중 할인액", { exact: true }).inputValue(), "0", "existing saved prices are preserved");
      await page.getByLabel("디럭스 더블 마운틴 주중 할인액", { exact: true }).fill("5000");
      assert.equal(await page.getByLabel("디럭스 더블 마운틴 주중 실제 판매가", { exact: true }).textContent(), "60,000원");
      await page.getByLabel("변경 사유", { exact: true }).fill("할인 필드 UI 검증");
      await page.getByRole("button", { name: "PMS에 설정 저장", exact: true }).click();
      await page.getByText("PMS에 저장했습니다. 새 견적과 예약에 바로 적용됩니다.").waitFor();
      await page.reload();
      await page.getByLabel("디럭스 더블 마운틴 주중 할인액", { exact: true }).waitFor();
      assert.equal(await page.getByLabel("디럭스 더블 마운틴 주중 할인액", { exact: true }).inputValue(), "5000");
      assert.equal(await page.getByLabel('수분양자 예약 허용', { exact: true }).count(), 0);
      const batch = page.locator("section").filter({ has: page.getByRole("heading", { name: "날짜별 판매 상태·요금", exact: true }) });
      await batch.getByRole("checkbox", { name: "디럭스 더블 마운틴", exact: true }).check();
      await batch.getByLabel("날짜별 판매 상태", { exact: true }).selectOption("block");
      await batch.getByLabel("판매 불가 사유 (선택)", { exact: true }).fill("시설 점검");
      await batch.getByRole("button", { name: "선택 기간에 편집 적용", exact: true }).click();
      await page.getByLabel("변경 사유", { exact: true }).fill("방막기 UI 검증");
      await page.getByRole("button", { name: "PMS에 설정 저장", exact: true }).click();
      await page.getByText("PMS에 저장했습니다. 새 견적과 예약에 바로 적용됩니다.").waitFor();
      assert.equal(sales.config.blocks.length, 1);
      assert.equal(sales.config.blocks[0].reason, "시설 점검");
      await mkdir("design-reference", { recursive: true });
      await page.screenshot({ path: "design-reference/sales-settings-desktop.png", fullPage: true });
      await page.setViewportSize({ width: 390, height: 844 });
      await page.screenshot({ path: "design-reference/sales-settings-mobile.png", fullPage: true });
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), "mobile page has no horizontal overflow");
      assert.deepEqual(errors, []);
      await page.setViewportSize({ width: 390, height: 844 });
      await page.route('https://pg-web.nicepay.co.kr/v3/common/js/nicepay-pgweb.js', route => route.fulfill({ contentType: 'text/javascript', body: `window.goPay = function(form) { sessionStorage.setItem('nicepayLaunches', String(Number(sessionStorage.getItem('nicepayLaunches') || 0) + 1)); const field = document.createElement('input'); field.type='hidden'; field.name='AuthResultCode'; field.value='0000'; form.appendChild(field); window.nicepaySubmit(); };` }));
      await page.goto(origin);
      await page.getByRole('link', { name: '예약&조회', exact: true }).click();
      await page.waitForURL('**/reservation/');
      await page.goto(`${origin}/reservation/book/?check_in=2026-11-10&check_out=2026-11-11&adults=3`);
      assert.equal(await page.getByLabel('체크인', { exact: true }).inputValue(), '2026-11-10');
      assert.equal(await page.getByLabel('체크아웃', { exact: true }).inputValue(), '2026-11-11');
      await page.setViewportSize({ width: 1920, height: 1080 });
      await reservationScreenshot('reservation-step1-desktop');
      await page.setViewportSize({ width: 390, height: 844 });
      await reservationScreenshot('reservation-step1-mobile');
      await page.setViewportSize({ width: 1920, height: 1080 });
      await page.getByRole('button', { name: '다음 → 객실 선택', exact: true }).click();
      await page.getByText('인원 초과', { exact: true }).waitFor();
      assert.equal(await page.getByRole('button', { name: '다음 → 예약자 정보', exact: true }).isDisabled(), true);
      await page.getByRole('button', { name: '← 이전', exact: true }).click();
      await page.getByRole('button', { name: '성인 줄이기', exact: true }).click();
      inventoryOpen = false;
      await page.getByRole('button', { name: '다음 → 객실 선택', exact: true }).click();
      await page.getByText('판매 불가', { exact: true }).waitFor();
      assert.equal(await page.getByRole('radio').isDisabled(), true);
      await page.getByText('디럭스 더블 마운틴 · 잔여 2실', { exact: true }).waitFor();
      inventoryOpen = true;
      await page.getByRole('button', { name: '← 이전', exact: true }).click();
      await page.getByRole('button', { name: '다음 → 객실 선택', exact: true }).click();
      await page.getByRole('radio').check();
      await reservationScreenshot('reservation-step2-desktop');
      await page.setViewportSize({ width: 390, height: 844 });
      await reservationScreenshot('reservation-step2-mobile');
      await page.setViewportSize({ width: 1920, height: 1080 });
      await page.getByRole('button', { name: '다음 → 예약자 정보', exact: true }).click();
      await page.getByRole('button', { name: '← 이전', exact: true }).click();
      await page.getByRole('button', { name: '← 이전', exact: true }).click();
      await page.getByRole('button', { name: '아동 늘리기', exact: true }).click();
      assert.equal(await page.getByRole('complementary', { name: '예약 요약' }).getByText('총액', { exact: true }).count(), 0, 'changing occupancy invalidates the old quote');
      await page.getByRole('button', { name: '아동 줄이기', exact: true }).click();
      await page.getByRole('button', { name: '다음 → 객실 선택', exact: true }).click();
      await page.getByRole('button', { name: '다음 → 예약자 정보', exact: true }).click();
      await page.getByLabel('예약자 이름', { exact: true }).fill('결제 테스트');
      await page.getByLabel('예약자 연락처 · 알림톡 수신', { exact: true }).fill('01012345678');
      await page.getByRole('checkbox', { name: '예약자와 실제 투숙객이 같습니다.', exact: true }).uncheck();
      await page.getByLabel('실제 투숙객 이름', { exact: true }).fill('투숙 테스트');
      await page.getByLabel('투숙객 연락처', { exact: true }).fill('01012345678');
      await page.locator('input[name=password]').fill('fixture-password');
      await page.locator('input[name=terms]').check();
      await reservationScreenshot('reservation-step3-desktop');
      await page.setViewportSize({ width: 390, height: 844 });
      await reservationScreenshot('reservation-step3-mobile');
      await page.setViewportSize({ width: 1920, height: 1080 });
      assert.equal(await page.getByRole('button', { name: '결제', exact: true }).isDisabled(), true);
      await page.locator('input[name=payment_terms]').check();
      await reservationScreenshot('reservation-payment-consent-desktop');
      await page.setViewportSize({ width: 390, height: 844 });
      await reservationScreenshot('reservation-payment-consent-mobile');
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
      failPaymentPrepare = true;
      await page.getByRole('button', { name: '결제', exact: true }).click();
      await page.getByRole('alert').filter({ hasText: '요청 결과를 확인하지 못했습니다.' }).waitFor();
      assert.equal(await page.getByLabel('예약자 이름', { exact: true }).inputValue(), '결제 테스트');
      assert.equal(await page.locator('input[name=payment_terms]').isChecked(), true);
      assert.equal(await page.evaluate(() => sessionStorage.getItem('nicepayLaunches')), null);
      const preparesBefore = calls.filter(call => call.url.endsWith('/payments/prepare')).length;
      await page.getByRole('button', { name: '결제', exact: true }).click();
      // One click must prepare the payment and launch the SDK, with no second checkout button.
      await page.getByRole('heading', { name: '결제 완료 · 예약 접수', exact: true }).waitFor();
      await page.getByText(reservationNumber, { exact: true }).waitFor();
      assert.equal(await page.getByRole('link', { name: '예약 조회', exact: true }).getAttribute('href'), `/reservation/lookup/?id=${reservationNumber}`);
      assert.equal(calls.filter(call => call.url.endsWith('/payments/prepare')).length, preparesBefore + 1);
      assert.equal(await page.evaluate(() => sessionStorage.getItem('nicepayLaunches')), '1');
      const prepareCall = calls.findLast(call => call.url.endsWith('/payments/prepare'));
      assert.equal(prepareCall.body.adults, 2); assert.equal(prepareCall.body.booker_name, '결제 테스트');
      assert.equal(prepareCall.body.guest_name, '투숙 테스트'); assert.equal(prepareCall.body.pricing_revision, sales.revision);
      await reservationScreenshot('payment-result-mobile');
      await page.setViewportSize({ width: 1920, height: 1080 });
      await reservationScreenshot('payment-result-desktop');
      paymentStatus = 'manual_review';
      await page.getByRole('button', { name: '상태 새로고침', exact: true }).click();
      await page.getByRole('heading', { name: '관리자 확인 중', exact: true }).waitFor();
      assert.equal(await page.locator('img[src$="success-check.svg"]').count(), 0);
      paymentStatus = 'failed';
      await page.getByRole('button', { name: '상태 새로고침', exact: true }).click();
      await page.getByRole('heading', { name: '결제 미완료 · 예약 취소', exact: true }).waitFor();
      await page.getByText('해당 예약은 종료되었습니다. 다시 예약하려면 객실과 요금을 새로 조회해 주세요.', { exact: true }).waitFor();
      paymentStatus = 'paid';
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
      await page.goto(`${origin}/reservation/lookup/?id=${reservationNumber}`);
      await page.setViewportSize({ width: 1920, height: 1080 });
      await reservationScreenshot('reservation-lookup-desktop');
      await page.getByLabel('조회 비밀번호', { exact: true }).fill('wrong-password');
      await page.getByRole('button', { name: '예약 조회하기', exact: true }).click();
      await page.getByRole('alert').filter({ hasText: '예약번호 또는 비밀번호' }).waitFor();
      await page.getByLabel('조회 비밀번호', { exact: true }).fill('fixture-password');
      await page.getByRole('button', { name: '예약 조회하기', exact: true }).click();
      await page.getByText('결제 완료 · 예약 접수', { exact: true }).waitFor();
      await reservationScreenshot('reservation-detail-desktop');
      await page.setViewportSize({ width: 390, height: 844 });
      await reservationScreenshot('reservation-detail-mobile');
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
      await page.getByRole('button', { name: '다른 예약 조회하기', exact: true }).click();
      await reservationScreenshot('reservation-lookup-mobile');
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
      await page.goto(`${origin}/admin/payments/`);
      await page.getByRole('button', { name: '거래 다시 조회', exact: true }).click();
      await page.getByText('거래 확인: 접수 대기', { exact: true }).waitFor();
      assert.equal(paymentStatus, 'paid');
      assert.ok(calls.some(call => call.url.endsWith(`/admin/payments/${paymentOrder}/inquiry`)));
      await page.getByRole('button', { name: '전액 환불', exact: true }).click();
      await page.getByLabel('환불 사유', { exact: true }).fill('브라우저 환불 요청 테스트');
      page.once('dialog', dialog => dialog.accept());
      await page.getByRole('button', { name: '확인 후 처리', exact: true }).click();
      await page.getByText('환불 처리 중', { exact: true }).waitFor();
      await page.screenshot({ path: 'design-reference/payment-admin-mobile.png', fullPage: true });
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
      assert.deepEqual(errors, []);
      console.log('Payment HTTP/browser checks passed: cookies, CSRF, raw mobile return, price stripping, official SDK callback and result page.');
      console.log("Sales settings browser checks passed: discount input, calculated price, save/reload, stop-sale and mobile layout.");
    } finally { await browser.close(); }
  }
  console.log(
    "PMS proxy HTTP checks passed: admin auth, CSRF, route allowlist, owner cookies, scope separation and server-side pricing.",
  );
} finally {
  child.kill();
  if (child.exitCode === null) await once(child, "exit");
  await new Promise((resolve) => pms.close(resolve));
}
