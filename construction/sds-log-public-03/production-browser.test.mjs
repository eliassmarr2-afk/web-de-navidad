import {chromium} from "playwright";import assert from "node:assert/strict";
const browser=await chromium.launch({headless:true});
const origin="https://santadelsur.store",endpoint="https://bnatbusjdomvnsurgtja.supabase.co/functions/v1/sds-log-public-v1",ref="SDS-AAAA-BBBB-CCCC-DDDD-EEEE",ref2="SDS-1111-2222-3333-4444-5555",dt="2026-12-07T14:15:00Z",next="2026-12-07T14:18:00Z";
const payload={lifecycle_status:"dispatched",carrier_label:null,tracking_number:null,tracking_url:null,shipping_promise_label:null,delivery_min_operational_days:null,delivery_max_operational_days:null,delivery_time_band:"16:00 - 20:00",status_changed_at:dt,delivered_at:null,observations:{items:[{body:"Novedad pública de prueba <img src=x onerror=alert(1)>",created_at:dt}],page_size:25,has_more:false,next_cursor:null},incident:{state:"active",opened_at:dt,resolved_at:null}};
try{
 const real=await browser.newPage();await real.goto(origin+"/pages/seguimiento",{waitUntil:"domcontentloaded",timeout:40000});await real.waitForFunction(()=>!!window.SDSLogisticsPublicV1&&document.getElementById("trackingId")?.disabled===false);
 assert.equal(new URL(real.url()).search,"");assert.equal(await real.locator("#trackingRefresh").count(),0);assert.equal(await real.locator("#header-group").count(),0);
 await real.locator("#trackingId").fill(ref);await real.locator("#trackingSubmit").click();await real.getByText("No encontramos un seguimiento válido",{exact:false}).waitFor({timeout:20000});
 assert.equal(await real.locator("#trackingResults").isVisible(),false);console.log("PASS public URL and real HTTP unknown SDS (no preview, no ticket)");await real.close();
 for(const [width,height] of [[390,844],[1440,1000]]){
 const page=await browser.newPage({viewport:{width,height}});let projection=structuredClone(payload),seen=[];
 await page.route(endpoint,async route=>{const headers={"content-type":"application/json","access-control-allow-origin":origin,"access-control-allow-methods":"POST, OPTIONS","access-control-allow-headers":"content-type"};if(route.request().method()==="OPTIONS")return route.fulfill({status:204,headers});seen.push(route.request().postDataJSON());return route.fulfill({status:200,headers,body:JSON.stringify(projection)});});
 await page.goto(origin+"/pages/seguimiento",{waitUntil:"domcontentloaded",timeout:40000});await page.waitForFunction(()=>!!window.SDSLogisticsPublicV1&&document.getElementById("trackingId")?.disabled===false);
 assert.equal(new URL(page.url()).search,"");assert.equal(await page.locator("#header-group").count(),0);assert.equal(await page.locator(".page-wrapper > footer").count(),0);assert.equal(await page.locator("#trackingRefresh").count(),0);
 await page.locator("#trackingId").fill(ref);await page.locator("#trackingSubmit").click();await page.locator("#trackingNewsSheet[open]").waitFor();assert.equal(await page.locator("#trackingNewsSheet img").count(),0);assert.equal(await page.locator(".tracking-news-text").textContent(),payload.observations.items[0].body);assert.equal(await page.locator(".tracking-news-alert").evaluate(e=>getComputedStyle(e).borderTopWidth),"0px");assert.equal(await page.locator(".tracking-timeline .is-current .tracking-timeline__node").evaluate(e=>getComputedStyle(e).animationName),"sds-tracking-outline-pulse");
 await page.getByRole("button",{name:"Entendido",exact:true}).click();await page.waitForFunction(()=>document.getElementById("trackingSearchForm")?.getAttribute("aria-busy")==="false");
 projection.incident={...projection.incident,state:"resolved",resolved_at:next};
 await page.locator("#trackingId").fill(ref);await page.locator("#trackingSubmit").click();await page.getByText("Incidencia resuelta",{exact:true}).waitFor();
 assert.equal(await page.locator(".tracking-news-alert").count(),0);assert.equal(await page.locator(".tracking-public-message").count(),0);assert.equal(await page.locator("#trackingNewsSheet[open]").count(),0);assert.equal(await page.locator(".tracking-timeline [aria-current=step]").getAttribute("data-lifecycle-status"),"dispatched");
 await page.waitForFunction(()=>document.getElementById("trackingSearchForm")?.getAttribute("aria-busy")==="false");
 projection={...projection,lifecycle_status:"received",incident:null,observations:{items:[],page_size:25,has_more:false,next_cursor:null}};
 await page.locator("#trackingId").fill(ref2);await page.locator("#trackingSubmit").click();await page.waitForFunction(()=>document.querySelector(".tracking-timeline [aria-current=step]")?.dataset.lifecycleStatus==="received");
 assert.ok(seen.some(x=>x.tracking_reference===ref2));assert.ok(seen.every(x=>Object.keys(x).length===2&&!Object.hasOwn(x,"pilot_ticket")));assert.equal(await page.locator(".tracking-news-alert").count(),0);
 console.log("PASS public production DOM "+width+"px: incident opening/resolution, approved CSS, two different synthetic references, no pilot ticket");await page.close();
 }
}finally{await browser.close();}
