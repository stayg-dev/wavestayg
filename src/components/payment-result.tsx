"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ReservationFrame, ReservationSteps } from "./general-reservation";
import styles from "./general-reservation.module.css";
import { NicepayCheckout } from './nicepay-checkout';
import {
  paymentRequest,
  paymentStatusLabels,
  type PaymentState,
  type PreparedPayment,
} from "@/lib/payments";
export function PaymentResult({ orderId }: { orderId: string }) {
  const [state, setState] = useState<PaymentState | null>(null),
    [error, setError] = useState("");
  const [reload, setReload] = useState(0);
  const [checkedAt, setCheckedAt] = useState(0);
  const [prepared, setPrepared] = useState<PreparedPayment | null>(null);
  const [resuming, setResuming] = useState(false);
  async function resume() {
    if (resuming) return;
    setResuming(true); setError('');
    try { setPrepared(await paymentRequest<PreparedPayment>(`${orderId}/resume`, {})); }
    catch (e) { setError((e as Error).message); setReload(v => v + 1); }
    finally { setResuming(false); }
  }
  useEffect(() => {
    let active = true,
      timer: ReturnType<typeof setTimeout> | undefined;
    const until = Date.now() + 120000;
    async function poll() {
      try {
        const data = await paymentRequest<PaymentState>(`${orderId}/status`);
        if (!active) return;
        setState(data);
        setCheckedAt(Date.now());
        setError("");
        if (
          [
            "awaiting_auth",
            "processing",
            "recovery_pending",
            "refund_pending",
          ].includes(data.status) &&
          Date.now() < until
        )
          timer = setTimeout(poll, 3000);
      } catch (e) {
        if (active) setError((e as Error).message);
      }
    }
    void poll();
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [orderId, reload]);
  useEffect(() => {
    if (state?.status !== 'awaiting_auth') return;
    const timer = setTimeout(() => setCheckedAt(Date.now()), Math.max(0, Date.parse(state.expires_at) - Date.now()));
    return () => clearTimeout(timer);
  }, [state]);
  return (
    <ReservationFrame>
      <ReservationSteps step={4} />
      <section className={styles.receipt} aria-live="polite">
        {state?.status === "paid" && (
          <span className={styles.successIcon} aria-hidden="true">
            <Image
              src="/assets/reservation/success-circle.svg"
              width={102}
              height={102}
              alt=""
            />
            <Image
              src="/assets/reservation/success-check.svg"
              width={54}
              height={39}
              alt=""
            />
          </span>
        )}
        <h2>
          {state
            ? (paymentStatusLabels[state.status] ?? state.status)
            : "결제 상태 확인"}
        </h2>
        {state && (
          <>
            <div className={styles.receiptNumber}>
              <small>예약번호</small>
              <strong>{state.reservation_number ?? state.application_id}</strong>
            </div>
            <p>
              결제 요청 금액 {state.amount.toLocaleString()}원
              {state.refunded_amount > 0
                ? ` · 환불 ${state.refunded_amount.toLocaleString()}원`
                : ""}
            </p>
            {state.status === "paid" ? (
              <p>
                카드 결제가 완료되어 예약이 접수되었습니다. 신청 후 3시간이 지나면
                자동 확정되고 확정 알림톡이 발송됩니다. 취소·변경은 프런트에 문의해
                주세요.
              </p>
            ) : ["failed", "expired", "refunded"].includes(state.status) ? (
              <p>해당 예약은 종료되었습니다. 다시 예약하려면 객실과 요금을 새로 조회해 주세요.</p>
            ) : state.status === 'awaiting_auth' ? (
              <p>결제가 아직 완료되지 않았습니다. 결제 가능 시간 내에 다시 결제할 수 있습니다.</p>
            ) : (
              <p>
                결제 결과를 확인 중입니다. 중복 결제를 피할 수 있도록 상태 확인
                전에는 새로 예약하지 마세요. 확인이 계속 지연되면 신청 번호와
                함께 프런트에 문의해 주세요.
              </p>
            )}
          </>
        )}
        {state?.status === 'awaiting_auth' && Date.parse(state.expires_at) > checkedAt && (
          prepared ? <NicepayCheckout prepared={prepared} autoOpen /> :
          <button type="button" disabled={resuming} onClick={resume}>{resuming ? '결제 준비 중' : '다시 결제하기'}</button>
        )}
        {state && (['failed', 'expired', 'refunded'].includes(state.status) ||
          (state.status === 'awaiting_auth' && Date.parse(state.expires_at) <= checkedAt)) &&
          <Link href="/reservation/">객실·요금 다시 조회하기</Link>}
        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}
        <div className={styles.receiptActions}>
          <button
            className={styles.secondary}
            type="button"
            onClick={() => setReload((v) => v + 1)}
          >
            상태 새로고침
          </button>
          <Link
            className={styles.primary}
            href={
              state
                ? `/reservation/lookup/?id=${state.reservation_number ?? state.application_id}`
                : "/reservation/lookup/"
            }
          >
            예약 조회
          </Link>
        </div>
      </section>
    </ReservationFrame>
  );
}
