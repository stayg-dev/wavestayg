"use client";
import Link from "next/link";
import { NicepayCheckout } from './nicepay-checkout';
import { paymentRequest, type PaymentConfiguration, type PreparedPayment } from '@/lib/payments';
import { roomTypeLabel } from "@/lib/room-type-labels";
import { RateTable, ServiceRateGuide } from "./rate-guide";
import { OwnerCheckInCalendar } from "./owner-check-in-calendar";
import { bookingToday, firstOwnerCheckIn, ownerCheckInAllowed, shiftBookingDate } from "@/lib/owner-booking-dates";
import { useEffect, useState, type FormEvent, type ReactNode } from "react";

export type BookingQuote = {
  extra_fee_exempt?: boolean;
  pricing_revision?: string | null;
  room_amount: number;
  upgrade_amount: number;
  guest_fee: number;
  bedding_fee: number;
  total: number;
  owned_type: string | null;
};
export type Application = {
  reservation_number?: string;
  payment_order_id?: string | null;
  id: string;
  is_db_only?: boolean;
  is_pre_deducted?: boolean;
  kind: string;
  owner_id: string | null;
  owner_login_id?: string | null;
  owner_name?: string | null;
  status: string;
  check_in: string;
  check_out: string;
  room_count: number;
  room_type_name: string;
  guest_name: string;
  phone: string;
  booker_name?: string;
  booker_phone?: string;
  guest_count: number;
  quoted_amount: number;
  pricing: BookingQuote | null;
  note: string;
  admin_note: string;
  report_ids: string[];
  is_peak: boolean;
  allocation?: { year: number; annual: number; carry: number; additional_years?: { year: number; annual: number; carry: number }[] } | null;
};
export type Owner = {
  extra_fee_exempt?: boolean;
  id: string;
  login_id: string;
  name: string;
  phone: string;
  room_type_name: string;
  annual_nights: number;
  carryover_nights: number;
  benefit_year: number;
  next_benefit_year?: number;
  next_year_advance_nights?: number;
  next_year_remaining_nights?: number;
  annual_bonus_nights?: number;
  carryover_editable: boolean;
  is_active: boolean;
};
export type Inventory = {
  name: string;
  available: number;
  is_open?: boolean;
  room_numbers?: string[];
};
export type PageResult<T> = { items: T[]; total: number; page: number };
export const statusText: Record<string, string> = {
  payment_pending: '결제 확인 중',
  pending: "기존 신청 · 이관 대기",
  approved: "PMS 등록 완료",
  registered: "PMS 등록 완료",
  rejected: "반려",
  cancelled: "취소",
};
export function applicationStatusText(row: Application) {
  return row.is_db_only && ["registered", "approved"].includes(row.status)
    ? "DB 등록 완료" : statusText[row.status] ?? row.status;
}
export async function bookingRequest<T>(
  path: string,
  method = "GET",
  body?: unknown,
): Promise<T> {
  const response = await fetch(
    `/api/pms/${path.split("?")[0]}/${path.includes("?") ? `?${path.split("?")[1]}` : ""}`,
    {
      method,
      cache: "no-store",
      headers:
        body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    },
  );
  const data = await response.json();
  if (!response.ok)
    throw new Error(data.error ?? "요청을 처리하지 못했습니다.");
  return data;
}
export function PortalShell({
  children,
  title,
  navigation,
  className = "",
}: {
  children: ReactNode;
  title: string;
  navigation?: ReactNode;
  className?: string;
}) {
  return (
    <main id="main" className={`booking-portal ${className}`}>
      <header>
        <Link href="/">WAVE STAY-G · 양양</Link>
        {navigation ?? <nav>
          <Link href="/rooms/">객실 안내</Link>
          <Link href="/reservation/book/">일반 예약</Link>
          <Link href="/reservation/lookup/">예약 조회</Link>
          <Link href="/owners/">수분양자</Link>
        </nav>}
      </header>
      <h1>{title}</h1>
      {children}
    </main>
  );
}
export function ApplicationCard({ row, children, statusLabel }: { row: Application; children?: ReactNode; statusLabel?: string }) {
  return (
    <article className="portal-card">
      <div className="portal-row">
        <strong>
          {roomTypeLabel(row.room_type_name)} · {row.room_count}실
        </strong>
        <span className={`booking-status ${row.status}`}>
          {statusLabel ?? applicationStatusText(row)}
        </span>
      </div>
      <p>
        {row.check_in} ~ {row.check_out} · {row.guest_count}명
      </p>
      <p>
        투숙객 {row.guest_name} · {row.phone}
      </p>
      {row.kind === "owner" && row.allocation && <p>
        혜택 차감: {[row.allocation, ...(row.allocation.additional_years ?? [])].map(a => `${a.year}년 ${a.annual + a.carry}박 (연간 ${a.annual}박·이월 ${a.carry}박)`).join(" / ")}
      </p>}
      {row.booker_name && <p>예약자 {row.booker_name} · {row.booker_phone}</p>}
      {row.kind !== "owner" && (
        <p className="portal-reference">예약번호: {row.reservation_number ?? row.id}</p>
      )}
      <p>금액 {row.quoted_amount.toLocaleString()}원 · {row.payment_order_id ? '온라인 카드 결제' : '현장 정산'}</p>
      {row.payment_order_id && <p><Link href={`/reservation/payment/?order=${row.payment_order_id}`}>결제·환불 상태 확인</Link></p>}
      {row.pricing?.owned_type && (
        <p>
          보유 타입: {roomTypeLabel(row.pricing.owned_type)} · 업그레이드 차액 50%{" "}
          {row.pricing.upgrade_amount.toLocaleString()}원 · 인원 추가{" "}
          {row.pricing.guest_fee.toLocaleString()}원 · 침구{" "}
          {row.pricing.bedding_fee.toLocaleString()}원
        </p>
      )}
      {row.note && <p className="portal-note">{row.note}</p>}
      {row.admin_note && (
        <p className="portal-note">관리자 안내: {row.admin_note}</p>
      )}
      {children}
    </article>
  );
}
export function OwnerPolicy() {
  return (
    <details className="portal-card" open>
      <summary>수분양자 이용 조건 · 취소 및 이월 안내</summary>
      <ul>
        <li>
          2026년 5박, 2027년부터 연 15박. 객실 수 × 숙박 일수만큼 신청 접수 시
          차감합니다.
        </li>
        <li>비수기는 입실 최소 5일 전까지 신청해야 하며, 신청 1건당 최대 2실·3박입니다. 하루 신청 횟수 제한은 없습니다.</li>
        <li>연말·연초에 걸친 숙박은 각 숙박일의 연도에서 차감합니다. 다음 연도 예약은 기본 15박과 개인별 추가 부여분 내에서 선사용할 수 있으며, 아직 확정되지 않은 이월분은 미리 사용할 수 없습니다.</li>
        <li>
          성수기(7~8월)는 입실 최소 14일 전까지 신청해야 합니다. 연 1회, 1실·최대 3박이며 운영 일정은 관리자가 확인합니다.
        </li>
        <li>
          예약은 본인 계정으로, 실제 투숙은 다른 분도 가능합니다. 본인은 신분증,
          다른 투숙객은 예약자명과 예약 확인 내용을 제시해 주세요.
        </li>
        <li>
          동일 타입은 무료입니다. 상위 타입은 판매가 차액의 50%를 현장에서
          정산하며 관리자 확인이 필요합니다.
        </li>
        <li>
          7일 전까지 취소는 무료, 3일 전 취소는 박수 50% 차감(내림), 2일 전부터 당일까지
          취소·노쇼는 100% 차감입니다. 그 외 구간은 관리자에게 문의해 주세요.
        </li>
        <li>
          미사용 연간 부여 박수는 최대 50%(내림)를 다음 해 3월 31일까지
          이월합니다. 2026년 혜택은 12월 31일 소멸하며 이월하지 않습니다.
        </li>
      </ul>
      <p>
        신청 접수 후 호텔에서 확인하여 예약자에게 확정 알림톡을 발송합니다.
        예약 취소는 내 예약 신청에서 할 수 있습니다. 별도 확인이 필요한 취소 및 일정 변경은 프런트에 문의해 주세요.
      </p>
    </details>
  );
}
export function BookingApplicationForm({
  owner,
  onApplied,
  adminOwnerBooking = false,
  dbOnly = false,
  preDeducted = false,
  onBusyChange,
  initial,
}: {
  owner?: Owner;
  onApplied: (row: Application) => void;
  adminOwnerBooking?: boolean;
  dbOnly?: boolean;
  preDeducted?: boolean;
  onBusyChange?: (busy: boolean) => void;
  initial?: { check_in: string; check_out: string; adults: number; room_type: string };
}) {
  const [dates, setDates] = useState({ check_in: initial?.check_in ?? '', check_out: initial?.check_out ?? '' });
  const [inventory, setInventory] = useState<Inventory[] | null>(null);
  const [type, setType] = useState(owner?.room_type_name ?? initial?.room_type ?? '');
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const [requestId, setRequestId] = useState("");
  const [quote, setQuote] = useState<BookingQuote | null>(null);
  const [paymentConfig, setPaymentConfig] = useState<PaymentConfiguration | null>(null);
  const [prepared, setPrepared] = useState<PreparedPayment | null>(null);
  useEffect(() => {
    if (owner) return;
    let active = true;
    paymentRequest<PaymentConfiguration>('config').then(data => { if (active) setPaymentConfig(data); }).catch((e: Error) => { if (active) setError(e.message); });
    return () => { active = false; };
  }, [owner]);
  function changeBusy(value: boolean) {
    setBusy(value);
    onBusyChange?.(value);
  }
  const today = bookingToday();
  const validDates = !!dates.check_in && dates.check_out > dates.check_in &&
    (adminOwnerBooking || !owner || (ownerCheckInAllowed(dates.check_in, today) && dates.check_out <= shiftBookingDate(dates.check_in, 3)));
  async function preview(form: HTMLFormElement) {
    const fields = new FormData(form);
    changeBusy(true);
    setError("");
    try {
      setQuote(
        await bookingRequest<BookingQuote>(
          adminOwnerBooking ? "admin/owner-quote" : owner ? "owner-quote" : "quote",
          "POST",
          {
            ...dates,
            ...(adminOwnerBooking && owner ? { owner_id: owner.id } : {}),
            ...(adminOwnerBooking ? { is_db_only: dbOnly } : {}),
            room_type_name: type,
            room_count: Number(fields.get("room_count") ?? 1),
            adults: Number(fields.get("adults")),
            children: owner ? 0 : Number(fields.get("children")),
            extra_bedding: Number(fields.get("extra_bedding")),
          },
        ),
      );
    } catch (e) {
      setError((e as Error).message);
    } finally {
      changeBusy(false);
    }
  }
  async function check() {
    if (!validDates) return;
    changeBusy(true);
    setError("");
    setInventory(null);
    try {
      const rows = await bookingRequest<Inventory[]>(
        `${adminOwnerBooking ? "admin/inventory" : owner ? "owner-inventory" : "inventory"}?${new URLSearchParams(dates)}`,
      );
      setInventory(rows);
      setType(rows.find((r) => r.name === type || roomTypeLabel(r.name) === type)?.name ?? rows[0]?.name ?? '');
    } catch (e) {
      setError((e as Error).message);
    } finally {
      changeBusy(false);
    }
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!inventory || !validDates) return;
    if (!quote) {
      setError("신청 전 요금을 확인해 주세요.");
      return;
    }
    const fields = new FormData(event.currentTarget);
    const id = requestId || crypto.randomUUID();
    setRequestId(id);
    changeBusy(true);
    setError("");
    try {
      const input = {
          id,
          ...(quote.pricing_revision ? { pricing_revision: quote.pricing_revision } : {}),
          ...(adminOwnerBooking && owner ? { owner_id: owner.id } : {}),
          ...(adminOwnerBooking ? { is_db_only: dbOnly, is_pre_deducted: preDeducted } : {}),
          ...dates,
          room_count: Number(fields.get("room_count") ?? 1),
          room_type_name: type,
          guest_name: fields.get("guest_name"),
          phone: fields.get("phone"),
          ...(!owner ? { booker_name: fields.get("booker_name"), booker_phone: fields.get("booker_phone") } : {}),
          guest_count: Number(fields.get("guest_count") ?? 1),
          note: fields.get("note"),
          adults: Number(fields.get("adults")),
          children: owner ? 0 : Number(fields.get("children")),
          extra_bedding: Number(fields.get("extra_bedding")),
          password: fields.get("password"),
          terms: fields.get("terms") === "on",
        };
      if (!owner) {
        if (!paymentConfig || (paymentConfig.enabled && !paymentConfig.ready)) throw new Error('온라인 결제 준비 중입니다. 프런트에 문의해 주세요.');
        if (paymentConfig.enabled) {
          setPrepared(await paymentRequest<PreparedPayment>('prepare', { ...input, policy_version: paymentConfig.policy_version, payment_terms: fields.get('payment_terms') === 'on' }));
          return;
        }
      }
      const row = await bookingRequest<Application>(adminOwnerBooking ? 'admin/owner-applications' : owner ? 'owner-applications' : 'applications', 'POST', input);
      setRequestId("");
      onApplied(row);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      changeBusy(false);
    }
  }
  if (prepared) return <NicepayCheckout prepared={prepared} />;
  return (
    <section className="portal-card">
      <h2>{preDeducted ? "이미 차감된 이용 내역 입력" : dbOnly ? "DB 등록 정보 입력" : adminOwnerBooking ? "전화 예약 정보 입력" : "예약 신청"}</h2>
      <p>
        {preDeducted ? "이미 박수가 반영된 이용 내역만 저장합니다. 잔여 박수 변경, PMS 판매일보 생성과 알림톡 발송은 하지 않습니다." : dbOnly ? "예약 내역을 저장하고 잔여 박수를 차감합니다. PMS 판매일보 생성과 알림톡 발송은 하지 않습니다." : adminOwnerBooking
          ? "등록하면 PMS 판매일보 생성 후 입력한 투숙객 연락처로 예약확정 알림톡이 자동 발송됩니다."
          : "신청하면 호텔 예약 시스템에 자동 접수됩니다. 호텔에서 예약 내용을 확인한 후 예약자에게 확정 알림톡을 발송합니다."}
      </p>
      <form
        onSubmit={submit}
        onChange={(e) => {
          const target = e.target;
          if (
            (target instanceof HTMLInputElement &&
              ["date", "number"].includes(target.type)) ||
            target instanceof HTMLSelectElement
          )
            setQuote(null);
        }}
      >
        <fieldset disabled={busy}>
          <div className="portal-grid">
            {owner && !adminOwnerBooking ? <OwnerCheckInCalendar value={dates.check_in} today={today} onChange={(check_in) => {
              setDates({ check_in, check_out: shiftBookingDate(check_in, 1) });
              setInventory(null);
              setQuote(null);
            }} /> : <label>
              체크인
              <input
                required
                type="date"
                value={dates.check_in}
                onChange={(e) => {
                  const check_in = e.target.value;
                  setDates(adminOwnerBooking
                    ? { check_in, check_out: check_in ? shiftBookingDate(check_in, 1) : "" }
                    : { ...dates, check_in });
                  setInventory(null);
                  setQuote(null);
                }}
              />
            </label>}
            <label>
              체크아웃
              <input
                required
                type="date"
                value={dates.check_out}
                min={adminOwnerBooking ? (dates.check_in ? shiftBookingDate(dates.check_in, 1) : undefined) : owner ? shiftBookingDate(dates.check_in || firstOwnerCheckIn(today) || today, 1) : undefined}
                max={owner && !adminOwnerBooking && dates.check_in ? shiftBookingDate(dates.check_in, 3) : undefined}
                onChange={(e) => {
                  setDates({ ...dates, check_out: e.target.value });
                  setInventory(null);
                }}
              />
            </label>
          </div>
          <button
            type="button"
            onClick={check}
            disabled={!validDates}
          >
            {dbOnly ? "객실 타입 확인" : "객실 확인"}
          </button>
          {inventory && (
            <>
              <div className="portal-grid">
                <label>
                  희망 객실 타입
                  <select
                    required
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                  >
                    {inventory.map((r) => (
                      <option
                        key={r.name}
                        value={r.name}
                        disabled={!dbOnly && (r.available < 1 || (!owner && r.is_open === false))}
                      >
                        {roomTypeLabel(r.name)}{!dbOnly && (owner ? ` · 신청 가능 ${r.available}실` : ` · 잔여 ${r.available}실${r.is_open === false ? " · 판매 불가" : ""}`)}
                      </option>
                    ))}
                  </select>
                </label>
                {owner && (
                  <label>
                    객실 수
                    <select name="room_count">
                      <option value="1">1실</option>
                      <option value="2">2실 (비수기)</option>
                    </select>
                  </label>
                )}
              </div>
              {owner && !owner.extra_fee_exempt && type !== owner.room_type_name && (
                <p>
                  보유 타입: {roomTypeLabel(owner.room_type_name)}. 상위 타입은 판매가
                  차액의 50%가 추가되며 현장에서 정산합니다.
                </p>
              )}
              {owner && (owner.extra_fee_exempt
                ? <p>추가비용 면제 대상입니다. 객실 업그레이드·인원 추가·추가 침구 비용은 0원으로 적용됩니다.</p>
                : <ServiceRateGuide owner />)}
              <div className="portal-grid">
                {!owner && <>
                  <label>예약자 이름<input name="booker_name" required maxLength={100} autoComplete="name" /></label>
                  <label>예약자 연락처 · 알림톡 수신<input name="booker_phone" required type="tel" maxLength={30} autoComplete="tel" /></label>
                </>}
                {owner && !dbOnly && <p>{adminOwnerBooking ? "확정 알림톡은 아래 투숙객 연락처로 1건 발송합니다." : `알림톡 수신: 예약자 ${owner.name} · ${owner.phone || "등록된 연락처가 없습니다. 프런트에 문의해 주세요."}`}</p>}
                <label>
                  실제 투숙객 이름
                  <input
                    name="guest_name"
                    required
                    maxLength={100}
                    defaultValue={owner?.name}
                    autoComplete="name"
                  />
                </label>
                <label>
                  투숙객 연락처
                  <input
                    name="phone"
                    required
                    type="tel"
                    maxLength={30}
                    defaultValue={owner?.phone}
                    autoComplete="tel"
                  />
                </label>
                {
                  <>
                    <label>
                      {owner ? "4세 이상" : "8세 이상"}
                      <input
                        name="adults"
                        type="number"
                        min={1}
                        max={owner ? 8 : 4}
                        defaultValue={initial?.adults ?? 2}
                        required
                      />
                    </label>
                    {!owner && <label>
                      1~7세
                      <input
                        name="children"
                        type="number"
                        min={0}
                        max={owner ? 7 : 3}
                        defaultValue={0}
                        required
                      />
                    </label>}
                    <label>
                      추가 침구(세트)
                      <input
                        name="extra_bedding"
                        type="number"
                        min={0}
                        max={6}
                        defaultValue={0}
                        required
                      />
                    </label>
                    {!owner && (
                      <label>
                        조회 비밀번호
                        <input
                          name="password"
                          type="password"
                          minLength={8}
                          maxLength={72}
                          required
                          autoComplete="new-password"
                        />
                      </label>
                    )}
                  </>
                }
              </div>
              <label>
                요청사항
                <textarea name="note" maxLength={700} rows={3} />
              </label>
              {!owner && (
                <p>
                  요금표 기준 객실료와 인원·침구 추가 비용이 적용됩니다.
                  {paymentConfig?.enabled ? '최종 금액을 확인한 후 카드로 결제합니다.' : '결제는 현장에서 진행합니다.'}
                </p>
              )}
              <label className="portal-check">
                <input name="terms" type="checkbox" required />
                {adminOwnerBooking
                  ? "전화 예약자의 개인정보 수집·이용 및 예약 조건 동의를 확인했습니다."
                  : "예약 처리를 위한 이름·연락처 수집 및 이용 조건에 동의합니다."}
              </label>
              {!owner && paymentConfig?.enabled && <>
                <details className="portal-card"><summary>결제·취소 규정</summary><p style={{ whiteSpace: 'pre-wrap' }}>{paymentConfig.policy_text || '취소 규정 등록을 준비 중입니다.'}</p></details>
                <label className="portal-check"><input name="payment_terms" type="checkbox" required />결제 금액과 취소·환불 규정을 확인하고 동의합니다.</label>
              </>}
              <button
                type="button"
                onClick={(e) => {
                  if (e.currentTarget.form) void preview(e.currentTarget.form);
                }}
              >
                요금 확인
              </button>
              {quote && (
                <p role="status">
                  {quote.extra_fee_exempt ? '추가비용 면제 적용 · ' : <>{owner
                    ? `업그레이드 차액 50% ${quote.upgrade_amount.toLocaleString()}`
                    : `객실료 ${quote.room_amount.toLocaleString()}`}
                  원 + 인원 추가 {quote.guest_fee.toLocaleString()}원 + 침구{" "}
                  {quote.bedding_fee.toLocaleString()}원 ={" "}</>}
                  <strong>총 {quote.total.toLocaleString()}원</strong>
                </p>
              )}
              <button
                disabled={
                  !inventory.some((r) => r.name === type && (dbOnly || (r.available > 0 && (!!owner || r.is_open !== false)))) ||
                  !quote || (!owner && (!paymentConfig || (paymentConfig.enabled && !paymentConfig.ready)))
                }
                type="submit"
              >
                {busy ? "처리 중…" : preDeducted ? "이미 차감된 내역 등록" : dbOnly ? "DB만 등록 · 박수 차감" : adminOwnerBooking ? "수동 예약 등록" : !owner && paymentConfig?.enabled ? '카드 결제 준비' : "예약 신청"}
              </button>
            </>
          )}
        </fieldset>
      </form>
      {error && (
        <p role="alert" className="portal-error">
          {error}
        </p>
      )}
    </section>
  );
}
export function OwnerPortal() {
  const [owner, setOwner] = useState<Owner | null>(null),
    [rows, setRows] = useState<PageResult<Application> | null>(null);
  const [page, setPage] = useState(1),
    [busy, setBusy] = useState(false),
    [error, setError] = useState(""),
    [message, setMessage] = useState("");
  async function load(n = page) {
    const info = await bookingRequest<Owner>("me");
    setOwner(info);
    setRows(
      await bookingRequest<PageResult<Application>>(`applications?page=${n}`),
    );
  }
  useEffect(() => {
    bookingRequest<Owner>("me")
      .then(setOwner)
      .catch(() => {});
  }, []);
  useEffect(() => {
    if (!owner) return;
    let cancelled = false;
    bookingRequest<PageResult<Application>>(`applications?page=${page}`)
      .then((data) => {
        if (!cancelled) setRows(data);
      })
      .catch((e) => {
        if (!cancelled) setError(e.message);
      });
    return () => {
      cancelled = true;
    };
  }, [owner, page]);
  async function login(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const fields = new FormData(e.currentTarget);
    try {
      await bookingRequest("login", "POST", Object.fromEntries(fields));
      await load();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  async function changePassword(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fields = new FormData(e.currentTarget);
    if (fields.get("password") !== fields.get("confirm")) {
      setError("새 비밀번호 확인이 일치하지 않습니다.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await bookingRequest("password", "POST", {
        current_password: fields.get("current_password"),
        password: fields.get("password"),
      });
      setOwner(null);
      setRows(null);
      setMessage("비밀번호를 변경했습니다. 다시 로그인해 주세요.");
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <PortalShell title="수분양자 예약" navigation={false}>
      <p>관리자가 발급한 아이디와 비밀번호로 로그인해 주세요.</p>
      {message && <p role="status">{message}</p>}
      {error && (
        <p role="alert" className="portal-error">
          {error}
        </p>
      )}
      {!owner ? (
        <form className="portal-card" onSubmit={login}>
          <fieldset disabled={busy}>
            <label>
              아이디
              <input
                name="login_id"
                required
                maxLength={40}
                autoComplete="username"
              />
            </label>
            <label>
              비밀번호
              <input
                name="password"
                type="password"
                required
                maxLength={72}
                autoComplete="current-password"
              />
            </label>
            <button>{busy ? "로그인 중…" : "로그인"}</button>
          </fieldset>
        </form>
      ) : (
        <>
          <section className="portal-card">
            <div className="portal-row">
              <h2>{owner.name || owner.login_id}님</h2>
              <button
                onClick={async () => {
                  try {
                    await bookingRequest("login", "DELETE");
                    setOwner(null);
                    setRows(null);
                  } catch (e) {
                    setError((e as Error).message);
                  }
                }}
              >
                로그아웃
              </button>
            </div>
            <p>
              잔여 {owner.annual_nights + owner.carryover_nights}박 · 올해{" "}
              {owner.annual_nights}박 / 이월 {owner.carryover_nights}박
            </p>
            <p>보유 타입: {roomTypeLabel(owner.room_type_name)}</p>
            {owner.next_benefit_year !== undefined && <p>
              {owner.next_benefit_year}년 선사용 {owner.next_year_advance_nights}박 · 사전 예약 가능 {owner.next_year_remaining_nights}박
              <br />새해 기본 15박{owner.annual_bonus_nights ? ` + 추가 ${owner.annual_bonus_nights}박` : ""}에 선사용분을 반영하며, 확정된 이월 박수는 별도로 더합니다.
            </p>}
            <details>
              <summary>비밀번호 변경</summary>
              <form onSubmit={changePassword}>
                <label>
                  현재 비밀번호
                  <input
                    name="current_password"
                    type="password"
                    autoComplete="current-password"
                    required
                  />
                </label>
                <label>
                  새 비밀번호
                  <input
                    name="password"
                    type="password"
                    minLength={8}
                    maxLength={72}
                    autoComplete="new-password"
                    required
                  />
                </label>
                <label>
                  새 비밀번호 확인
                  <input
                    name="confirm"
                    type="password"
                    minLength={8}
                    maxLength={72}
                    autoComplete="new-password"
                    required
                  />
                </label>
                <button disabled={busy}>변경</button>
              </form>
            </details>
          </section>
          <OwnerPolicy />
          <RateTable owner description="아래 요금은 일반 판매가입니다. 수분양자는 동일 타입 무료, 상위 타입은 판매가 차액의 50%가 적용됩니다." />
          <BookingApplicationForm
            owner={owner}
            onApplied={() => {
              setMessage(
                "예약 신청이 접수되었습니다. 호텔 확인 후 예약자에게 확정 알림톡을 발송합니다.",
              );
              void load(1).catch((e) => setError(e.message));
              setPage(1);
            }}
          />
          <div className="portal-row">
            <h2>내 예약 신청</h2>
            <button
              onClick={() => void load().catch((e) => setError(e.message))}
            >
              새로고침
            </button>
          </div>
          {rows?.items.map((row) => (
            <ApplicationCard
              key={row.id}
              row={row}
              statusLabel={row.is_db_only && ["registered", "approved"].includes(row.status) ? "사용" : undefined}
            >
              {["pending", "registered", "approved"].includes(row.status) && (
                <OwnerCancellation row={row} onCancelled={() => load()} />
              )}
            </ApplicationCard>
          ))}
          {rows?.items.length === 0 && <p>신청 내역이 없습니다.</p>}
          <Pagination page={page} total={rows?.total ?? 0} onPage={setPage} />
        </>
      )}
    </PortalShell>
  );
}
function OwnerCancellation({ row, onCancelled }: { row: Application; onCancelled: () => Promise<void> }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [terms, setTerms] = useState<{ retained_nights: number; restored_nights: number } | null>(null);
  const path = `owner-applications/${row.id}/cancellation`;
  async function preview() {
    setBusy(true);
    setError("");
    try {
      setTerms(await bookingRequest<typeof terms>(path));
    } catch (e) { setError((e as Error).message); }
    finally { setBusy(false); }
  }
  async function cancel() {
    setBusy(true);
    setError("");
    try {
      await bookingRequest(path, "POST", {});
      setDone(true);
      setTerms(null);
      await onCancelled();
    } catch (e) { setError((e as Error).message); }
    finally { setBusy(false); }
  }
  return <div>
    {done ? <p role="status">예약이 취소되었습니다.</p> : terms ? <div>
      <p>예약을 취소하시겠습니까? 취소하면 되돌릴 수 없습니다.</p>
      <p>취소 규정에 따른 차감 {terms.retained_nights}박 · 잔여 박수 반환 {terms.restored_nights}박</p>
      <div className="portal-row">
        <button type="button" disabled={busy} onClick={() => void cancel()}>{busy ? "취소 처리 중…" : "예약 취소 확정"}</button>
        <button type="button" disabled={busy} onClick={() => setTerms(null)}>돌아가기</button>
      </div>
    </div> : <button type="button" disabled={busy} onClick={() => void preview()}>{busy ? "취소 규정 확인 중…" : "예약 취소"}</button>}
    {error && <p role="alert" className="portal-error">{error}</p>}
  </div>;
}
export function Pagination({
  page,
  total,
  onPage,
}: {
  page: number;
  total: number;
  onPage: (n: number) => void;
}) {
  return (
    <div className="portal-row">
      <button disabled={page <= 1} onClick={() => onPage(page - 1)}>
        이전
      </button>
      <span>
        {page} / {Math.max(1, Math.ceil(total / 50))} · 총 {total}건
      </span>
      <button disabled={page * 50 >= total} onClick={() => onPage(page + 1)}>
        다음
      </button>
    </div>
  );
}
export function GeneralBookingPortal({
  lookup = false,
  lookupId = "",
  initial,
}: {
  lookup?: boolean;
  lookupId?: string;
  initial?: { check_in: string; check_out: string; adults: number; room_type: string };
}) {
  const [row, setRow] = useState<Application | null>(null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false);
  async function find(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    setRow(null);
    try {
      const input = Object.fromEntries(new FormData(e.currentTarget));
      const application = await bookingRequest<Application>('lookup', 'POST', input);
      if (application.payment_order_id) await paymentRequest('lookup', input);
      setRow(application);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <PortalShell title={lookup ? "예약 신청 조회" : "일반 예약 신청"}>
      {lookup ? (
        <form className="portal-card" onSubmit={find}>
          <label>
            신청 번호
            <input key={lookupId} name="id" defaultValue={lookupId} required />
          </label>
          <label>
            조회 비밀번호
            <input
              name="password"
              required
              type="password"
              minLength={8}
              maxLength={72}
            />
          </label>
          <button disabled={busy}>조회</button>
        </form>
      ) : (
        !row && <BookingApplicationForm onApplied={setRow} initial={initial} />
      )}
      {error && (
        <p role="alert" className="portal-error">
          {error}
        </p>
      )}
      {row && (
        <>
          <p role="status">
            {lookup
              ? "신청 내역입니다."
              : "신청이 접수되었습니다. 호텔 확인 후 확정 알림톡을 발송합니다. 신청 번호와 비밀번호로 접수 내역을 조회할 수 있습니다."}
          </p>
          <ApplicationCard row={row} />
        </>
      )}
    </PortalShell>
  );
}
