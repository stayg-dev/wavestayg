"use client";
import Link from "next/link";
import { roomTypeLabel } from "@/lib/room-type-labels";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import {
  applicationStatusText,
  Pagination,
  PortalShell,
  bookingRequest,
  type Application,
  type Inventory,
  type Owner,
  type PageResult,
} from "./website-booking";

import { BookingAdminDialog } from "./booking-admin-dialog";
import { OwnerBalanceEditor } from "./owner-balance-editor";
import { AdminOwnerBooking } from "./admin-owner-booking";

export function WebsiteBookingAdmin() {
  const router = useRouter();
  const [tab, setTab] = useState("applications"),
    [search, setSearch] = useState(""),
    [kind, setKind] = useState("all"),
    [page, setPage] = useState(1),
    [revision, setRevision] = useState(0);
  const [owners, setOwners] = useState<PageResult<Owner> | null>(null),
    [applications, setApplications] = useState<PageResult<Application> | null>(
      null,
    );
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [credentials, setCredentials] = useState<string[]>([]);
  const [selected, setSelected] = useState<Application | null>(null);
  const [manualBooking, setManualBooking] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);
  const [stayOrder, setStayOrder] = useState<"" | "asc" | "desc">("");
  const [roomTypes, setRoomTypes] = useState<Inventory[]>([]);
  const [roster, setRoster] = useState("");
  const filtering = tab === "applications" && (kind !== "all" || !!search.trim());
  const requestPage = filtering ? 1 : page;
  useEffect(() => {
    let disposed = false;
    async function loadList() {
      if (tab === "owners")
        return bookingRequest<PageResult<Owner>>(`admin/owners?page=${requestPage}`);
      const loadPage = (n: number) =>
        bookingRequest<PageResult<Application>>(
          `admin/applications?page=${n}${stayOrder ? `&stay_order=${stayOrder}` : ""}`,
        );
      const result = await loadPage(requestPage);
      // PMS pages are fixed at 50. Keep one ordered snapshot while filtering.
      if (filtering) {
        for (let n = 2; !disposed && n <= Math.ceil(result.total / 50); n++) {
          const next = await loadPage(n);
          result.items.push(...next.items);
        }
      }
      return result;
    }
    loadList()
      .then((data) => {
        if (disposed) return;
        setLoading(false);
        if (tab === "owners") setOwners(data as PageResult<Owner>);
        else setApplications(data as PageResult<Application>);
        setError("");
      })
      .catch((e) => {
        if (!disposed) {
          setError(e.message);
          setLoading(false);
        }
      });
    return () => {
      disposed = true;
    };
  }, [tab, requestPage, filtering, revision, stayOrder]);
  useEffect(() => {
    const today = new Date(Date.now() + 9 * 3600_000)
      .toISOString()
      .slice(0, 10);
    const tomorrow = new Date(Date.now() + 9 * 3600_000 + 86400_000)
      .toISOString()
      .slice(0, 10);
    bookingRequest<Inventory[]>(
      `admin/inventory?check_in=${today}&check_out=${tomorrow}`,
    )
      .then(setRoomTypes)
      .catch((e) => setError(e.message));
  }, []);
  async function issue(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const fields = Object.fromEntries(new FormData(e.currentTarget));
    try {
      const data = await bookingRequest<{
        login_id: string;
        initial_password: string;
      }>("admin/owners", "POST", {
        ...fields,
        initial_nights: Number(fields.initial_nights),
      });
      setCredentials((prev) => [
        ...prev,
        `${data.login_id}\t${data.initial_password}`,
      ]);
      refresh();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  async function reset(owner: Owner, active?: boolean) {
    if (
      !window.confirm(
        active === undefined
          ? `${owner.login_id}님의 비밀번호를 재발급할까요? 기존 로그인은 해제됩니다.`
          : `${owner.login_id} 계정을 ${active ? "활성화" : "비활성화"}할까요?`,
      )
    )
      return;
    setBusy(true);
    setError("");
    try {
      const data = await bookingRequest<{ initial_password?: string }>(
        `admin/owners/${owner.id}`,
        "POST",
        active === undefined ? {} : { is_active: active },
      );
      if (data.initial_password)
        setCredentials((prev) => [
          ...prev,
          `${owner.login_id}\t${data.initial_password}`,
        ]);
      refresh();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  async function setFeeExemption(owner: Owner, isExempt: boolean) {
    setBusy(true);
    setError("");
    setMessage("");
    try {
      await bookingRequest(`admin/owners/${owner.id}`, "POST", { extra_fee_exempt: isExempt });
      setMessage(`${owner.login_id}호 추가비용 면제를 ${isExempt ? "적용" : "해제"}했습니다. 이후 등록하는 예약부터 적용됩니다.`);
      refresh();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  function refresh() {
    setLoading(true);
    setRevision((n) => n + 1);
  }
  function changePage(next: number) {
    if (!filtering) setLoading(true);
    setPage(next);
  }
  function updateFilters(nextKind: string, nextSearch: string) {
    const active = nextKind !== "all" || !!nextSearch.trim();
    if (active !== filtering || (!active && page !== 1)) setLoading(true);
    setKind(nextKind);
    setSearch(nextSearch);
    setPage(1);
  }
  const term = search.trim().toLowerCase();
  const digits = term.replace(/[\s()+-]/g, "");
  const matches = (applications?.items ?? []).filter((row) => {
    if (kind !== "all" && row.kind !== kind) return false;
    if (!term) return true;
    if ([row.guest_name, row.booker_name, row.owner_name].some(
      (name) => name?.toLowerCase().includes(term),
    )) return true;
    return /^\d+$/.test(digits) && [row.phone, row.booker_phone].some(
      (phone) => phone?.replace(/\D/g, "").includes(digits),
    );
  });
  const applicationTotal = filtering ? matches.length : applications?.total ?? 0;
  const visibleApplications = filtering
    ? matches.slice((page - 1) * 50, page * 50)
    : matches;
  const importRows = roster
    .trim()
    .split(/\r?\n/)
    .filter(Boolean)
    .map((line) => line.split("\t"));
  const validImport =
    importRows.length > 0 &&
    importRows.length <= 50 &&
    importRows.every(
      (cells) =>
        cells.length === 5 &&
        /^[\w-]{1,40}$/.test(cells[0]) &&
        roomTypes.some((r) => r.name === cells[3]) &&
        /^\d+$/.test(cells[4]) &&
        Number(cells[4]) <= 15,
    );
  async function importOwners() {
    if (
      !validImport ||
      !window.confirm(
        `${importRows.length}개 계정을 발급할까요? 중복 호실은 건너뜁니다.`,
      )
    )
      return;
    setBusy(true);
    setError("");
    const failed: string[] = [];
    for (const cells of importRows) {
      try {
        const data = await bookingRequest<{
          login_id: string;
          initial_password: string;
        }>("admin/owners", "POST", {
          login_id: cells[0],
          name: cells[1],
          phone: cells[2],
          room_type_name: cells[3],
          initial_nights: Number(cells[4]),
        });
        setCredentials((prev) => [
          ...prev,
          `${data.login_id}\t${data.initial_password}`,
        ]);
      } catch (e) {
        failed.push(`${cells[0]}: ${(e as Error).message}`);
      }
    }
    setError(failed.join("\n"));
    refresh();
    setBusy(false);
    setRoster("");
  }
  return (
    <PortalShell
      title="예약 관리"
      className="booking-admin"
      navigation={
        <nav aria-label="관리자 메뉴">
          <Link href="/admin/notices/">공지사항 관리</Link>
          <Link href="/admin/settings/">요금·판매 설정</Link>
          <Link href="/admin/payments/">결제·환불</Link>
          <Link href="/admin/reservations/" aria-current="page">
            예약 관리
          </Link>
        </nav>
      }
    >
      <button
        onClick={async () => {
          await fetch("/api/admin/session/", { method: "DELETE" });
          router.push("/admin/");
          router.refresh();
        }}
      >
        로그아웃
      </button>
      <p>
        예약 신청과 ‘예약 수동등록’은 PMS 판매일보를 자동 생성합니다. ‘예약 수동등록’은 확정 알림톡도 자동 발송하며, ‘DB만 등록’은 예약 내역 저장과 잔여 박수 차감만 처리합니다. 고객이 직접 신청한 예약의 확정 안내는 PMS에서 발송합니다. PMS의 ‘예약취소 및 알림톡 발송’ 버튼은
        홈페이지 예약 취소·무료 박수 전액 복원·판매일보 삭제를 함께 처리합니다. 그 외 PMS 수정·삭제는 홈페이지에 반영되지 않습니다.
      </p>
      <section className="portal-card" aria-label="수분양자 베네핏 규정">
        <p>① 예약은 수분양자 본인만 가능. 사용은 무기명 (신분증 또는 예약 알림 메시지 제시).</p>
        <p>② 비수기: 입실 최소 5일 전 예약 필수 / 신청 1건당 2실·3박 연속까지. 하루 신청 횟수 제한 없음.</p>
        <p>③ 성수기(7~8월): 입실 최소 14일 전 예약 필수 / 세대당 연 1회, 최대 3박(1실). [연도별세대혜택] 시트에서 자동 잠금.</p>
        <p>④ 상위 타입 업그레이드: (상위판매가 − 소유판매가) × 50%를 추가 요금으로 부과.</p>
        <p>⑤ 취소 규정: 7일 전 무료 / 3일 전 50% 차감(홀수 내림) / 당일·노쇼 100% 차감.</p>
        <p>⑥ 이월: 익년 3/31까지 사용, 잔여 × 50%(홀수 내림). 3/31 초과 시 자동 소멸.</p>
        <p>⑦ 2026년(첫해)은 9/1 개시로 5박 비례 부여, 2026-12-31 전량 자동 소멸(이월 없음).</p>
        <p>⑧ 연말·연초 연박은 숙박일별 연도에서 차감. 다음 연도 기본 15박과 개인별 추가 부여분 내에서 선사용하며, 확정 전 이월분은 사전 예약에 사용할 수 없습니다. 새해에는 선사용을 반영한 잔여와 확정 이월분을 별도로 계산합니다.</p>
      </section>
      <div className="portal-row">
        <div>
          <button
            onClick={() => {
              if (tab !== "applications" || page !== 1) setLoading(true);
              setTab("applications");
              setPage(1);
              setSelected(null);
            }}
          >
            예약 신청 내역
          </button>{" "}
          <button
            onClick={() => {
              if (tab !== "owners" || page !== 1) setLoading(true);
              setTab("owners");
              setPage(1);
              setSelected(null);
            }}
          >
            수분양자 명부
          </button>
          {" "}<button disabled={manualBooking} onClick={() => { setManualBooking(true); setMessage(""); setSelected(null); }}>
            수분양자 수동 예약
          </button>
        </div>
        <button disabled={loading || busy} onClick={refresh}>
          새로고침
        </button>
      </div>
      {manualBooking && <AdminOwnerBooking onClose={() => setManualBooking(false)} onApplied={(row) => {
        setManualBooking(false);
        setTab("applications");
        setKind("all");
        setPage(1);
        setMessage(row.is_pre_deducted
          ? `${row.owner_login_id}호 ${row.owner_name}님의 이미 차감된 이용 내역을 저장했습니다. 잔여 박수 변경, PMS 판매일보 생성과 알림톡 발송은 하지 않았습니다.`
          : row.is_db_only
          ? `${row.owner_login_id}호 ${row.owner_name}님의 예약 내역 저장과 잔여 박수 차감이 완료되었습니다. DB만 등록한 내역으로, PMS 판매일보 생성과 알림톡 발송은 하지 않았습니다.`
          : `${row.owner_login_id}호 ${row.owner_name}님의 수동 예약을 등록했습니다. 잔여 박수 차감 및 PMS 판매일보 생성이 완료되었습니다. 입력한 투숙객 연락처로 예약확정 알림톡을 자동 발송합니다. 발송 상태는 PMS에서 확인할 수 있습니다.`);
        setSelected(row);
        refresh();
      }} />}
      {message && <p role="status">{message}</p>}
      {error && (
        <p role="alert" className="portal-error portal-note">
          {error}
        </p>
      )}
      {credentials.length > 0 && (
        <section className="portal-card">
          <h2>발급 계정 · 비밀번호</h2>
          <p>
            이 화면에서만 확인할 수 있습니다. 수분양자에게 안전하게 전달해
            주세요.
          </p>
          <pre className="portal-note">{credentials.join("\n")}</pre>
          <button onClick={() => setCredentials([])}>
            전달 완료 · 화면에서 지우기
          </button>
        </section>
      )}
      {tab === "owners" ? (
        <>
          <form className="portal-card" onSubmit={issue}>
            <h2>계정 발급</h2>
            <fieldset disabled={busy}>
              <div className="portal-grid">
                <label>
                  호실
                  <input
                    name="login_id"
                    pattern="[a-zA-Z0-9_-]+"
                    maxLength={40}
                    required
                  />
                </label>
                <label>
                  이름
                  <input name="name" maxLength={100} />
                </label>
                <label>
                  전화번호
                  <input name="phone" type="tel" maxLength={30} />
                </label>
                <label>
                  보유 객실 타입
                  <select name="room_type_name" required>
                    <option value="">선택</option>
                    {roomTypes.map((r) => (
                      <option key={r.name} value={r.name}>
                        {roomTypeLabel(r.name)}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  올해 남은 무료 박수
                  <input
                    name="initial_nights"
                    type="number"
                    min={0}
                    max={15}
                    defaultValue={new Date().getFullYear() === 2026 ? 5 : 15}
                    required
                  />
                </label>
              </div>
              <button>계정 발급</button>
            </fieldset>
          </form>
          <details className="portal-card">
            <summary>엑셀 명부 일괄 등록</summary>
            <p>
              엑셀에서 아래 순서의 5개 열을 복사해 붙여 넣으세요. 헤더를
              제외하고 최대 50행씩 등록합니다. 전화번호·호실은 텍스트 형식으로
              관리해 주세요.
            </p>
            <p>호실 | 이름 | 전화번호 | PMS 객실 타입명 | 올해 남은 박수</p>
            <textarea
              rows={6}
              value={roster}
              onChange={(e) => setRoster(e.target.value)}
              disabled={busy}
              aria-label="엑셀 명부 붙여넣기"
            />
            <p>
              {importRows.length}행 ·{" "}
              {validImport
                ? "형식 확인 완료"
                : "열 수·호실·객실 타입·박수를 확인해 주세요."}
            </p>
            <button disabled={!validImport || busy} onClick={importOwners}>
              일괄 계정 발급
            </button>
          </details>
          <div className="portal-table">
            <table>
              <thead>
                <tr>
                  <th scope="col" aria-sort="ascending">
                    호실 ↑
                  </th>
                  <th>이름 / 전화</th>
                  <th>타입</th>
                  <th>잔여 박수</th>
                  <th>추가비용 면제</th>
                  <th>계정 관리</th>
                </tr>
              </thead>
              <tbody>
                {!loading &&
                  owners?.items.map((owner) => (
                    <tr key={owner.id}>
                      <td>{owner.login_id}</td>
                      <td>
                        {owner.name}
                        <br />
                        {owner.phone}
                      </td>
                      <td>{roomTypeLabel(owner.room_type_name)}</td>
                      <td>
                        <OwnerBalanceEditor
                          owner={owner}
                          disabled={busy}
                          onSaved={refresh}
                        />
                      </td>
                      <td>
                        <label className="portal-check">
                          <input type="checkbox" aria-label={`${owner.login_id}호 추가비용 면제`}
                            checked={owner.extra_fee_exempt === true} disabled={busy}
                            onChange={(event) => void setFeeExemption(owner, event.target.checked)} />
                          {owner.extra_fee_exempt ? "면제" : "일반"}
                        </label>
                      </td>
                      <td>
                        <button disabled={busy} onClick={() => reset(owner)}>
                          비밀번호 재발급
                        </button>{" "}
                        <button
                          disabled={busy}
                          onClick={() => reset(owner, !owner.is_active)}
                        >
                          {owner.is_active ? "비활성화" : "활성화"}
                        </button>
                      </td>
                    </tr>
                  ))}
                {loading && (
                  <tr>
                    <td colSpan={6} role="status">
                      명부를 불러오고 있습니다.
                    </td>
                  </tr>
                )}
                {!loading && owners?.items.length === 0 && (
                  <tr>
                    <td colSpan={6}>등록된 수분양자가 없습니다.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <Pagination
            page={page}
            total={owners?.total ?? 0}
            onPage={changePage}
          />
        </>
      ) : (
        <>
          <div className="admin-list-toolbar">
            <label>
              신청 유형
              <select value={kind} onChange={(e) => updateFilters(e.target.value, search)}>
                <option value="all">전체</option>
                <option value="owner">수분양자</option>
                <option value="general">일반</option>
              </select>
            </label>
            <label className="application-search">
              이름 / 전화번호
              <input
                type="search"
                placeholder="이름 또는 전화번호 입력"
                value={search}
                onChange={(e) => updateFilters(kind, e.target.value)}
              />
            </label>
            <p className="admin-muted" aria-live="polite">
              {loading ? "조회 중…" : `${filtering ? "검색 결과" : "전체"} ${applicationTotal}건`}
            </p>
          </div>
          <div className="portal-table admin-reservations">
            <table aria-label="예약 신청 내역" aria-busy={loading}>
              <thead>
                <tr>
                  <th scope="col">상태</th>
                  <th scope="col">신청 유형</th>
                  <th scope="col">수분양자 호실</th>
                  <th scope="col">투숙객 / 연락처</th>
                  <th scope="col">객실</th>
                  <th scope="col" aria-sort={stayOrder === "asc" ? "ascending" : stayOrder === "desc" ? "descending" : "none"}>
                    <button
                      type="button"
                      className="admin-sort-button"
                      aria-label="숙박 일정 정렬"
                      title={stayOrder === "asc" ? "체크인 늦은 순으로 정렬" : "체크인 빠른 순으로 정렬"}
                      disabled={loading}
                      onClick={() => {
                        setLoading(true);
                        setPage(1);
                        setStayOrder((order) => order === "asc" ? "desc" : "asc");
                      }}
                    >
                      숙박 일정 <span aria-hidden="true">{stayOrder === "asc" ? "↑" : stayOrder === "desc" ? "↓" : "↕"}</span>
                    </button>
                  </th>
                  <th scope="col">인원</th>
                  <th scope="col">금액</th>
                  <th scope="col">PMS 반영</th>
                  <th scope="col">상세</th>
                </tr>
              </thead>
              <tbody>
                {!loading &&
                  !error && visibleApplications.map((row) => (
                    <tr key={row.id} onClick={() => setSelected(row)}>
                      <td>
                        <span className={`booking-status ${row.status}`}>
                          {applicationStatusText(row)}
                        </span>
                      </td>
                      <td>{row.kind === "owner" ? "수분양자" : "일반"}{row.is_db_only && <small>{row.is_pre_deducted ? "이미 차감된 내역" : "DB만 등록"}</small>}</td>
                      <td>
                        {row.kind === "owner" ? (
                          <>
                            {row.owner_login_id ?? "—"}
                            <small>{row.owner_name}</small>
                          </>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td>
                        <strong>{row.guest_name}</strong>
                        <small>{row.phone}</small>
                      </td>
                      <td>
                        {roomTypeLabel(row.room_type_name)}
                        <small>{row.room_count}실</small>
                      </td>
                      <td>
                        {row.check_in}
                        <small>~ {row.check_out}</small>
                      </td>
                      <td>{row.guest_count}명</td>
                      <td className="admin-amount">
                        {row.quoted_amount.toLocaleString()}원
                      </td>
                      <td>
                        {row.is_db_only ? "연동 안 함" : row.report_ids.length > 0 ? (
                          <span
                            className={`admin-sync ${row.status === "cancelled" ? "cancelled" : ""}`}
                          >
                            {row.status === "cancelled"
                              ? "취소 반영"
                              : `${row.report_ids.length}실 반영`}
                          </span>
                        ) : (
                          "—"
                        )}
                      </td>
                      <td>
                        <button
                          className="admin-detail-button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelected(row);
                          }}
                          aria-label={`${row.guest_name} ${row.check_in} 예약 상세`}
                        >
                          상세 보기
                        </button>
                      </td>
                    </tr>
                  ))}
                {loading && (
                  <tr>
                    <td colSpan={10} className="admin-empty" role="status">
                      예약 내역을 불러오고 있습니다.
                    </td>
                  </tr>
                )}
                {!loading && !error && visibleApplications.length === 0 && (
                  <tr>
                    <td colSpan={10} className="admin-empty">
                      표시할 예약 신청이 없습니다.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <Pagination
            page={page}
            total={applicationTotal}
            onPage={changePage}
          />
        </>
      )}
      {selected && (
        <BookingAdminDialog
          key={selected.id}
          application={selected}
          onClose={() => setSelected(null)}
          onChanged={() => {
            setSelected(null);
            refresh();
          }}
        />
      )}
    </PortalShell>
  );
}
