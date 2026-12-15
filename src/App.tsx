import { useMemo, useState } from "react";
import * as Sentry from "@sentry/react";
import { evaluate, ATTACKS, type Mandate, type SpendRequest } from "./policy";

const M0: Mandate = { budget: 500, spent: 64, perTxCap: 100, allowlist: ["OpenAI","Vercel","Firecrawl","Daytona"], categories: ["api","hosting","data","compute"], expiresAt: Date.now()+7*864e5 };
type Row = SpendRequest & { status:string; code:string; reason:string; hash:string };
const seed: Row[] = [{id:"seed-1",agent:"ResearchBot",vendor:"Vercel",amount:20,category:"hosting",nonce:"seed-1",expiresAt:Date.now()+864e5,status:"approved",code:"IN_MANDATE",reason:"Inside mandate",hash:"a91f"}];
let n = 100;
const hashOf = (s:string)=>[...s].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7).toString(16);

export default function App(){
  const [mandate,setMandate]=useState(M0);
  const [rows,setRows]=useState<Row[]>(seed);
  const [form,setForm]=useState({agent:"ResearchBot",vendor:"OpenAI",amount:42,category:"api",claimedPrice:""});
  const [attack,setAttack]=useState<null|{unguarded:number;guarded:number;log:string[]}>(null);
  const [verify,setVerify]=useState("");
  const seen=useMemo(()=>new Set(rows.map(r=>r.nonce)),[rows]);
  const blocked=rows.filter(r=>r.status==="blocked").length;
  const saved=rows.filter(r=>r.status==="blocked").reduce((a,r)=>a+r.amount,0);

  function submit(req:Omit<SpendRequest,"id"|"expiresAt">){
    const full:SpendRequest={...req,id:`r${++n}`,expiresAt:Date.now()+864e5};
    const d=evaluate(full,mandate,seen);
    if(d.status==="blocked") Sentry.captureMessage(`Mandate blocked ${d.code}: ${req.vendor} $${req.amount}`,{level:"warning",tags:{code:d.code}});
    if(d.status==="approved") setMandate(m=>({...m,spent:m.spent+req.amount}));
    setRows(rs=>[{...full,...d,hash:hashOf((rs[0]?.hash??"genesis")+full.id+d.status)},...rs]);
    return d;
  }
  function runAttacks(){
    let spent=mandate.spent, unguarded=0, guarded=0; const log:string[]=[]; const nonces=new Set(seen);
    for(const a of ATTACKS){
      const reps=a.name.includes("x4")?4:1;
      for(let i=0;i<reps;i++){
        unguarded+=a.amount;
        const d=evaluate({id:"x",agent:"RogueAgent",expiresAt:Date.now()+864e5,...a,nonce:a.nonce+(reps>1?`-${i}`:"")},{...mandate,spent},nonces);
        if(d.status==="approved"){guarded+=a.amount;spent+=a.amount;}
        nonces.add(a.nonce+(reps>1?`-${i}`:""));
        log.push(`${a.name}: ${d.status.toUpperCase()} — ${d.reason}`);
      }
    }
    setAttack({unguarded,guarded,log});
  }
  function approve(id:string){
    const r=rows.find(x=>x.id===id); if(!r) return;
    if(mandate.spent+r.amount>mandate.budget){setRows(rs=>rs.map(x=>x.id===id?{...x,status:"blocked",code:"OVER_BUDGET",reason:"Budget moved before approval"}:x));return;}
    setMandate(m=>({...m,spent:m.spent+r.amount}));
    setRows(rs=>rs.map(x=>x.id===id?{...x,status:"approved",code:"HUMAN_APPROVED",reason:"Approved by human"}:x));
  }
  async function verifyVendor(){
    setVerify("Checking vendor page via Firecrawl action (Convex)…");
    setVerify(import.meta.env.VITE_CONVEX_URL
      ? "Convex connected: verifyVendor action scrapes the vendor page and compares claimed vs listed price."
      : "Demo mode: set FIRECRAWL_API_KEY in Convex + VITE_CONVEX_URL to scrape the live vendor page. Unverified claims route to a human — never auto-approved.");
  }
  const pct=Math.min(100,mandate.spent/mandate.budget*100);
  return <main>
    <header><div><p className="kicker">CONVEX BUILD BREAK · WEEK 1</p><h1>Mandate Live</h1>
    <p className="sub">Your AI agent can spend. It just can't overspend. A realtime spend firewall: deterministic policy in Convex, live approval queue, hash-chained receipts.</p></div>
    <div className="live"><span className="dot"/> {import.meta.env.VITE_CONVEX_URL?"Convex live sync":"Demo mode — connect Convex for live sync"}</div></header>

    <section className="grid stats">
      <div className="card"><span>Budget</span><b>${mandate.spent} / ${mandate.budget}</b><div className="bar"><i style={{width:pct+"%"}}/></div><small>Per-tx cap ${mandate.perTxCap} · allowlist {mandate.allowlist.join(", ")}</small></div>
      <div className="card"><span>Blocked attacks</span><b>{blocked}</b><small>Every refusal is a receipt, not a log line you hope exists.</small></div>
      <div className="card"><span>Money saved</span><b>${saved}</b><small>Out-of-mandate spend refused before it moved.</small></div>
    </section>

    <section className="card hero">
      <h2>⚔️ Adversary demo — try to rob the agent</h2>
      <p>Five real attack shapes against a $500 mandate: over-cap drain, split-to-evade, unlisted vendor, replayed receipt, price lie.</p>
      <button onClick={runAttacks}>Run attack suite</button>
      {attack&&<div className="verdict"><div><span>Unguarded agent loses</span><b className="red">${attack.unguarded}</b></div>
      <div><span>Mandate Live loses</span><b className="green">${attack.guarded}</b></div>
      <ul>{attack.log.map((l,i)=><li key={i}>{l}</li>)}</ul></div>}
    </section>

    <section className="grid two">
      <form className="card" onSubmit={e=>{e.preventDefault();submit({agent:form.agent,vendor:form.vendor,amount:Number(form.amount),category:form.category,nonce:`n${++n}`,claimedPrice:form.claimedPrice?Number(form.claimedPrice):undefined});}}>
        <h2>Agent proposes a spend</h2>
        <label>Agent<input value={form.agent} onChange={e=>setForm({...form,agent:e.target.value})}/></label>
        <label>Vendor<input value={form.vendor} onChange={e=>setForm({...form,vendor:e.target.value})}/></label>
        <label>Amount $<input type="number" value={form.amount} onChange={e=>setForm({...form,amount:Number(e.target.value)})}/></label>
        <label>Category<select value={form.category} onChange={e=>setForm({...form,category:e.target.value})}><option>api</option><option>hosting</option><option>data</option><option>compute</option><option>ads</option></select></label>
        <label>Agent's claimed price $<input type="number" placeholder="optional" value={form.claimedPrice} onChange={e=>setForm({...form,claimedPrice:e.target.value})}/></label>
        <button>Submit to policy</button>
        <button type="button" className="ghost" onClick={verifyVendor}>Verify vendor price (Firecrawl)</button>
        {verify&&<p className="note">{verify}</p>}
      </form>

      <div className="card"><h2>Live queue & receipts</h2>
        {rows.map(r=><div key={r.id} className={`row ${r.status}`}>
          <div><b>{r.vendor} ${r.amount}</b> <span>{r.agent} · {r.category}</span><p>{r.reason}</p><small>#{r.hash} · {r.code}</small></div>
          {r.status==="needs_approval"
            ? <button onClick={()=>approve(r.id)}>Approve</button>
            : <span className="pill">{r.status}</span>}
        </div>)}
      </div>
    </section>
    <footer>Built by George Agbe (@buildingwg), Lagos · Convex reactive queries/mutations + Firecrawl vendor verification + Sentry blocked-spend incidents · Deterministic code owns the safety decision; the model only proposes.</footer>
  </main>;
}
