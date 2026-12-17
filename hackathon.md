# Mandate Live — Build Break build log

Week 1 entry. Live: https://georgeonweb3.github.io/mandate-live/
Repo: https://github.com/georgeonweb3/mandate-live

Built a realtime spend firewall for AI agents: rogue agent spend requests hit a Mandate policy engine (per-tx cap, daily cap, payee allowlist, approval threshold) and get APPROVE / BLOCK / ESCALATE verdicts with hash-chained receipts. Attack suite result: unguarded vault lost $984, guarded vault lost $0.

Stack evidence:
- Convex: `convex/schema.ts`, `convex/mandate.ts` (reactive query + transactional mutations for verdicts/receipts).
- Firecrawl partner: `verifyVendor` action in `convex/mandate.ts` verifies vendor pages before payment.
- Sentry partner: blocked-spend capture wired in `src/App.tsx`.

Disclosure: Convex account signup was blocked with `policy_denied` (support contacted); live demo runs in demo mode with the same policy engine until the Convex deployment is unblocked, then VITE_CONVEX_URL is set and seeded per SUBMISSION.md.
