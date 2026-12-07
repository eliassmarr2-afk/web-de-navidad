import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import vm from "node:vm";
const src=readFileSync("shopify/assets/sds-tracking-preview.js","utf8");
const start=src.indexOf("function consumeMailReference(){"),end=src.indexOf("\nconst STATES=",start);
const fn=src.slice(start,end);
const valid="SDS-AAAA-BBBB-CCCC-DDDD-EEEE";
function run(hash,{fail=false}={}) {
 let url=null,normalizations=0;
 const c={window:{location:{hash,pathname:"/pages/seguimiento",search:"?utm_source=email"}},history:{state:null,replaceState(_s,_t,next){if(fail)throw Error("denied");url=next;}},normalizeReference(x){normalizations++;return x;}};
 vm.createContext(c);const ref=vm.runInContext(fn+"\nconsumeMailReference()",c);return {ref,url,normalizations};
}
test("canonical SDS fragment is consumed before lookup and removed from browser URL",()=>{assert.deepEqual(run("#sds="+valid),{ref:valid,url:"/pages/seguimiento?utm_source=email",normalizations:1});assert.ok(src.includes("if(mailReference&&adapter.enabled)performLookup(mailReference,true)"));});
test("manual lookup unchanged and unrelated fragments not consumed",()=>{assert.deepEqual(run(""),{ref:null,url:null,normalizations:0});assert.deepEqual(run("#details"),{ref:null,url:null,normalizations:0});assert.ok(src.includes('els.form?.addEventListener("submit"'));});
test("invalid or extra data rejected and removed, no lookup if history cleanup fails",()=>{for(const v of ["#sds=123","#sds="+valid+"&id=2","#sds="+valid+"%20","#sds=<img>"])assert.deepEqual(run(v),{ref:null,url:"/pages/seguimiento?utm_source=email",normalizations:0});assert.deepEqual(run("#sds="+valid,{fail:true}),{ref:null,url:null,normalizations:0});});
test("no storage or new auth endpoint, existing public adapter is reused",()=>{assert.ok(!fn.includes("localStorage"));assert.ok(!fn.includes("sessionStorage"));assert.ok(!fn.includes("fetch("));assert.ok(src.includes('endpoint:"https://bnatbusjdomvnsurgtja.supabase.co/functions/v1/sds-log-public-v1"'));});
