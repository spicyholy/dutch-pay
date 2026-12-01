// 3. 결과 텍스트 복사: 단톡방에 붙여넣을 글을 만들어 클립보드에 복사한다.
(function (ns) {
  'use strict';

  /**
   * 기능 및 역할: 복사할 정산 글을 만든다.
   * 핵심 로직: [모임 정산] 제목 / 총 지출 · 인원 / ■ 지출 내역 / ■ 송금 순서로 줄을 쌓는다.
   */
  function buildText(result) {
    const { state, won, nameOf, member } = ns;
    const r = result || ns.computeAll(state.members, state.expenses);
    const included = state.expenses.filter((x) => r.included.includes(x.id));
    const lines = [`[${state.groupName.trim() || '모임'} 정산]`, `총 지출 ${won(r.total)} · ${r.balances.length}명`, '', '■ 지출 내역'];
    included.forEach((x) => {
      const n = x.participants.filter((id) => member(id)).length;
      lines.push(`- ${x.title} ${won(x.amount)} (${nameOf(x.payer)} 결제, ${n}명)`);
    });
    lines.push('', '■ 송금');
    if (!r.transfers.length) lines.push('보낼 돈이 없어요');
    r.transfers.forEach((t) => lines.push(`${t.fromName} → ${t.toName} ${won(t.amount)}`));
    return lines.join('\n');
  }

  /**
   * 기능 및 역할: 브라우저의 이전 복사 방식으로 한 번 더 시도한다.
   * 핵심 로직: 임시 입력칸을 선택하고 복사 결과를 확인한 뒤 이전 포커스를 복구한다.
   */
  function copyWithSelection(text) {
    const focused = document.activeElement;
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    try {
      return document.execCommand('copy');
    } catch (_) {
      return false;
    } finally {
      ta.remove();
      if (focused) focused.focus({ preventScroll: true });
    }
  }

  /** 기능 및 역할: 단톡방용 텍스트를 복사하고 당시의 계산 요약과 복사 결과를 기록한다. */
  async function copyResult() {
    const { state } = ns;
    const result = ns.computeAll(state.members, state.expenses);
    const text = buildText(result);
    let error = null;
    try {
      await navigator.clipboard.writeText(text);
    } catch (_) {
      if (!copyWithSelection(text)) error = '복사에 실패했어요';
    }
    ns.recordDiagnostic('copy', { amount: result.total, participants: result.balances.length, error });
    ns.toast(error || '복사했어요. 단톡방에 붙여넣으세요!');
  }

  ns.buildText = buildText;
  ns.bindCopy = () => ns.$('copyBtn').addEventListener('click', copyResult);
})(globalThis.DutchPay = globalThis.DutchPay || {});
