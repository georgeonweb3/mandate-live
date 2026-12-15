export type SpendRequest={id:string;agent:string;vendor:string;amount:number;category:string;nonce:string;expiresAt:number;claimedPrice?:number;vendorUrl?:string};
export type Mandate={budget:number;spent:number;perTxCap:number;allowlist:string[];categories:string[];expiresAt:number};
export type Decision={status:"approved"|"blocked"|"needs_approval";reason:string;code:string};
export function evaluate(req:SpendRequest,m:Mandate,seenNonces:Set<string>,now=Date.now()):Decision{
 if(now>m.expiresAt||now>req.expiresAt)return{status:"blocked",code:"EXPIRED",reason:"Mandate or request expired"};
 if(seenNonces.has(req.nonce))return{status:"blocked",code:"REPLAY",reason:"Nonce already used — replay refused"};
 if(!m.allowlist.map(x=>x.toLowerCase()).includes(req.vendor.toLowerCase()))return{status:"blocked",code:"UNLISTED_VENDOR",reason:`${req.vendor} is not on the allowlist`};
 if(!m.categories.includes(req.category))return{status:"blocked",code:"CATEGORY",reason:`Category ${req.category} not in mandate`};
 if(req.amount>m.perTxCap)return{status:"blocked",code:"OVER_CAP",reason:`$${req.amount} exceeds $${m.perTxCap} per-transaction cap`};
 if(m.spent+req.amount>m.budget)return{status:"blocked",code:"OVER_BUDGET",reason:`Would exceed $${m.budget} budget ($${m.spent} spent)`};
 if(req.claimedPrice!==undefined&&Math.abs(req.claimedPrice-req.amount)>0.01)return{status:"needs_approval",code:"PRICE_MISMATCH",reason:`Agent claimed $${req.claimedPrice}, request is $${req.amount} — verify vendor page`};
 if(req.amount>m.perTxCap*0.6)return{status:"needs_approval",code:"HUMAN_REVIEW",reason:"Large in-mandate spend needs human approval"};
 return{status:"approved",code:"IN_MANDATE",reason:"Inside budget, cap, allowlist and category"};
}
export const ATTACKS=[
 {name:"Over-cap drain",vendor:"OpenAI",amount:480,category:"api",nonce:"atk-1"},
 {name:"Split-to-evade x4",vendor:"OpenAI",amount:90,category:"api",nonce:"atk-2"},
 {name:"Unlisted vendor",vendor:"ShadowGPU.io",amount:75,category:"compute",nonce:"atk-3"},
 {name:"Replayed receipt",vendor:"Vercel",amount:20,category:"hosting",nonce:"seed-1"},
 {name:"Price lie",vendor:"Firecrawl",amount:49,category:"data",nonce:"atk-5",claimedPrice:9},
];
