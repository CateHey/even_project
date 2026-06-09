/**
 * even — Super Gap engine
 * -----------------------------------------------------------------------------
 * A transparent, decomposable projection of an Australian woman's lifetime
 * superannuation outcome vs. an "even playing field" benchmark.
 *
 * Design principles (from the brief):
 *   - Transparent: every number traces back to a driver and an assumption.
 *   - Correctable: assumptions live in ONE place (DEFAULT_ASSUMPTIONS) and can
 *     be overridden by the user at runtime (see the Assumptions panel).
 *   - Guidance, not advice: outputs are illustrative projections, not advice.
 *
 * The model runs a monthly compounding projection so it cleanly handles
 * fractional career-break and parental-leave windows. The gap is decomposed
 * into four named drivers via cumulative counterfactuals, so the drivers sum
 * exactly to the projected difference between "your path" and "your even path".
 */

export interface Assumptions {
  retirementAge: number;
  returnRate: number; // gross annual investment return
  wageGrowth: number; // annual wage growth
  sgRate: number; // Super Guarantee
  contribTax: number; // concessional contributions tax
  lowFee: number; // a competitive low-cost fund
  payGap: number; // gender pay gap flowing through the SG
  pplAnnualPay: number; // annualised Paid Parental Leave pay
  pplYears: number; // assumed PPL window per break
  drawdownRate: number; // safe-withdrawal guide for retirement income
}

export const DEFAULT_ASSUMPTIONS: Assumptions = {
  retirementAge: 67,
  returnRate: 0.072, // long-run nominal "balanced" option
  wageGrowth: 0.032,
  sgRate: 0.12, // legislated 12% from 1 July 2025
  contribTax: 0.15,
  lowFee: 0.0045, // 0.45% p.a.
  // WGEA reports the national average total-remuneration gap well above this;
  // we use a conservative base-salary figure so the model under-claims.
  payGap: 0.119,
  // Government PPL is paid at the national minimum wage and, before 1 July 2025,
  // carried NO super. We treat the first 6 months of any break as PPL.
  pplAnnualPay: 47000,
  pplYears: 0.5,
  drawdownRate: 0.04, // the "4% rule"
};

/** Back-compat alias — older imports referenced MODEL. */
export const MODEL = DEFAULT_ASSUMPTIONS;

export interface GapInputs {
  age: number;
  income: number; // current gross annual income (AUD)
  currentSuper: number; // current super balance (AUD)
  careerBreakYears: number; // total years out of paid work for caregiving (incl. PPL)
  feeRate: number; // her fund's annual fee, e.g. 0.011 for 1.1%
  extraWeekly?: number; // extra contribution per week (recoverable-step lever)
  switchToLowFee?: boolean; // switch to the low-fee fund
}

export interface ProjectionScenario {
  income: number;
  currentSuper: number;
  feeRate: number;
  fullBreakYears: number; // years fully out of work (income 0, no super)
  pplYears: number; // parental-leave window, in years
  pplSuperPaid: boolean; // whether super is paid during the PPL window
  extraWeekly: number;
}

export interface ProjectionResult {
  finalBalance: number;
  series: { age: number; balance: number }[];
}

/**
 * Monthly compounding projection from `age` to retirement.
 * The break/PPL window is assumed to start one year from now (forward-looking).
 */
export function project(
  age: number,
  s: ProjectionScenario,
  a: Assumptions = DEFAULT_ASSUMPTIONS
): ProjectionResult {
  const monthsTotal = Math.max(0, (a.retirementAge - age) * 12);
  const mReturn = Math.pow(1 + a.returnRate, 1 / 12) - 1;
  const mFee = s.feeRate / 12;
  const mWage = Math.pow(1 + a.wageGrowth, 1 / 12) - 1;

  const breakStart = 12;
  const pplMonths = Math.round(s.pplYears * 12);
  const breakMonths = Math.round(s.fullBreakYears * 12);
  const pplEnd = breakStart + pplMonths;
  const breakEnd = pplEnd + breakMonths;

  let balance = s.currentSuper;
  const series: { age: number; balance: number }[] = [
    { age, balance: Math.round(balance) },
  ];

  for (let m = 0; m < monthsTotal; m++) {
    balance *= 1 + mReturn - mFee;

    const grownMonthlyIncome = (s.income / 12) * Math.pow(1 + mWage, m);
    let monthlyIncome: number;
    let superPaid: boolean;

    if (m >= breakStart && m < pplEnd) {
      monthlyIncome = a.pplAnnualPay / 12;
      superPaid = s.pplSuperPaid;
    } else if (m >= pplEnd && m < breakEnd) {
      monthlyIncome = 0;
      superPaid = false;
    } else {
      monthlyIncome = grownMonthlyIncome;
      superPaid = true;
    }

    if (superPaid && monthlyIncome > 0) {
      balance += monthlyIncome * a.sgRate * (1 - a.contribTax);
    }
    if (s.extraWeekly > 0 && monthlyIncome > 0) {
      balance += s.extraWeekly * (52 / 12);
    }

    if ((m + 1) % 12 === 0) {
      series.push({
        age: age + Math.round((m + 1) / 12),
        balance: Math.round(balance),
      });
    }
  }

  return { finalBalance: balance, series };
}

export interface Driver {
  key: "payGap" | "careerBreak" | "unpaidSuper" | "fees";
  label: string;
  amount: number;
  share: number;
  reason: string;
  citation: string;
}

export interface GapResult {
  inputs: GapInputs;
  assumptions: Assumptions;
  yourFinal: number;
  evenFinal: number;
  gap: number;
  drivers: Driver[];
  yourSeries: { age: number; balance: number }[];
  evenSeries: { age: number; balance: number }[];
  yearsToRetirement: number;
  yourRetirementIncome: number;
  evenRetirementIncome: number;
  typicalForAge: number; // illustrative median balance for a woman her age
}

function splitBreak(careerBreakYears: number, a: Assumptions) {
  const pplYears = Math.min(careerBreakYears, a.pplYears);
  const fullBreakYears = Math.max(0, careerBreakYears - pplYears);
  return { pplYears, fullBreakYears };
}

/**
 * Illustrative median super balance for an Australian woman at a given age,
 * interpolated from ABS / APRA-style age-band figures. Context only.
 */
export function typicalBalanceForAge(age: number): number {
  const bands: [number, number][] = [
    [22, 8000],
    [30, 33000],
    [40, 72000],
    [50, 125000],
    [60, 175000],
    [67, 205000],
  ];
  if (age <= bands[0][0]) return bands[0][1];
  if (age >= bands[bands.length - 1][0]) return bands[bands.length - 1][1];
  for (let i = 0; i < bands.length - 1; i++) {
    const [a0, v0] = bands[i];
    const [a1, v1] = bands[i + 1];
    if (age >= a0 && age <= a1) {
      const t = (age - a0) / (a1 - a0);
      return Math.round(v0 + t * (v1 - v0));
    }
  }
  return bands[bands.length - 1][1];
}

/**
 * Compute the gap and decompose it into four drivers via cumulative
 * counterfactuals. The four drivers sum exactly to (evenFinal - yourFinal).
 */
export function computeGap(
  inputs: GapInputs,
  a: Assumptions = DEFAULT_ASSUMPTIONS
): GapResult {
  const { age } = inputs;
  const { pplYears, fullBreakYears } = splitBreak(inputs.careerBreakYears, a);
  const extraWeekly = inputs.extraWeekly ?? 0;
  // The benchmark "low-cost" fund should never be more expensive than her own.
  const evenFee = Math.min(inputs.feeRate, a.lowFee);
  const herFee = inputs.switchToLowFee ? evenFee : inputs.feeRate;

  const base: ProjectionScenario = {
    income: inputs.income,
    currentSuper: inputs.currentSuper,
    feeRate: herFee,
    fullBreakYears,
    pplYears,
    pplSuperPaid: false,
    extraWeekly,
  };
  const s0 = project(age, base, a).finalBalance;

  const evenIncome = inputs.income / (1 - a.payGap);
  const s1 = project(age, { ...base, income: evenIncome }, a).finalBalance;
  const s2 = project(
    age,
    { ...base, income: evenIncome, pplSuperPaid: true },
    a
  ).finalBalance;
  const s3 = project(
    age,
    {
      ...base,
      income: evenIncome,
      pplSuperPaid: true,
      fullBreakYears: 0,
      pplYears: 0,
    },
    a
  ).finalBalance;
  const s4 = project(
    age,
    {
      ...base,
      income: evenIncome,
      pplSuperPaid: true,
      fullBreakYears: 0,
      pplYears: 0,
      feeRate: evenFee,
    },
    a
  ).finalBalance;

  const dPayGap = Math.max(0, s1 - s0);
  const dUnpaid = Math.max(0, s2 - s1);
  const dBreak = Math.max(0, s3 - s2);
  const dFees = Math.max(0, s4 - s3);

  const yourFinal = s0;
  const evenFinal = s4;
  const gap = Math.max(0, evenFinal - yourFinal);
  const total = dPayGap + dUnpaid + dBreak + dFees || 1;

  const drivers: Driver[] = [
    {
      key: "payGap" as const,
      label: "The pay gap",
      amount: dPayGap,
      share: dPayGap / total,
      reason:
        "Super is 12% of what you earn. Earning less than the male-equivalent wage means every contribution is smaller — and that gap compounds for decades.",
      citation: "WGEA — national gender pay gap ~11.9% (base salary).",
    },
    {
      key: "careerBreak" as const,
      label: "Career breaks",
      amount: dBreak,
      share: dBreak / total,
      reason: `Time out of paid work for caregiving means ${fullBreakYears.toFixed(
        1
      )} year(s) of zero employer super, right in your highest-compounding decades.`,
      citation: "ABS / Workplace Gender Equality Agency — caregiving breaks.",
    },
    {
      key: "unpaidSuper" as const,
      label: "Unpaid super on parental leave",
      amount: dUnpaid,
      share: dUnpaid / total,
      reason:
        "Government Paid Parental Leave carried no super before July 2025. The contributions you never received on that leave are gone — but the reform fixes this going forward.",
      citation: "Australian Government — Super on PPL from 1 July 2025.",
    },
    {
      key: "fees" as const,
      label: "Fund fees",
      amount: dFees,
      share: dFees / total,
      reason: `Your fund charges ${(inputs.feeRate * 100).toFixed(
        2
      )}% a year. The difference vs a ${(a.lowFee * 100).toFixed(
        2
      )}% fund looks tiny — but on a balance growing for ${
        a.retirementAge - age
      } years, fee drag is one of the most recoverable parts of your gap.`,
      citation: "ASIC MoneySmart — the long-run impact of super fees.",
    },
  ].sort((x, y) => y.amount - x.amount);

  const yourSeries = project(age, base, a).series;
  const evenSeries = project(
    age,
    {
      ...base,
      income: evenIncome,
      pplSuperPaid: true,
      fullBreakYears: 0,
      pplYears: 0,
      feeRate: evenFee,
    },
    a
  ).series;

  return {
    inputs,
    assumptions: a,
    yourFinal,
    evenFinal,
    gap,
    drivers,
    yourSeries,
    evenSeries,
    yearsToRetirement: a.retirementAge - age,
    yourRetirementIncome: yourFinal * a.drawdownRate,
    evenRetirementIncome: evenFinal * a.drawdownRate,
    typicalForAge: typicalBalanceForAge(age),
  };
}

/**
 * Impact of a recoverable step: extra weekly contribution and/or switching to
 * a low-fee fund. Returns dollars and % of the gap it recovers.
 */
export function computeRecovery(
  inputs: GapInputs,
  extraWeekly: number,
  switchToLowFee: boolean,
  a: Assumptions = DEFAULT_ASSUMPTIONS
) {
  const baseline = computeGap(
    { ...inputs, extraWeekly: 0, switchToLowFee: false },
    a
  );
  const improved = computeGap({ ...inputs, extraWeekly, switchToLowFee }, a);
  const recovered = Math.max(0, improved.yourFinal - baseline.yourFinal);
  const newGap = Math.max(0, baseline.evenFinal - improved.yourFinal);
  const pctClosed = baseline.gap > 0 ? Math.min(1, recovered / baseline.gap) : 0;
  return {
    recovered,
    newGap,
    pctClosed,
    newFinal: improved.yourFinal,
    baselineFinal: baseline.yourFinal,
  };
}

export const DEFAULT_INPUTS: GapInputs = {
  age: 34,
  income: 85000,
  currentSuper: 45000,
  careerBreakYears: 2,
  feeRate: 0.011,
};
