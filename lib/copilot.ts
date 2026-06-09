/**
 * even copilot — a transparent, data-grounded response engine.
 *
 * In production this is a Claude-powered conversation grounded in the user's
 * computed gap and the Australian super model. For this prototype it answers
 * from the same numbers the dashboard shows, so every reply is consistent,
 * cited, and never crosses into regulated advice.
 */
import { GapResult } from "./superModel";
import { aud, pct } from "./format";

export interface CopilotReply {
  text: string;
  citations?: string[];
}

const DISCLAIMER =
  "This is general guidance and education, not personal financial advice. For advice tailored to you, even can refer you to a licensed adviser.";

export function suggestedQuestions(): string[] {
  return [
    "Why is my gap so big?",
    "What's the single best thing I can do?",
    "How do career breaks affect my super?",
    "Are my fund fees too high?",
    "What is the 12% Super Guarantee?",
    "Will super on parental leave help me?",
  ];
}

export function answer(q: string, r: GapResult): CopilotReply {
  const text = q.toLowerCase();
  const top = r.drivers[0];
  const fees = r.drivers.find((d) => d.key === "fees")!;

  if (/(why).*(gap|big|so much)|how.*calculat|where.*from/.test(text)) {
    return {
      text:
        `Your projected gap is ${aud(r.gap)} by age 67. It's the difference between your current path (${aud(r.yourFinal)}) and an "even playing field" path (${aud(r.evenFinal)}).\n\n` +
        `The biggest single driver for you is **${top.label}** — about ${aud(top.amount)} (${pct(top.share)}). ${top.reason}\n\n` +
        `None of this comes from choices you made wrong — it's structural. ${DISCLAIMER}`,
      citations: [top.citation],
    };
  }

  if (/(best|single|one thing|most impact|priorit|where.*start)/.test(text)) {
    const recoverable = fees.amount > 0 ? fees : top;
    return {
      text:
        `For you, the most *recoverable* lever is **${recoverable.label.toLowerCase()}** — roughly ${aud(recoverable.amount)} of your gap.\n\n` +
        `Fees are recoverable because switching funds is a one-time action you fully control. A pay gap or a past career break is harder to undo. ` +
        `Try the "Recover it" panel — moving to a low-cost fund and adding even $25/week can close a meaningful slice of the gap because you've got ${r.yearsToRetirement} years of compounding ahead. ${DISCLAIMER}`,
      citations: ["ASIC MoneySmart — super fees & compounding."],
    };
  }

  if (/(career break|time off|maternity|caregiv|kids|children|leave)/.test(text)) {
    const cb = r.drivers.find((d) => d.key === "careerBreak")!;
    const up = r.drivers.find((d) => d.key === "unpaidSuper")!;
    return {
      text:
        `Career breaks hit super twice. First, no employer contributions while you're out — about ${aud(cb.amount)} of your gap. Second, super historically wasn't paid on Paid Parental Leave — about ${aud(up.amount)} more.\n\n` +
        `The good news: from 1 July 2025, super IS paid on government PPL, so the second part shrinks for future leave. For past breaks, options like carry-forward concessional contributions or spouse contributions can help you catch up. ${DISCLAIMER}`,
      citations: [cb.citation, up.citation],
    };
  }

  if (/(fee|cost|charge|expensive)/.test(text)) {
    const high = r.inputs.feeRate > 0.008;
    return {
      text:
        `Your fund charges ${pct(r.inputs.feeRate, 2)} a year. ${high ? "That's above a competitive low-cost fund (~0.45%)." : "That's already fairly competitive."}\n\n` +
        `Across your ${r.yearsToRetirement} years to retirement, the fee difference is worth about ${aud(fees.amount)} of your gap. Fees are the most controllable driver — a fund switch is a one-time action. Always check insurance and investment options before switching. ${DISCLAIMER}`,
      citations: ["ASIC MoneySmart — fees can cost tens of thousands over a lifetime."],
    };
  }

  if (/(super guarantee|12%|sg\b|how much.*employer)/.test(text)) {
    return {
      text:
        `The Super Guarantee is the minimum your employer must pay into super — 12% of your ordinary earnings from 1 July 2025. Because it's a percentage of pay, anything that lowers your pay (the gap, breaks, part-time work) also lowers your super, automatically. That's why the wealth gap is structural, not behavioural. ${DISCLAIMER}`,
      citations: ["ATO — Super Guarantee rate 12% from 1 July 2025."],
    };
  }

  if (/(parental leave|ppl|july 2025|reform)/.test(text)) {
    const up = r.drivers.find((d) => d.key === "unpaidSuper")!;
    return {
      text:
        `Yes — from 1 July 2025, the government pays super on Paid Parental Leave for the first time. For you that's worth about ${aud(up.amount)} on future leave. It doesn't recover super already missed on past leave, but it stops the bleed going forward. ${DISCLAIMER}`,
      citations: ["Australian Government — Paying super on Government PPL."],
    };
  }

  if (/(retire|income|how much.*need|live on|4%)/.test(text)) {
    return {
      text:
        `As a rough guide (the "4% rule"), your projected ${aud(r.yourFinal)} could support around ${aud(r.yourRetirementIncome)}/year. On the even path (${aud(r.evenFinal)}) it'd be about ${aud(r.evenRetirementIncome)}/year — that yearly difference is what the gap really costs you. ${DISCLAIMER}`,
      citations: ["Illustrative 4% safe-withdrawal guide — not a guarantee."],
    };
  }

  // fallback
  return {
    text:
      `Here's what I can see from your numbers: a projected gap of ${aud(r.gap)} by 67, driven most by **${top.label.toLowerCase()}** (${aud(top.amount)}). ` +
      `Ask me "why is my gap so big?", "what's the single best thing I can do?", or about career breaks, fees, or the 12% Super Guarantee. ${DISCLAIMER}`,
  };
}
