// 진단 기록: 이름·지출 제목을 빼고 최근 100건의 처리 결과를 이 브라우저에 보관한다.
(function (ns) {
  'use strict';
  const KEY = 'dutchpay:diagnostics:v1';
  const LIMIT = 100;
  let pending = [];

  /** 기능 및 역할: 저장된 진단과 마지막 저장 실패 이후 메모리 진단을 시간순으로 읽는다. */
  function readDiagnostics() {
    let stored;
    try { stored = JSON.parse(localStorage.getItem(KEY)); } catch (_) { /* 저장소 접근이 막힌 경우 */ }
    return (Array.isArray(stored) ? stored.concat(pending) : pending.slice()).slice(-LIMIT);
  }

  /** 기능 및 역할: 현재 단계의 금액·인원과 성공 여부를 기록한다. 오류는 화면 안내 문구만 받는다. */
  function recordDiagnostic(step, details = {}) {
    const { state } = ns;
    const amount = details.amount ?? state.expenses.reduce((sum, expense) => sum + ns.toWon(expense.amount), 0);
    const participants = details.participants ?? state.members.length;
    const event = {
      timestamp: new Date().toISOString(),
      step,
      errorStep: details.error ? step : null,
      errorMessage: details.error || null,
      amountWon: Number.isSafeInteger(amount) ? amount : null,
      participants,
    };
    const records = readDiagnostics().concat(event).slice(-LIMIT);
    try {
      localStorage.setItem(KEY, JSON.stringify(records));
      pending = [];
    } catch (_) {
      pending.push(event);
      if (pending.length > LIMIT) pending.shift();
    }
  }

  ns.recordDiagnostic = recordDiagnostic;
  ns.readDiagnostics = readDiagnostics;
})(globalThis.DutchPay = globalThis.DutchPay || {});
