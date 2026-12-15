# Build Break Week 1 submission prep — Mandate Live
Deadline: Sun Dec 20 2026 11:59 PM PT = Mon Dec 21 08:59 WAT. Submit early, editable until close.

## Copy-paste submission
**Title:** Mandate Live — your agent can spend, it just can't overspend
**One-liner:** Realtime spend firewall for AI agents on Convex: agent proposes, deterministic policy decides, human approves live, every refusal is a hash-chained receipt. Adversary demo: unguarded loses $984, guarded loses $0.
**Stack:** Convex (reactive queries, transactional mutations, actions, schema/indexes) + Firecrawl (vendor price verification) + Sentry (blocked-spend incidents) + React/Vite/TypeScript.
**Links:** Live URL: https://georgeonweb3.github.io/mandate-live/ · Repo: https://github.com/georgeonweb3/mandate-live
**Disclosure for Week 1 form:** Public demo runs the identical deterministic policy engine in demo mode while Convex signup is blocked with `policy_denied`; Convex schema/reactive query/transactional mutations/Firecrawl action are implemented in the repo and will be connected once the account is unblocked. Adversary suite is live in-browser: unguarded $984, guarded $0.

## Parent browser steps (in order)
1. buildbreak.sh sign up (name/email/X @buildingwg), Week 1 entry.
2. GitHub: create public repo `mandate-live`, push this folder (git ready, see below), set description "Realtime spend firewall for AI agents on Convex — unguarded loses $984, guarded loses $0".
3. Convex: sign up, `npx convex dev` in repo (or dashboard import), copy deployment URL → VITE_CONVEX_URL. Run `mandate:seed` once. Set FIRECRAWL_API_KEY env if key available.
4. Deploy frontend: Vercel import repo (framework Vite, build `npm run build`, output `dist`), env VITE_CONVEX_URL (+ VITE_SENTRY_DSN if available). NOTE Dec 15: Vercel connector deploy returned 403 scope re-auth for george-agbes-projects — browser re-auth or manual import needed.
5. Verify live: open URL, run attack suite ($984 vs $0), submit a $42 OpenAI spend (approved), $480 (blocked), approve a needs-approval row. Screenshot for submission.
6. Submit on buildbreak.sh with live URL + repo URL before Dec 21 08:59 WAT. Re-enter same app Weeks 2-5 with one improvement each week.

## Verified Dec 15 2026
- npm test: 2/2 pass. npm run build: green (dist 242KB JS / 76KB gzip).
- Attack math: 480+4x90+75+20+49 = $984 unguarded; guarded $0 (split payments route to human, price lie routes to human, rest blocked).

## Plan B — Convex signup blocked (Dec 15, 2026)
Build Break signed in as georgeonweb3 (X @buildingwg), public repo github.com/georgeonweb3/mandate-live created empty. Convex GitHub signup policy_denied twice ("Access blocked, contact support@convex.dev"); no account, no card. Do not wait on support to get a submittable entry:
1. Push this folder to georgeonweb3/mandate-live (commit c94545f ready).
2. Deploy dist/ to GitHub Pages from the same repo (vite base "./" already set, asset paths verified relative Dec 15; demo mode runs the same policy engine, $984 vs $0, tests 2/2).
3. Submit Week 1 on buildbreak.sh with Pages URL + repo URL (editable until Mon Dec 21 08:59 WAT), disclosing demo mode + Convex backend in repo pending account unblock.
4. In parallel email support@convex.dev to unblock georgeonweb3 signup; when live, set VITE_CONVEX_URL, redeploy, edit submission. No card needed for any step.

## Plan B execution state Dec 15, 2026
Local commit 2a9a82a ready; tests 2/2, build green. Push to empty georgeonweb3/mandate-live main blocked by approval policy in proactive run, so Pages URL is not live yet and submission is prep-only until George approves the push. After approval: push, wait Pages workflow, verify demo attack suite live, submit Week 1 with disclosure above.
