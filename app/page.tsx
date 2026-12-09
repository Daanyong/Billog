"use client";

import React, { useEffect, useMemo, useState } from "react";

interface Subscription {
  id: string;
  name: string;
  amount: number;
  billingDay: number; // 1~31
}

const STORAGE_KEY_SUBS = "billog_subs_v4";
const STORAGE_KEY_INCOME = "billog_income_v2";

const DEFAULT_SUBS: Subscription[] = [
  { id: "1", name: "웨이브", amount: 4770, billingDay: 1 },
  { id: "2", name: "멜론", amount: 7590, billingDay: 2 },
  { id: "3", name: "아이클라우드", amount: 1100, billingDay: 3 },
  { id: "4", name: "위버스", amount: 5100, billingDay: 6 },
  { id: "5", name: "네이버클라우드", amount: 4300, billingDay: 6 },
  { id: "6", name: "줌", amount: 16500, billingDay: 8 },
  { id: "7", name: "오피스", amount: 330000, billingDay: 10 },
  { id: "8", name: "컴퓨터", amount: 225000, billingDay: 10 },
  { id: "9", name: "적금", amount: 200000, billingDay: 10 },
  { id: "10", name: "구글드라이브", amount: 3700, billingDay: 14 },
  { id: "11", name: "쿠팡", amount: 7890, billingDay: 16 },
  { id: "12", name: "펜싱", amount: 220000, billingDay: 17 },
  { id: "13", name: "버블", amount: 5000, billingDay: 19 },
  { id: "14", name: "배민", amount: 3990, billingDay: 20 },
  { id: "15", name: "카카오임티", amount: 3900, billingDay: 22 },
  { id: "16", name: "넷플", amount: 5700, billingDay: 21 },
  { id: "17", name: "티빙", amount: 19300, billingDay: 25 },
  { id: "18", name: "핑다", amount: 2500, billingDay: 30 },
];

export default function SubscriptionMinimalPage() {
  const [subs, setSubs] = useState<Subscription[]>(DEFAULT_SUBS);
  const [income, setIncome] = useState<number>(0);
  const [todayDay, setTodayDay] = useState<number>(1);
  const [isLoaded, setIsLoaded] = useState(false);

  const [isCompletedOpen, setIsCompletedOpen] = useState(false);
  const [isRemainingOpen, setIsRemainingOpen] = useState(true);

  const [showBalanceModal, setShowBalanceModal] = useState(false);
  const [showAddSheet, setShowAddSheet] = useState(false);

  // 수정 대상 ID (null이면 새 항목 추가 모드)
  const [editingId, setEditingId] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [amount, setAmount] = useState("");
  const [billingDay, setBillingDay] = useState("15");

  useEffect(() => {
    setTodayDay(new Date().getDate());

    const savedSubs = localStorage.getItem(STORAGE_KEY_SUBS);
    const savedIncome = localStorage.getItem(STORAGE_KEY_INCOME);
    if (savedSubs) {
      try {
        setSubs(JSON.parse(savedSubs));
      } catch {
        // ignore parse error
      }
    }
    if (savedIncome) {
      setIncome(Number(savedIncome) || 0);
    }
    setIsLoaded(true);
  }, []);

  useEffect(() => {
    if (!isLoaded) return;
    localStorage.setItem(STORAGE_KEY_SUBS, JSON.stringify(subs));
  }, [subs, isLoaded]);

  useEffect(() => {
    if (!isLoaded) return;
    localStorage.setItem(STORAGE_KEY_INCOME, String(income));
  }, [income, isLoaded]);

  const totalExpense = useMemo(
    () => subs.reduce((acc, item) => acc + item.amount, 0),
    [subs]
  );

  const completedSubs = useMemo(() => {
    return subs
      .filter((item) => item.billingDay < todayDay)
      .sort((a, b) => a.billingDay - b.billingDay);
  }, [subs, todayDay]);

  const remainingSubs = useMemo(() => {
    return subs
      .filter((item) => item.billingDay >= todayDay)
      .sort((a, b) => a.billingDay - b.billingDay);
  }, [subs, todayDay]);

  const completedAmount = useMemo(
    () => completedSubs.reduce((acc, item) => acc + item.amount, 0),
    [completedSubs]
  );

  const remainingAmount = useMemo(
    () => remainingSubs.reduce((acc, item) => acc + item.amount, 0),
    [remainingSubs]
  );

  const balance = income - totalExpense;

  const resetFormAndClose = () => {
    setEditingId(null);
    setName("");
    setAmount("");
    setBillingDay("15");
    setShowAddSheet(false);
  };

  const openAddModal = () => {
    setEditingId(null);
    setName("");
    setAmount("");
    setBillingDay("15");
    setShowAddSheet(true);
  };

  const openEditModal = (item: Subscription) => {
    setEditingId(item.id);
    setName(item.name);
    setAmount(String(item.amount));
    setBillingDay(String(item.billingDay));
    setShowAddSheet(true);
  };

  const handleSaveSub = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(amount.replace(/,/g, ""));
    const numericDay = Math.min(31, Math.max(1, Number(billingDay) || 1));
    if (!name.trim() || numericAmount <= 0) return;

    if (editingId) {
      setSubs((prev) =>
        prev.map((item) =>
          item.id === editingId
            ? {
                ...item,
                name: name.trim(),
                amount: numericAmount,
                billingDay: numericDay,
              }
            : item
        )
      );
    } else {
      const newItem: Subscription = {
        id: String(Date.now()),
        name: name.trim(),
        amount: numericAmount,
        billingDay: numericDay,
      };
      setSubs((prev) => [...prev, newItem]);
    }

    resetFormAndClose();
  };

  const handleDeleteSub = (id: string) => {
    setSubs((prev) => prev.filter((item) => item.id !== id));
  };

  const handleResetToDefault = () => {
    setSubs(DEFAULT_SUBS);
    localStorage.setItem(STORAGE_KEY_SUBS, JSON.stringify(DEFAULT_SUBS));
  };

  return (
    <main className="min-h-screen bg-neutral-50 text-neutral-900 pb-28">
      <div className="mx-auto max-w-md px-4 pt-6">
        <div className="flex items-center justify-between mb-4">
          <span className="text-xs font-medium text-neutral-500">
            이번 달 정기 구독
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleResetToDefault}
              className="rounded-full border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-500 shadow-2xs hover:text-neutral-800 active:scale-98"
            >
              새로고침
            </button>
            <button
              type="button"
              onClick={() => setShowBalanceModal(true)}
              className="rounded-full border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-700 shadow-2xs active:scale-98"
            >
              내 잔액 보기
            </button>
          </div>
        </div>

        <section className="rounded-2xl bg-white p-5 shadow-2xs border border-neutral-100 mb-6">
          <p className="text-xs font-medium text-neutral-500 mb-1">
            남은 결제
          </p>
          <p className="text-4xl font-bold tracking-tight text-neutral-900">
            {remainingAmount.toLocaleString("ko-KR")}원
          </p>
          <p className="mt-2 text-xs text-neutral-500">
            완료{" "}
            <span className="font-medium text-neutral-600">
              {completedAmount.toLocaleString("ko-KR")}원
            </span>{" "}
            · 이번 달 나갈 돈 총액{" "}
            <span className="font-medium text-neutral-800">
              {totalExpense.toLocaleString("ko-KR")}원
            </span>
          </p>
        </section>

        <section className="mb-5">
          <button
            type="button"
            onClick={() => setIsCompletedOpen((prev) => !prev)}
            className="flex w-full items-center justify-center gap-2 rounded-2xl border border-neutral-200 bg-white py-3 px-4 text-sm font-semibold text-neutral-700 shadow-2xs active:scale-99"
          >
            <span>결제 완료</span>
            <span className="text-xs font-medium text-neutral-400">
              {completedSubs.length}건 · {completedAmount.toLocaleString("ko-KR")}원
            </span>
            <span className="text-xs font-medium text-neutral-500">
              {isCompletedOpen ? "접기 ▲" : "펼치기 ▼"}
            </span>
          </button>

          {isCompletedOpen && (
            <div className="mt-2.5">
              {completedSubs.length === 0 ? (
                <div className="rounded-2xl bg-white/70 p-5 text-center text-xs text-neutral-400 border border-neutral-100">
                  이번 달 결제 완료된 항목이 없습니다.
                </div>
              ) : (
                <ul className="space-y-2">
                  {completedSubs.map((item) => (
                    <li
                      key={item.id}
                      className="flex items-center justify-between rounded-2xl bg-white/70 px-4 py-3.5 border border-neutral-100"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-neutral-500">
                            {item.name}
                          </span>
                          <span className="rounded-md bg-neutral-100 px-1.5 py-0.5 text-[11px] font-medium text-neutral-400">
                            완료
                          </span>
                        </div>
                        <p className="text-xs text-neutral-400 mt-0.5">
                          매월 {item.billingDay}일
                        </p>
                      </div>

                      <div className="flex items-center gap-2.5">
                        <span className="text-sm font-semibold text-neutral-500">
                          {item.amount.toLocaleString("ko-KR")}원
                        </span>
                        <button
                          type="button"
                          onClick={() => openEditModal(item)}
                          aria-label={`${item.name} 수정`}
                          className="text-xs text-neutral-500 hover:text-neutral-900"
                        >
                          수정
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteSub(item.id)}
                          aria-label={`${item.name} 삭제`}
                          className="text-xs text-neutral-400 hover:text-red-500"
                        >
                          삭제
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
        </section>

        <section>
          <button
            type="button"
            onClick={() => setIsRemainingOpen((prev) => !prev)}
            className="flex w-full items-center justify-center gap-2 rounded-2xl border border-neutral-200 bg-white py-3 px-4 text-sm font-semibold text-neutral-900 shadow-2xs active:scale-99"
          >
            <span>남은 결제 예정</span>
            <span className="text-xs font-medium text-neutral-500">
              {remainingSubs.length}건 · {remainingAmount.toLocaleString("ko-KR")}원
            </span>
            <span className="text-xs font-medium text-neutral-500">
              {isRemainingOpen ? "접기 ▲" : "펼치기 ▼"}
            </span>
          </button>

          {isRemainingOpen && (
            <div className="mt-2.5">
              {remainingSubs.length === 0 ? (
                <div className="rounded-2xl bg-white p-5 text-center text-xs text-neutral-500 border border-neutral-100">
                  이번 달 남은 정기 결제가 없습니다.
                </div>
              ) : (
                <ul className="space-y-2">
                  {remainingSubs.map((item) => {
                    const diff = item.billingDay - todayDay;
                    const dDayLabel = diff === 0 ? "오늘" : `D-${diff}`;

                    return (
                      <li
                        key={item.id}
                        className="flex items-center justify-between rounded-2xl bg-white px-4 py-3.5 border border-neutral-100"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-semibold text-neutral-900">
                              {item.name}
                            </span>
                            <span className="rounded-md bg-neutral-100 px-1.5 py-0.5 text-[11px] font-medium text-neutral-700">
                              {dDayLabel}
                            </span>
                          </div>
                          <p className="text-xs text-neutral-400 mt-0.5">
                            매월 {item.billingDay}일
                          </p>
                        </div>

                        <div className="flex items-center gap-2.5">
                          <span className="text-sm font-bold text-neutral-900">
                            {item.amount.toLocaleString("ko-KR")}원
                          </span>
                          <button
                            type="button"
                            onClick={() => openEditModal(item)}
                            aria-label={`${item.name} 수정`}
                            className="text-xs text-neutral-500 hover:text-neutral-900"
                          >
                            수정
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteSub(item.id)}
                            aria-label={`${item.name} 삭제`}
                            className="text-xs text-neutral-400 hover:text-red-500"
                          >
                            삭제
                          </button>
                        </div>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}
        </section>
      </div>

      <button
        type="button"
        onClick={openAddModal}
        className="fixed bottom-6 right-6 flex h-14 w-14 items-center justify-center rounded-full bg-neutral-900 text-2xl font-medium text-white shadow-lg active:scale-95"
        aria-label="구독 추가"
      >
        +
      </button>

      {showBalanceModal && (
        <div className="fixed inset-0 z-40 flex items-end sm:items-center justify-center bg-black/40 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-bold text-neutral-900">내 잔액</h3>
              <button
                type="button"
                onClick={() => setShowBalanceModal(false)}
                className="text-sm text-neutral-500"
              >
                닫기
              </button>
            </div>

            <label className="block text-xs text-neutral-500 mb-1.5">
              이번 달 들어올 돈 (원)
            </label>
            <input
              type="number"
              inputMode="numeric"
              value={income || ""}
              onChange={(e) => setIncome(Number(e.target.value) || 0)}
              placeholder="예: 2500000"
              className="w-full rounded-xl border border-neutral-200 px-3.5 py-2.5 text-sm mb-4 focus:outline-none focus:border-neutral-900"
            />

            <div className="rounded-xl bg-neutral-50 p-4 space-y-2 text-sm">
              <div className="flex justify-between text-neutral-600">
                <span>들어올 돈</span>
                <span>{income.toLocaleString("ko-KR")}원</span>
              </div>
              <div className="flex justify-between text-neutral-600">
                <span>나갈 돈 총액</span>
                <span>-{totalExpense.toLocaleString("ko-KR")}원</span>
              </div>
              <div className="border-t border-neutral-200 pt-2 flex justify-between font-bold text-base">
                <span>예상 잔액</span>
                <span className={balance < 0 ? "text-red-600" : "text-neutral-900"}>
                  {balance.toLocaleString("ko-KR")}원
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {showAddSheet && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/40 p-4">
          <form
            onSubmit={handleSaveSub}
            className="w-full max-w-md rounded-2xl bg-white p-5 shadow-xl space-y-3.5"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-neutral-900">
                {editingId ? "구독 수정" : "구독 추가"}
              </h3>
              <button
                type="button"
                onClick={resetFormAndClose}
                className="text-sm text-neutral-500"
              >
                취소
              </button>
            </div>

            <div>
              <label className="block text-xs text-neutral-500 mb-1">항목명</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="예: 유튜브 프리미엄"
                className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-neutral-500 mb-1">금액 (원)</label>
                <input
                  type="number"
                  inputMode="numeric"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="14900"
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                  required
                />
              </div>

              <div>
                <label className="block text-xs text-neutral-500 mb-1">매월 결제일</label>
                <input
                  type="number"
                  min={1}
                  max={31}
                  value={billingDay}
                  onChange={(e) => setBillingDay(e.target.value)}
                  className="w-full rounded-xl border border-neutral-200 px-3 py-2 text-sm"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full rounded-xl bg-neutral-900 py-3 text-sm font-semibold text-white active:scale-99"
            >
              {editingId ? "수정 완료" : "저장하기"}
            </button>
          </form>
        </div>
      )}
    </main>
  );
}