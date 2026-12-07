import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import {readFileSync} from "node:fs";
const src=readFileSync("shopify/assets/sds-tracking-preview.js","utf8");
const parser=src.slice(src.indexOf("function consumeMailReference(){"),src.indexOf("\nconst STATES="));
const lifecycle=src.slice(src.indexOf("function processMailReference(){"),src.indexOf("\n\n})();",src.indexOf("function processMailReference(){")));
const one="SDS-AAAA-BBBB-CCCC-DDDD-EEEE",two="SDS-1111-2222-3333-4444-5555";
function harness(hash="",enabled=true,denyCleanup=false){
 const lookups=[],events={},dEvents=[],location={hash,pathname:"/pages/seguimiento",search:"?utm_source=brevo"};
 const calls={reset:0,ready:0,clear:0,stop:0};
 const document={hidden:false,addEventListener:(name,fn)=>dEvents[name]=fn};
 const window={location,addEventListener:(name,fn)=>events[name]=fn};
 const ctx={window,document,history:{state:null,replaceState:(_,__,url)=>{if(denyCleanup)throw Error("denied");assert.equal(url,"/pages/seguimiento?utm_source=brevo");location.hash="";}},
  normalizeReference:s=>s,adapter:{enabled},els:{input:{value:"",setAttribute(){}}},
  resetTracking(){calls.reset++;ctx.activeReference=null;ctx.loading=false;},setReady(){calls.ready++;},
  performLookup(r,initial){lookups.push([r,initial]);ctx.activeReference=r;ctx.loading=true;},
  clearSensitive(){calls.clear++;ctx.activeReference=null;ctx.loading=false;},
  stopTimer(){calls.stop++;},activeReference:null,loading:false};
 vm.createContext(ctx);vm.runInContext(parser+"\n"+lifecycle,ctx);
 return {lookups,calls,events,dEvents,location,ctx,document};
}
test("fresh email navigation starts exactly one lookup and clears credential",()=>{
 const h=harness("#sds="+one);assert.deepEqual(h.lookups,[[one,true]]);assert.equal(h.location.hash,"");
 h.events.pageshow({persisted:false});h.events.hashchange();assert.equal(h.lookups.length,1);
});
test("email opened on an existing page; new ID cancels prior lookup",()=>{
 const h=harness();assert.equal(h.lookups.length,0);
 h.location.hash="#sds="+one;h.events.hashchange();assert.deepEqual(h.lookups,[[one,true]]);
 h.location.hash="#sds="+two;h.events.hashchange();assert.deepEqual(h.lookups,[[one,true],[two,true]]);assert.equal(h.calls.reset,2);
});
test("foreground, bfcache restoration and encoded canonical fragments",()=>{
 const h=harness();h.document.hidden=true;h.dEvents.visibilitychange();assert.equal(h.calls.stop,1);
 h.location.hash="#sds="+one.replaceAll("-","%2D");h.document.hidden=false;h.dEvents.visibilitychange();assert.deepEqual(h.lookups,[[one,true]]);
 h.location.hash="#sds="+two;h.events.pageshow({persisted:true});assert.equal(h.calls.clear,1);assert.deepEqual(h.lookups,[[one,true],[two,true]]);
});
test("malformed, ambiguous or unrelated fragments do not query; privacy guard unchanged",()=>{
 for(const raw of ["#sds=bad","#sds="+one+"&id=2","#sds="+one+"%20","#sds=%ZZ","#sds="+one.toLowerCase()]){const h=harness(raw);assert.equal(h.lookups.length,0);assert.equal(h.location.hash,"");}
 const h=harness("#details");assert.equal(h.location.hash,"#details");assert.equal(h.lookups.length,0);
 const blocked=harness("#sds="+one,false);assert.equal(blocked.lookups.length,0);const deny=harness("#sds="+one,true,true);assert.equal(deny.lookups.length,0);
});
