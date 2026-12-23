"use client";
import { useEffect, useState } from "react";
import { monthlyStayHref } from "./shared";
import styles from "./monthly-stay-popup.module.css";

const hideUntilKey = "wavestayg:monthly-stay-popup:hide-until";
const weekMs = 7 * 24 * 60 * 60 * 1000;

function hiddenForNow() {
  try {
    return Number(window.localStorage.getItem(hideUntilKey)) > Date.now();
  } catch {
    return false;
  }
}

export function MonthlyStayPopup() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    // 저장된 "일주일간 보지 않기"는 브라우저에서만 읽을 수 있어 화면이 뜬 뒤에 판단한다.
    const timer = window.setTimeout(() => setOpen(!hiddenForNow()), 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  if (!open) return null;

  const hideForWeek = () => {
    try {
      window.localStorage.setItem(hideUntilKey, String(Date.now() + weekMs));
    } catch {
      // 저장이 막힌 브라우저에서는 이번 방문에서만 닫는다.
    }
    setOpen(false);
  };

  return (
    <div className={styles.backdrop} onClick={() => setOpen(false)}>
      <div
        className={styles.popup}
        role="dialog"
        aria-modal="true"
        aria-label="양양 한 달 살기 안내"
        onClick={(event) => event.stopPropagation()}
      >
        <a className={styles.notice} href={monthlyStayHref}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/monthly/assets/dawn.webp" alt="죽도해변의 겨울 해맞이" />
          <span className={styles.text}>
            <small>WAVE STAY-G 양양 · 한 달 살기</small>
            <strong>양양에서 한 달, 살아볼래요?</strong>
            <span>7박 · 14박 · 30박 요금과 예약 선물을 확인해 보세요.</span>
            <em>자세히 보기</em>
          </span>
        </a>
        <div className={styles.actions}>
          <button type="button" onClick={hideForWeek}>
            일주일간 보지 않기
          </button>
          <button type="button" onClick={() => setOpen(false)}>
            닫기
          </button>
        </div>
      </div>
    </div>
  );
}
