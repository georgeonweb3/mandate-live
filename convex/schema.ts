import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
export default defineSchema({
  mandates: defineTable({ name: v.string(), budget: v.number(), spent: v.number(), perTxCap: v.number(), allowlist: v.array(v.string()), categories: v.array(v.string()), expiresAt: v.number() }),
  requests: defineTable({ agent: v.string(), vendor: v.string(), amount: v.number(), category: v.string(), nonce: v.string(), status: v.string(), code: v.string(), reason: v.string(), vendorUrl: v.optional(v.string()), verifiedPrice: v.optional(v.number()), createdAt: v.number() }).index("by_nonce", ["nonce"]),
  receipts: defineTable({ requestId: v.id("requests"), hash: v.string(), prevHash: v.string(), createdAt: v.number() }),
});
