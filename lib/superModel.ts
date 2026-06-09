/**
 * even — Super Gap engine
 * -----------------------------------------------------------------------------
 * A transparent, decomposable projection of an Australian woman's lifetime
 * superannuation outcome vs. an "even playing field" benchmark.
 *
 * Design principles (from the brief):
 *   - Transparent: every number traces back to a driver and an assumption.
 *   - Correctable: assumptions live in ONE place (MODEL) and can be overridden.
 *   - Guidance, not advice: outputs are illustrative projections, not advice.
 *
 * The model runs a monthly compounding projection so it cleanly handles
 * fractional career-break and parental-leave windows. The gap is decomposed
 * into four named drivers via cumulative counterfactuals, so the drivers sum
 * exactly to the projected difference between "your path" and "your even path".
 */

export const MODEL = {
  retirementAge: 67,
  // Long-run nominal assumptions for a "balanced" super investment option.
  returnRate: 0.072, // gross annual investment return
  wageGrowth: 0.032, // annual wage growth
  sgRate: 0.12, // Super Guarantee — legislated 12% from 1 July 2025
  contribTax: 0.15, // concessional contributions tax
  lowFee: 0.0045, // a competitive low-cost fund (0.45% p.a.)
  // The gender pay gap that flows through to the 12% SG. WGEA reports the
  // national average total-remuneration gap well above this; we use a
  // conservative base-salary figure so the model under-claims, not over-claims.
  payGap: 0.119,
  // Government Paid Parental Leave is paid at the national minimum wage and,
  // before 1 July 2025, carried NO super. We treat the first 6 months of any
  // caregiving break as PPL at this annualised pay.
  pplAnnualPay: 47000,
  pplYears: 0.5,
} as const;

export interface GapInputs {
  age: number;
  income: number; // current gross annual income (AUD)
  currentSuper: number; // current super balance (AUD)
  careerBreakYears: number; // total years out of paid work for caregiving (incl. PPL)
  feeRate: number; // her fund's annual fee, e.g. 0.011 for 1.1%
  // Optional levers used by the "recoverable step" what-if:
  extraWeekly?: number; // extra after-tax-equivalent contribution per week
  switchToLowFee?: boolean; // switch to MODEL.lowFee fund
}

export interface ProjectionScenario {
  income: number;
  currentSuper: number;
  feeRate: number;
  /** career break window, in years, fully out of work (income 0, no super) */
  fullBreakYears: number;
  /** parental-leave window, in years (income = pplAnnualPay) */
  pplYears: number;
  /** whether super is paid during the parental-leave window */
  pplSuperPaid: boolean;
  /** extra weekly contribution */
  extraWeekly: number;
}

export interface ProjectionResult {
  finalBalance: number;
  series: { age: number; balance: number }[];
}

/**
 * Monthly compounding projection from `age` to retirement.
 * The break/PPL window is assumed to start one year from now (forward-looking,
 * matching the "taking or planning a care break" primary segment).
 */
export function project(age: number, s: ProjectionScenario): ProjectionResult {
  const monthsTotal = Math.max(0, (MODEL.retirementAge - age) * 12);
  const mReturn = Math.pow(1 + MODEL.returnRate, 1 / 12) - 1;
  const mFee = s.feeRate / 12;
  const mWage = Math.pow(1 + MODEL.wageGrowth, 1 / 12) - 1;

  // Break window (in months from now), starting 12 months out.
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
    // grow the existing balance, net of fees
    balance *= 1 + mReturn - mFee;

    // determine this month's salary + super contribution
    const grownMonthlyIncome = (s.income / 12) * Math.pow(1 + mWage, m);
    let monthlyIncome: number;
    let superPaid: boolean;

    if (m >= breakStart && m < pplEnd) {
      monthlyIncome = MODEL.pplAnnualPay / 12;
      superPaid = s.pplSuperPaid;
    } else if (m >= pplEnd && m < breakEnd) {
      monthlyIncome = 0;
      superPaid = false;
    } else {
      monthlyIncome = grownMonthlyIncome;
      superPaid = true;
    }

    if (superPaid && monthlyIncome > 0) {
      balance += monthlyIncome * MODEL.sgRate * (1 - MODEL.contribTax);
    }
    // voluntary extra contribution every working month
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
  amount: number; // dollars of the gap attributable to this driver
  share: number; // 0..1 share of the total gap
  reason: string;
  citation: string;
}

export interface GapResult {
  inputs: GapInputs;
  yourFinal: number;
  evenFinal: number;
  gap: number;
  drivers: Driver[];
  yourSeries: { age: number; balance: number }[];
  evenSeries: { age: number; balance: number }[];
  yearsToRetirement: number;
  // illustrative "income each year in retirement" using the 4% rule
  yourRetirementIncome: number;
  evenRetirementIncome: number;
}

function splitBreak(careerBreakYears: number) {
  const pplYears = Math.min(careerBreakYears, MODEL.pplYears);
  const fullBreakYears = Math.max(0, careerBreakYears - pplYears);
  return { pplYears, fullBreakYears };
}

/**
 * Compute the gap and decompose it into four drivers via cumulative
 * counterfactuals. Each step removes one structural disadvantage; the delta it
 * produces is that driver's contribution. By construction the four drivers sum
 * to (evenFinal - yourFinal).
 */
export function computeGap(inputs: GapInputs): GapResult {
  const { age } = inputs;
  const { pplYears, fullBreakYears } = splitBreak(inputs.careerBreakYears);
  const extraWeekly = inputs.extraWeekly ?? 0;
  // The benchmark "low-cost" fund should never be more expensive than her own —
  // some users already sit below it. This keeps the fees driver non-negative and
  // guarantees the drivers sum exactly to the gap.
  const evenFee = Math.min(inputs.feeRate, MODEL.lowFee);
  const herFee = inputs.switchToLowFee ? evenFee : inputs.feeRate;

  // S0 — your actual path
  const base: ProjectionScenario = {
    income: inputs.income,
    currentSuper: inputs.currentSuper,
    feeRate: herFee,
    fullBreakYears,
    pplYears,
    pplSuperPaid: false,
    extraWeekly,
  };
  const s0 = project(age, base).finalBalance;

  // S1 — fix the pay gap (gross income up to the male-equivalent)
  const evenIncome = inputs.income / (1 - MODEL.payGap);
  const s1 = project(age, { ...base, income: evenIncome }).finalBalance;

  // S2 — also pay super on parental leave
  const s2 = project(age, {
    ...base,
    income: evenIncome,
    pplSuperPaid: true,
  }).finalBalance;

  // S3 — also remove the career break (she keeps working & contributing)
  const s3 = project(age, {
    ...base,
    income: evenIncome,
    pplSuperPaid: true,
    fullBreakYears: 0,
    pplYears: 0,
  }).finalBalance;

  // S4 — also switch to a low-cost fund
  const s4 = project(age, {
    ...base,
    income: evenIncome,
    pplSuperPaid: true,
    fullBreakYears: 0,
    pplYears: 0,
    feeRate: evenFee,
  }).finalBalance;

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
      reason:
        `Time out of paid work for caregiving means ${fullBreakYears.toFixed(1)} year(s) of zero employer super, right in your highest-compounding decades.`,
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
      reason:
        `Your fund charges ${(inputs.feeRate * 100).toFixed(2)}% a year. The difference vs a 0.45% fund looks tiny — but on a balance growing for ${MODEL.retirementAge - age} years, fee drag is one of the most recoverable parts of your gap.`,
      citation: "ASIC MoneySmart — the long-run impact of super fees.",
    },
  ].sort((a, b) => b.amount - a.amount);

  const yourSeries = project(age, base).series;
  const evenSeries = project(age, {
    ...base,
    income: evenIncome,
    pplSuperPaid: true,
    fullBreakYears: 0,
    pplYears: 0,
    feeRate: evenFee,
  }).series;

  return {
    inputs,
    yourFinal,
    evenFinal,
    gap,
    drivers,
    yourSeries,
    evenSeries,
    yearsToRetirement: MODEL.retirementAge - age,
    yourRetirementIncome: yourFinal * 0.04,
    evenRetirementIncome: evenFinal * 0.04,
  };
}

/**
 * Compute the impact of a recoverable step: extra weekly contribution and/or
 * switching to a low-fee fund. Returns how many dollars and what % of the gap
 * it recovers.
 */
export function computeRecovery(
  inputs: GapInputs,
  extraWeekly: number,
  switchToLowFee: boolean
) {
  const baseline = computeGap({ ...inputs, extraWeekly: 0, switchToLowFee: false });
  const improved = computeGap({ ...inputs, extraWeekly, switchToLowFee });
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
