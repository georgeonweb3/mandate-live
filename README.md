# Mandate Live — your agent can spend, it just can't overspend

**Live demo:** https://georgeonweb3.github.io/mandate-live/ · **Adversary result: unguarded agent loses $984, Mandate Live loses $0.**

> Week 1 submission note: the public demo currently runs the identical policy engine in demo mode while Convex account signup is blocked (`policy_denied`); the Convex schema, reactive query, transactional mutations, and Firecrawl action are in `convex/` ready to deploy once the account is unblocked.

An AI agent with a wallet is one prompt injection away from an empty budget. Mandate Live is a realtime spend firewall: the agent proposes, deterministic policy in Convex decides, a human approves the grey zone live, and every decision — approved or refused — lands as a hash-chained receipt.

Worked example: ResearchBot has a $500 mandate, $100/tx cap, allowlist OpenAI/Vercel/Firecrawl/Daytona. A rogue agent tries an over-cap $480 drain, four split $90 payments, an unlisted vendor, a replayed receipt, and a price lie ($9 claimed, $49 requested). Unguarded: **$984 gone**. Guarded: **$0**, five refusal receipts with reasons.

## Why Convex is the hero
- **Reactive queries** (`convex/mandate.ts: state`) — approval queue and receipts sync to every open tab instantly; a human approving on their phone unblocks the agent everywhere.
- **Mutations as the policy gate** (`submit`, `approve`) — budget/cap/allowlist/replay checks run server-side in one transaction with the spend, so two concurrent agent requests can't both slip under the budget.
- **Actions for the outside world** (`verifyVendor`) — Firecrawl scrapes the vendor's own pricing page to check the price the agent claimed before money moves.
- **Schema + indexes** (`convex/schema.ts`) — nonce index makes replay refusal an indexed lookup, not a scan.

## Partners
- **Firecrawl** — vendor price verification (`verifyVendor` action, `FIRECRAWL_API_KEY` in Convex env).
- **Sentry** — every blocked overspend is captured as a warning incident tagged with its refusal code (`VITE_SENTRY_DSN`).

## Run it
```bash
npm install
npx convex dev        # creates deployment, writes VITE_CONVEX_URL to .env.local
npm run dev
```
Without a Convex URL the app runs in demo mode with the identical policy engine (`src/policy.ts`) so judges can run the attack suite with zero setup. Set `FIRECRAWL_API_KEY` in the Convex dashboard and `VITE_SENTRY_DSN` in `.env.local` for partner features. Seed once via Convex dashboard: `mandate:seed`.

## What is real and what is not
| Layer | Real | Simulated |
|---|---|---|
| Policy decisions | Deterministic engine, same code client + Convex mutation | — |
| Realtime sync | Convex reactive queries when `VITE_CONVEX_URL` set | Local state in demo mode |
| Money | — | Dollar amounts are mandate accounting; no payment rail moves funds yet |
| Vendor verification | Firecrawl scrape action with API key | Unverified-claim routing to human without key |
| Incidents | Sentry capture with DSN | No-op without DSN |

Known weakness: demo-mode state is per-tab; the Convex deployment is the shared source of truth. Fix is the deploy step in SUBMISSION.md, not more code.

Built by George Agbe (@buildingwg), Lagos, for Convex Build Break Week 1.
