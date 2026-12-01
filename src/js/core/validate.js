// 입력 검증 (화면과 무관, Node에서도 테스트 가능)
// 규칙 출처: docs/PRD.md, docs/requirements.md (감면 대상 0명 이상 N-1명 이하 등)
(function (ns) {
  'use strict';

  /** 기능 및 역할: 기존 숫자 감면율과 새 원 단위 감면을 같은 형태로 읽는다. */
  function discountTerms(discount) {
    return discount && typeof discount === 'object' ? discount : { kind: 'percent', value: discount };
  }

  /**
   * 기능 및 역할: 감면을 받는 사람 수를 센다. (감면율 0%는 감면 대상이 아니다)
   * 핵심 로직: 함께하는 사람 중 감면율 또는 감면 금액이 양수인 사람만 센다.
   */
  function countDiscounted(participants, discounts) {
    return participants.filter((id) => Number(discountTerms(discounts && discounts[id]).value) > 0).length;
  }

  /**
   * 기능 및 역할: 감면 대상 수가 규칙(0명 이상 N-1명 이하)을 지키는지 검사한다.
   * 핵심 로직: 감면 대상이 전원이면 줄어든 금액을 나눠 낼 사람이 없으므로 허용하지 않는다.
   * 반환: { ok: true } 또는 { ok: false, error: '안내 문구' }
   */
  function checkDiscountCount(participants, discounts) {
    const n = participants.length;
    const k = countDiscounted(participants, discounts);
    if (k > 0 && k >= n) {
      return { ok: false, error: `감면 대상은 0명 이상 N-1명 이하만 가능해요 (${n}명 중 ${k}명 선택됨)` };
    }
    return { ok: true };
  }

  /**
   * 기능 및 역할: 지출 한 건을 저장하기 전에 입력이 올바른지 검사한다.
   * 핵심 로직: 금액(1원 이상) -> 결제자 존재 -> 함께한 사람 1명 이상 -> 결제자가 함께한 사람에 포함 ->
   *            감면율 정수 -> 감면 대상 수 순서로 확인하고 처음 걸린 문제의 안내 문구를 돌려준다.
   *            memberIds는 현재 있는 참여자 id 목록이다.
   */
  function validateExpense(exp, memberIds) {
    const amount = Math.floor(Number(exp && exp.amount));
    if (!Number.isFinite(amount) || amount <= 0) return { ok: false, error: '금액을 입력하세요' };
    if (!memberIds.includes(exp.payer)) return { ok: false, error: '결제한 사람을 선택하세요' };
    const parts = (exp.participants || []).filter((id) => memberIds.includes(id));
    if (!parts.length) return { ok: false, error: '함께 쓴 사람을 한 명 이상 선택하세요' };
    if (!parts.includes(exp.payer)) return { ok: false, error: '결제한 사람은 함께 쓴 사람에 포함되어야 해요' };
    const rate = checkDiscountRates(parts, exp.discounts, amount);
    return rate.ok ? checkDiscountCount(parts, exp.discounts) : rate;
  }

  /**
   * 기능 및 역할: % 감면과 원 단위 감면이 각각 정수 범위 안에 있는지 검사한다.
   * 핵심 로직: 직접 감면액은 기본 부담액을 넘길 수 없다.
   */
  function checkDiscountRates(participants, discounts, amount) {
    for (const id of participants) {
      const v = discounts && discounts[id];
      if (v === undefined || v === null || v === '') continue;
      const { kind, value } = discountTerms(v);
      const n = Number(value);
      if (kind === 'won') {
        const isDigits = typeof value === 'number' || (typeof value === 'string' && /^\d*$/.test(value));
        if (!isDigits || !Number.isSafeInteger(n) || n < 0) {
          return { ok: false, error: '감면 금액은 0원 이상의 정수만 입력할 수 있어요' };
        }
        const max = Math.floor(amount / participants.length);
        if (n > max) return { ok: false, error: `감면 금액은 ${ns.won(max)}까지 입력할 수 있어요` };
      } else if (typeof v === 'object' || typeof v === 'boolean' || !Number.isInteger(n) || n < 0 || n > 100) {
        return { ok: false, error: '감면율은 0~100의 정수만 입력할 수 있어요' };
      }
    }
    return { ok: true };
  }

  /**
   * 기능 및 역할: 새 참여자 이름을 정리한다. 빈 이름은 거부하고, 동명이인은 (1), (2) 식으로 구분한다.
   * 핵심 로직: 이름 끝의 "(숫자)"를 뗀 기본 이름이 같은 사람들을 한 그룹으로 본다.
   *            그룹이 없으면 입력 그대로, 있으면 번호 없는 기존 이름은 (1)로 바꾸고(renames에 담음)
   *            새 사람은 가장 큰 번호 + 1을 받는다.
   * 반환: { ok, name, renames: [{ id, name }] } 또는 { ok: false, error }
   */
  function checkMemberName(members, name) {
    const n = String(name || '').trim();
    if (!n) return { ok: false, error: '이름을 입력하세요' };
    const base = (v) => v.replace(/\((\d+)\)$/, '');
    const group = members.filter((m) => base(m.name) === base(n));
    if (!group.length) return { ok: true, name: n, renames: [] };
    const numOf = (m) => { const t = /\((\d+)\)$/.exec(m.name); return t ? Number(t[1]) : 0; };
    const renames = group.filter((m) => numOf(m) === 0).map((m) => ({ id: m.id, name: `${m.name}(1)` }));
    const next = Math.max(...group.map((m) => numOf(m) || 1)) + 1;
    return { ok: true, name: `${base(n)}(${next})`, renames };
  }

  ns.discountTerms = discountTerms;
  ns.countDiscounted = countDiscounted;
  ns.checkDiscountCount = checkDiscountCount;
  ns.checkDiscountRates = checkDiscountRates;
  ns.validateExpense = validateExpense;
  ns.checkMemberName = checkMemberName;
})(globalThis.DutchPay = globalThis.DutchPay || {});
