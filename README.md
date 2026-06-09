# even — Find Your Gap

**The AI copilot for women's financial independence.** A working prototype of
the core *"Find Your Gap"* flow described in the even / Latitude 37 brief
(Workflow 3): a woman connects her super and income, even computes her personal
lifetime super gap, shows transparently which drivers cause it with cited
reasoning, and gives her one concrete, recoverable step.

> Guidance and education, not regulated financial advice.

---

## What's inside

| Piece | What it does |
| --- | --- |
| **Landing** (`/`) | The pitch, the structural-gap story, and the "$50k less super" framing. |
| **Find Your Gap wizard** (`/find-your-gap`) | A ~3-minute, jargon-free slider flow — age, income, super, care break, fund fees — with every data request explained. |
| **The reveal** | An animated count-up of your projected lifetime super gap (the "aha"). |
| **Driver breakdown** | The gap decomposed into four named drivers — pay gap, career breaks, unpaid super on parental leave, fund fees — each expandable to its reasoning and source. |
| **Projection chart** | Your path vs an "even playing field" path to age 67. |
| **Recover it** | One recoverable step with live what-if levers (extra contributions, switch to a low-cost fund) that recompute how much of the gap you close. |
| **even copilot** | A transparent chat that answers from *your* numbers, with citations, and never crosses into personal advice. |
| **See & correct the assumptions** | A live transparency panel — open every lever behind your number (return, retirement age, pay gap, benchmark fee, drawdown) and change it yourself. The whole result recalculates. This is the "transparent and correctable" pillar made literal. |
| **Peer context** | Your path vs an illustrative median balance for a woman your age, and vs the even path. |
| **Check-ins** | The "reason to return" — turning a one-off check into ongoing monitoring. |

### The engine

The financial model lives in [`lib/superModel.ts`](lib/superModel.ts). It runs a
**monthly compounding projection** and decomposes the gap via **cumulative
counterfactuals**, so the four drivers sum exactly to the difference between your
path and the even path. All assumptions (12% Super Guarantee, return, wage
growth, fees, pay gap, super-on-PPL from July 2025) are in one `MODEL` object and
are easy to correct — the "transparent and correctable" design from the brief.

Figures are illustrative, paraphrased from public reporting and
government/industry data (Status of Women 2025; ABS / Office for Women; AMP 2025;
Hudson Financial Planning 2026; WGEA; ATO; ASIC MoneySmart).

---

## Run locally

```bash
npm install
npm run dev
# open http://localhost:3000
```

Build for production:

```bash
npm run build && npm start
```

## Deploy to Vercel

This is a standard Next.js 14 (App Router) app — zero config needed.

**Option A — Git + Vercel dashboard**
1. Push this folder to a GitHub/GitLab repo.
2. In Vercel, **Add New → Project**, import the repo.
3. Framework preset auto-detects **Next.js**. Click **Deploy**. Done.

**Option B — Vercel CLI**
```bash
npm i -g vercel
vercel        # preview deploy
vercel --prod # production deploy
```

No environment variables are required — everything runs client-side, and no user
data ever leaves the browser.

---

## Tech

Next.js 14 · TypeScript · Tailwind CSS · Recharts · lucide-react.

Built for the Latitude 37 (by Airwallex) application.
