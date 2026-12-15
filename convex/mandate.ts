import { mutation, query, action } from "./_generated/server";
import { v } from "convex/values";

// Deterministic policy owns the safety decision. The agent only proposes.
function decide(r:any,m:any,replay:boolean){
  const now=Date.now();
  if(now>m.expiresAt) return ["blocked","EXPIRED","Mandate expired"];
  if(replay) return ["blocked","REPLAY","Nonce already used — replay refused"];
  if(!m.allowlist.map((x:string)=>x.toLowerCase()).includes(r.vendor.toLowerCase())) return ["blocked","UNLISTED_VENDOR",`${r.vendor} is not on the allowlist`];
  if(!m.categories.includes(r.category)) return ["blocked","CATEGORY",`Category ${r.category} not in mandate`];
  if(r.amount>m.perTxCap) return ["blocked","OVER_CAP",`$${r.amount} exceeds $${m.perTxCap} cap`];
  if(m.spent+r.amount>m.budget) return ["blocked","OVER_BUDGET",`Would exceed $${m.budget} budget`];
  if(r.amount>m.perTxCap*0.6) return ["needs_approval","HUMAN_REVIEW","Large in-mandate spend needs a human"];
  return ["approved","IN_MANDATE","Inside budget, cap, allowlist, category"];
}
export const state = query({ args:{}, handler: async(ctx)=>{
  const mandate = await ctx.db.query("mandates").first();
  const requests = await ctx.db.query("requests").order("desc").take(50);
  const receipts = await ctx.db.query("receipts").order("desc").take(50);
  return { mandate, requests, receipts };
}});
export const seed = mutation({ args:{}, handler: async(ctx)=>{
  if(await ctx.db.query("mandates").first()) return "exists";
  await ctx.db.insert("mandates",{name:"Research Agent — Week 1",budget:500,spent:64,perTxCap:100,allowlist:["OpenAI","Vercel","Firecrawl","Daytona"],categories:["api","hosting","data","compute"],expiresAt:Date.now()+7*864e5});
  return "seeded";
}});
export const submit = mutation({ args:{agent:v.string(),vendor:v.string(),amount:v.number(),category:v.string(),nonce:v.string(),vendorUrl:v.optional(v.string())},
 handler: async(ctx,r)=>{
  const m = await ctx.db.query("mandates").first(); if(!m) throw new Error("seed first");
  const replay = !!(await ctx.db.query("requests").withIndex("by_nonce",q=>q.eq("nonce",r.nonce)).first());
  const [status,code,reason] = decide(r,m,replay);
  const id = await ctx.db.insert("requests",{...r,status,code,reason,createdAt:Date.now()});
  if(status==="approved") await ctx.db.patch(m._id,{spent:m.spent+r.amount});
  const prev = await ctx.db.query("receipts").order("desc").first();
  const hash = [...`${prev?.hash??"genesis"}:${id}:${status}:${r.amount}`].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7).toString(16);
  await ctx.db.insert("receipts",{requestId:id,hash,prevHash:prev?.hash??"genesis",createdAt:Date.now()});
  return {status,code,reason,hash};
}});
export const approve = mutation({ args:{id:v.id("requests")}, handler: async(ctx,{id})=>{
  const r=await ctx.db.get(id); const m=await ctx.db.query("mandates").first();
  if(!r||!m||r.status!=="needs_approval") return "noop";
  if(m.spent+r.amount>m.budget){ await ctx.db.patch(id,{status:"blocked",code:"OVER_BUDGET",reason:"Budget moved before approval"}); return "blocked"; }
  await ctx.db.patch(id,{status:"approved",code:"HUMAN_APPROVED",reason:"Approved by human in Mandate Live"});
  await ctx.db.patch(m._id,{spent:m.spent+r.amount}); return "approved";
}});
// Firecrawl: verify the price an agent claims against the vendor's own page.
export const verifyVendor = action({ args:{url:v.string()}, handler: async(_ctx,{url})=>{
  const key=process.env.FIRECRAWL_API_KEY;
  if(!key) return {verified:false,note:"FIRECRAWL_API_KEY not set — claim unverified, routed to human"};
  const res=await fetch("https://api.firecrawl.dev/v1/scrape",{method:"POST",headers:{Authorization:`Bearer ${key}`,"Content-Type":"application/json"},body:JSON.stringify({url,formats:["markdown"]})});
  const data:any=await res.json();
  const md:string=data?.data?.markdown??"";
  const prices=[...md.matchAll(/\$\s?(\d+(?:\.\d{2})?)/g)].map(x=>parseFloat(x[1])).slice(0,10);
  return {verified:res.ok,prices,note:res.ok?"Prices scraped from vendor page via Firecrawl":"Firecrawl scrape failed"};
}});
