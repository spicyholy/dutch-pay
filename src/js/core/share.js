// 지출 한 건을 사람별 부담액으로 나누는 계산 (requirements 비기능 요구 6번 알고리즘)
(function (ns) {
  'use strict';

  /**
   * 기능 및 역할: 소수점 버림 후의 개인별 기본 부담액(잔여 분배 전)을 구한다.
   * 핵심 로직: 기본 부담액에서 비율 또는 원 단위 금액을 빼고, 줄어든 금액을 미감면 참여자에게 재분배한다.
   *            공통 분모를 100 × N으로 두고 BigInt로 계산해서 합산 후 한 번만 버림한다.
   */
  function baseShares(total, ids, discounts) {
    const out = {};
    if (!ids.length) return out;
    const T = BigInt(ns.toWon(total));
    const N = BigInt(ids.length);
    const denominator = 100n * N;
    const base = 100n * T;
    const reductions = new Map();
    let totalReduction = 0n;
    for (const id of ids) {
      const discount = ns.discountTerms(discounts && discounts[id]);
      let reduction;
      if (discount.kind === 'won') {
        const value = Number(discount.value);
        reduction = Number.isSafeInteger(value) && value > 0 && BigInt(value) <= T / N
          ? BigInt(value) * denominator : 0n;
      } else {
        reduction = T * BigInt(ns.toPct(discount.value));
      }
      if (reduction > 0n) {
        reductions.set(id, reduction);
        totalReduction += reduction;
      }
    }
    const R = N - BigInt(reductions.size);
    if (R === 0n || totalReduction === 0n) {
      for (const id of ids) out[id] = Number(T / N);
      return out;
    }
    for (const id of ids) {
      const reduction = reductions.get(id);
      out[id] = reduction === undefined
        ? Number((base * R + totalReduction) / (denominator * R))
        : Number((base - reduction) / denominator);
    }
    return out;
  }

  /**
   * 기능 및 역할: 나누어떨어지지 않아 남는 금액(원)을 구한다. 0이면 잔여 없음.
   * 핵심 로직: 총액에서 기본 부담액의 합을 뺀다.
   */
  function remainderOf(total, ids, discounts) {
    if (!ids.length) return 0;
    const base = baseShares(total, ids, discounts);
    return ns.toWon(total) - ids.reduce((s, id) => s + base[id], 0);
  }

  /**
   * 기능 및 역할: 지출 한 건의 최종 개인별 부담액을 구한다.
   * 핵심 로직: 남는 금액을 mode에 따라 처리한다.
   *   - 'payer'(기본): 결제자가 전부 부담
   *   - 'random': seed로 섞은 순서대로 1원씩 나눠 부담 (seed가 같으면 결과도 같음)
   */
  function expenseShares(exp, ids) {
    const total = ns.toWon(exp.amount);
    const shares = baseShares(total, ids, exp.discounts);
    const rest = total - ids.reduce((s, id) => s + shares[id], 0);
    if (rest > 0 && exp.mode === 'random') {
      const order = ns.shuffle(ids, exp.seed || 1);
      for (let i = 0; i < rest; i++) shares[order[i % order.length]] += 1;
    } else if (rest > 0) {
      shares[exp.payer] = (shares[exp.payer] || 0) + rest;
    }
    return shares;
  }

  ns.baseShares = baseShares;
  ns.remainderOf = remainderOf;
  ns.expenseShares = expenseShares;
})(globalThis.DutchPay = globalThis.DutchPay || {});
