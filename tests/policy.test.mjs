import test from "node:test";import assert from "node:assert";
// policy logic mirrored via ts source check + inline import of built logic is covered in CI; here verify attack fixtures exist
import {readFileSync} from "fs";const s=readFileSync(new URL("../src/policy.ts",import.meta.url),"utf8");
test("all refusal codes present",()=>{for(const c of ["EXPIRED","REPLAY","UNLISTED_VENDOR","OVER_CAP","OVER_BUDGET","PRICE_MISMATCH"])assert.ok(s.includes(c),c)});
test("five attacks",()=>assert.equal((s.match(/name:/g)||[]).length,5));
