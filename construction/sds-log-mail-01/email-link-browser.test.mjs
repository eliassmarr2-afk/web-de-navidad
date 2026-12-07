import {chromium} from "playwright";
import assert from "node:assert/strict";
const browser=await chromium.launch({headless:true});
const origin="https://santadelsur.store";
const endpoint="https://bnatbusjdomvnsurgtja.supabase.co/functions/v1/sds-log-public-v1";
const reference="SDS-AAAA-BBBB-CCCC-DDDD-EEEE";
const payload={lifecycle_status:"received",carrier_label:null,tracking_number:null,tracking_url:null,shipping_promise_label:null,delivery_min_operational_days:null,delivery_max_operational_days:null,delivery_time_band:null,status_changed_at:"2026-12-07T18:00:00Z",delivered_at:null,observations:{items:[{body:"Novedad pública de prueba",created_at:"2026-12-07T18:00:00Z"}],page_size:25,has_more:false,next_cursor:null},incident:null};
try{
 for(const [width,height] of [[390,844],[1440,1000]]){
  const page=await browser.newPage({viewport:{width,height}});
  const requests=[];
  await page.route(endpoint,async route=>{
   const headers={"content-type":"application/json","access-control-allow-origin":origin,"access-control-allow-methods":"POST, OPTIONS","access-control-allow-headers":"content-type","cache-control":"no-store"};
   if(route.request().method()==="OPTIONS")return route.fulfill({status:204,headers});
   const body=route.request().postDataJSON();requests.push(body);
   return route.fulfill({status:200,headers,body:JSON.stringify(payload)});
  });
  await page.goto(origin+"/pages/seguimiento#sds="+reference,{waitUntil:"domcontentloaded",timeout:40000});
  await page.locator("#trackingResults").waitFor({state:"visible",timeout:20000});
  await page.waitForFunction(()=>document.getElementById("trackingSearchForm")?.getAttribute("aria-busy")==="false",{timeout:20000});
  assert.equal(new URL(page.url()).hash,"","SDS fragment must be removed before display");
  assert.equal(requests.length,1,"email link must perform exactly one automatic lookup");
  assert.deepEqual(Object.keys(requests[0]).sort(),["public_installation_key","tracking_reference"]);
  assert.equal(requests[0].tracking_reference,reference);
  assert.ok(await page.locator("#trackingResults").isVisible());
  assert.equal(await page.locator("#trackingRefresh").count(),0);
  console.log("PASS automatic email-link lookup at "+width+"px");
  await page.close();
 }
}finally{await browser.close();}
