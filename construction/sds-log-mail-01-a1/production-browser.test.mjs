import {chromium} from "playwright";
import assert from "node:assert/strict";
const browser=await chromium.launch({headless:true});
const origin="https://santadelsur.store",endpoint="https://bnatbusjdomvnsurgtja.supabase.co/functions/v1/sds-log-public-v1";
const one="SDS-AAAA-BBBB-CCCC-DDDD-EEEE",two="SDS-1111-2222-3333-4444-5555";
const payload={lifecycle_status:"received",carrier_label:null,tracking_number:null,tracking_url:null,shipping_promise_label:null,delivery_min_operational_days:null,delivery_max_operational_days:null,delivery_time_band:null,status_changed_at:"2026-12-07T18:00:00Z",delivered_at:null,observations:{items:[],page_size:25,has_more:false,next_cursor:null},incident:null};
try{
 for(const [width,height] of [[390,844],[1440,1000]]){
  const page=await browser.newPage({viewport:{width,height}});
  const requests=[];
  await page.route(endpoint,async route=>{
   const headers={"content-type":"application/json","access-control-allow-origin":origin,"access-control-allow-methods":"POST, OPTIONS","access-control-allow-headers":"content-type","cache-control":"no-store"};
   if(route.request().method()==="OPTIONS")return route.fulfill({status:204,headers});
   const b=route.request().postDataJSON();requests.push(b);
   return route.fulfill({status:200,headers,body:JSON.stringify({...payload,lifecycle_status:b.tracking_reference===two?"dispatched":"received"})});
  });
  const ready=async status=>{
   await page.waitForFunction(s=>document.querySelector(".tracking-timeline [aria-current=step]")?.dataset.lifecycleStatus===s&&document.getElementById("trackingSearchForm")?.getAttribute("aria-busy")==="false",status,{timeout:20000});
   assert.equal(new URL(page.url()).hash,"");
  };
  await page.goto(origin+"/pages/seguimiento#sds="+one,{waitUntil:"domcontentloaded",timeout:40000});await ready("received");
  assert.equal(requests.length,1);assert.equal(requests[0].tracking_reference,one);
  // This is same-document fragment navigation; the old receiver ignored it.
  await page.evaluate(ref=>location.hash="sds="+ref,two);await ready("dispatched");
  assert.equal(requests.length,2);assert.equal(requests[1].tracking_reference,two);
  await page.evaluate(ref=>location.hash="sds="+ref.replaceAll("-","%2D"),one);await ready("received");
  assert.equal(requests.length,3);
  // A normal manual query is still supported.
  await page.locator("#trackingId").fill(two);await page.locator("#trackingSubmit").click();await ready("dispatched");
  assert.equal(requests.length,4);
  assert.ok(requests.every(x=>Object.keys(x).sort().join(",")==="public_installation_key,tracking_reference"));
  assert.equal(await page.locator("#trackingRefresh").count(),0);
  console.log("PASS fresh link, existing page link, encoded fragment and manual search at "+width+"px");
  await page.close();
 }
}finally{await browser.close();}
