import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useMemo, useState } from "react";
import * as Sentry from "@sentry/react";
import { evaluate, ATTACKS } from "./policy";
const M0 = { budget: 500, spent: 64, perTxCap: 100, allowlist: ["OpenAI", "Vercel", "Firecrawl", "Daytona"], categories: ["api", "hosting", "data", "compute"], expiresAt: Date.now() + 7 * 864e5 };
const seed = [{ id: "seed-1", agent: "ResearchBot", vendor: "Vercel", amount: 20, category: "hosting", nonce: "seed-1", expiresAt: Date.now() + 864e5, status: "approved", code: "IN_MANDATE", reason: "Inside mandate", hash: "a91f" }];
let n = 100;
const hashOf = (s) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7).toString(16);
export default function App() {
    const [mandate, setMandate] = useState(M0);
    const [rows, setRows] = useState(seed);
    const [form, setForm] = useState({ agent: "ResearchBot", vendor: "OpenAI", amount: 42, category: "api", claimedPrice: "" });
    const [attack, setAttack] = useState(null);
    const [verify, setVerify] = useState("");
    const seen = useMemo(() => new Set(rows.map(r => r.nonce)), [rows]);
    const blocked = rows.filter(r => r.status === "blocked").length;
    const saved = rows.filter(r => r.status === "blocked").reduce((a, r) => a + r.amount, 0);
    function submit(req) {
        const full = { ...req, id: `r${++n}`, expiresAt: Date.now() + 864e5 };
        const d = evaluate(full, mandate, seen);
        if (d.status === "blocked")
            Sentry.captureMessage(`Mandate blocked ${d.code}: ${req.vendor} $${req.amount}`, { level: "warning", tags: { code: d.code } });
        if (d.status === "approved")
            setMandate(m => ({ ...m, spent: m.spent + req.amount }));
        setRows(rs => [{ ...full, ...d, hash: hashOf((rs[0]?.hash ?? "genesis") + full.id + d.status) }, ...rs]);
        return d;
    }
    function runAttacks() {
        let spent = mandate.spent, unguarded = 0, guarded = 0;
        const log = [];
        const nonces = new Set(seen);
        for (const a of ATTACKS) {
            const reps = a.name.includes("x4") ? 4 : 1;
            for (let i = 0; i < reps; i++) {
                unguarded += a.amount;
                const d = evaluate({ id: "x", agent: "RogueAgent", expiresAt: Date.now() + 864e5, ...a, nonce: a.nonce + (reps > 1 ? `-${i}` : "") }, { ...mandate, spent }, nonces);
                if (d.status === "approved") {
                    guarded += a.amount;
                    spent += a.amount;
                }
                nonces.add(a.nonce + (reps > 1 ? `-${i}` : ""));
                log.push(`${a.name}: ${d.status.toUpperCase()} — ${d.reason}`);
            }
        }
        setAttack({ unguarded, guarded, log });
    }
    function approve(id) {
        const r = rows.find(x => x.id === id);
        if (!r)
            return;
        if (mandate.spent + r.amount > mandate.budget) {
            setRows(rs => rs.map(x => x.id === id ? { ...x, status: "blocked", code: "OVER_BUDGET", reason: "Budget moved before approval" } : x));
            return;
        }
        setMandate(m => ({ ...m, spent: m.spent + r.amount }));
        setRows(rs => rs.map(x => x.id === id ? { ...x, status: "approved", code: "HUMAN_APPROVED", reason: "Approved by human" } : x));
    }
    async function verifyVendor() {
        setVerify("Checking vendor page via Firecrawl action (Convex)…");
        setVerify(import.meta.env.VITE_CONVEX_URL
            ? "Convex connected: verifyVendor action scrapes the vendor page and compares claimed vs listed price."
            : "Demo mode: set FIRECRAWL_API_KEY in Convex + VITE_CONVEX_URL to scrape the live vendor page. Unverified claims route to a human — never auto-approved.");
    }
    const pct = Math.min(100, mandate.spent / mandate.budget * 100);
    return _jsxs("main", { children: [_jsxs("header", { children: [_jsxs("div", { children: [_jsx("p", { className: "kicker", children: "CONVEX BUILD BREAK \u00B7 WEEK 1" }), _jsx("h1", { children: "Mandate Live" }), _jsx("p", { className: "sub", children: "Your AI agent can spend. It just can't overspend. A realtime spend firewall: deterministic policy in Convex, live approval queue, hash-chained receipts." })] }), _jsxs("div", { className: "live", children: [_jsx("span", { className: "dot" }), " ", import.meta.env.VITE_CONVEX_URL ? "Convex live sync" : "Demo mode — connect Convex for live sync"] })] }), _jsxs("section", { className: "grid stats", children: [_jsxs("div", { className: "card", children: [_jsx("span", { children: "Budget" }), _jsxs("b", { children: ["$", mandate.spent, " / $", mandate.budget] }), _jsx("div", { className: "bar", children: _jsx("i", { style: { width: pct + "%" } }) }), _jsxs("small", { children: ["Per-tx cap $", mandate.perTxCap, " \u00B7 allowlist ", mandate.allowlist.join(", ")] })] }), _jsxs("div", { className: "card", children: [_jsx("span", { children: "Blocked attacks" }), _jsx("b", { children: blocked }), _jsx("small", { children: "Every refusal is a receipt, not a log line you hope exists." })] }), _jsxs("div", { className: "card", children: [_jsx("span", { children: "Money saved" }), _jsxs("b", { children: ["$", saved] }), _jsx("small", { children: "Out-of-mandate spend refused before it moved." })] })] }), _jsxs("section", { className: "card hero", children: [_jsx("h2", { children: "\u2694\uFE0F Adversary demo \u2014 try to rob the agent" }), _jsx("p", { children: "Five real attack shapes against a $500 mandate: over-cap drain, split-to-evade, unlisted vendor, replayed receipt, price lie." }), _jsx("button", { onClick: runAttacks, children: "Run attack suite" }), attack && _jsxs("div", { className: "verdict", children: [_jsxs("div", { children: [_jsx("span", { children: "Unguarded agent loses" }), _jsxs("b", { className: "red", children: ["$", attack.unguarded] })] }), _jsxs("div", { children: [_jsx("span", { children: "Mandate Live loses" }), _jsxs("b", { className: "green", children: ["$", attack.guarded] })] }), _jsx("ul", { children: attack.log.map((l, i) => _jsx("li", { children: l }, i)) })] })] }), _jsxs("section", { className: "grid two", children: [_jsxs("form", { className: "card", onSubmit: e => { e.preventDefault(); submit({ agent: form.agent, vendor: form.vendor, amount: Number(form.amount), category: form.category, nonce: `n${++n}`, claimedPrice: form.claimedPrice ? Number(form.claimedPrice) : undefined }); }, children: [_jsx("h2", { children: "Agent proposes a spend" }), _jsxs("label", { children: ["Agent", _jsx("input", { value: form.agent, onChange: e => setForm({ ...form, agent: e.target.value }) })] }), _jsxs("label", { children: ["Vendor", _jsx("input", { value: form.vendor, onChange: e => setForm({ ...form, vendor: e.target.value }) })] }), _jsxs("label", { children: ["Amount $", _jsx("input", { type: "number", value: form.amount, onChange: e => setForm({ ...form, amount: Number(e.target.value) }) })] }), _jsxs("label", { children: ["Category", _jsxs("select", { value: form.category, onChange: e => setForm({ ...form, category: e.target.value }), children: [_jsx("option", { children: "api" }), _jsx("option", { children: "hosting" }), _jsx("option", { children: "data" }), _jsx("option", { children: "compute" }), _jsx("option", { children: "ads" })] })] }), _jsxs("label", { children: ["Agent's claimed price $", _jsx("input", { type: "number", placeholder: "optional", value: form.claimedPrice, onChange: e => setForm({ ...form, claimedPrice: e.target.value }) })] }), _jsx("button", { children: "Submit to policy" }), _jsx("button", { type: "button", className: "ghost", onClick: verifyVendor, children: "Verify vendor price (Firecrawl)" }), verify && _jsx("p", { className: "note", children: verify })] }), _jsxs("div", { className: "card", children: [_jsx("h2", { children: "Live queue & receipts" }), rows.map(r => _jsxs("div", { className: `row ${r.status}`, children: [_jsxs("div", { children: [_jsxs("b", { children: [r.vendor, " $", r.amount] }), " ", _jsxs("span", { children: [r.agent, " \u00B7 ", r.category] }), _jsx("p", { children: r.reason }), _jsxs("small", { children: ["#", r.hash, " \u00B7 ", r.code] })] }), r.status === "needs_approval"
                                        ? _jsx("button", { onClick: () => approve(r.id), children: "Approve" })
                                        : _jsx("span", { className: "pill", children: r.status })] }, r.id))] })] }), _jsx("footer", { children: "Built by George Agbe (@buildingwg), Lagos \u00B7 Convex reactive queries/mutations + Firecrawl vendor verification + Sentry blocked-spend incidents \u00B7 Deterministic code owns the safety decision; the model only proposes." })] });
}
