import {chromium} from "playwright";
import assert from "node:assert/strict";
const browser=await chromium.launch({headless:true});
const endpoint="https://bnatbusjdomvnsurgtja.supabase.co/functions/v1/sds-log-public-02c-pilot";
const origin="https://santadelsur.store";
const preview=origin+"/pages/seguimiento?preview_theme_id=191621038279";
const dt="2026-12-07T14:15:00Z",next="2026-12-07T14:18:00Z",latest="2026-12-07T14:20:00Z";
const body="Tu pedido tiene una demora técnica. <img src=x onerror=alert(1)> & revisión.";
const payload={lifecycle_status:"dispatched",carrier_label:null,tracking_number:null,tracking_url:null,shipping_promise_label:null,delivery_min_operational_days:null,delivery_max_operational_days:null,delivery_time_band:"16:00 - 20:00",status_changed_at:dt,delivered_at:null,observations:{items:[{body,created_at:dt}],page_size:25,has_more:false,next_cursor:null},incident:{state:"active",opened_at:dt,resolved_at:null}};
const wait=(page,predicate)=>page.waitForFunction(predicate,undefined,{timeout:12000});
try{
 for(const [width,height] of [[390,844],[1440,1000]]){
  const ctx=await browser.newContext({viewport:{width,height},serviceWorkers:"block"});const page=await ctx.newPage();
  const allowed=new Set([origin,"https://b06xsm-bh.myshopify.com","https://cdn.shopify.com"]);
  await page.route("**/*",route=>{const url=new URL(route.request().url());return url.href===endpoint||allowed.has(url.origin)||url.hostname.endsWith(".shopifycdn.com")?route.continue():route.abort()});
  let projection=structuredClone(payload),posts=0;
  await page.route(endpoint,async route=>{
   const req=route.request();
   const headers={"content-type":"application/json","access-control-allow-origin":origin,"access-control-allow-methods":"POST, OPTIONS","access-control-allow-headers":"content-type","cache-control":"no-store"};
   if(req.method()==="OPTIONS")return route.fulfill({status:204,headers});
   assert.equal(req.method(),"POST");const request=req.postDataJSON();assert.equal(request.tracking_reference,"SDS-AAAA-BBBB-CCCC-DDDD-EEEE");assert.equal(request.pilot_ticket,"a".repeat(43));posts++;return route.fulfill({status:200,headers,body:JSON.stringify(projection)});
  });
  page.on("dialog",async d=>{if(d.type()==="prompt")await d.accept("a".repeat(43));else{throw Error("unexpected JS dialog: "+d.type());}});
  await page.goto(preview,{waitUntil:"domcontentloaded",timeout:40000});await wait(page,()=>!!window.SDSLogistics02C);
  assert.equal(String(await page.evaluate(()=>window.Shopify?.theme?.id)),"191621038279");
  assert.equal((await page.evaluate(()=>String(window.Shopify?.theme?.role).toLowerCase())),"unpublished");
  assert.equal(await page.locator("#trackingId").isEnabled(),false);
  await page.goto(preview+"&sds_log_pilot=1#sds_pilot="+"a".repeat(43),{waitUntil:"domcontentloaded",timeout:40000});
  await wait(page,()=>!!window.SDSLogistics02C&&document.getElementById("trackingId")?.disabled===false);
  assert.ok(!page.url().includes("sds_pilot="));
  const colors=await page.evaluate(()=>{const root=document.querySelector(".tracking-body"),head=root.querySelector(".tracking-header");return {background:getComputedStyle(root).backgroundColor,header:getComputedStyle(head).backgroundColor,shadow:getComputedStyle(head).boxShadow,nativeHeader:document.querySelector("#header-group")?getComputedStyle(document.querySelector("#header-group")).display:"absent",nativeFooter:document.querySelector(".page-wrapper > footer")?getComputedStyle(document.querySelector(".page-wrapper > footer")).display:"absent"};});
  assert.equal(colors.background,"rgb(237, 237, 237)");assert.equal(colors.header,"rgb(23, 107, 67)");assert.notEqual(colors.shadow,"none");assert.ok(["absent","none"].includes(colors.nativeHeader));assert.ok(["absent","none"].includes(colors.nativeFooter));
  await page.locator("#trackingId").fill("SDS-AAAA-BBBB-CCCC-DDDD-EEEE");await page.locator("#trackingSubmit").click();
  await page.locator("#trackingNewsSheet[open]").waitFor();assert.equal(await page.locator(".tracking-news-text").textContent(),body);assert.equal(await page.locator("#trackingNewsSheet img").count(),0);
  assert.equal(await page.locator(".tracking-news-label").textContent(),"Incidencia logística activa");assert.equal(await page.locator(".tracking-timeline [aria-current=step]").getAttribute("data-lifecycle-status"),"dispatched");
  assert.equal(await page.locator(".tracking-result-card").first().evaluate(e=>getComputedStyle(e).borderRadius),"16px");
  await page.getByRole("button",{name:"Entendido",exact:true}).click();await page.locator("#trackingNewsSheet[open]").waitFor({state:"hidden"});
  assert.equal(await page.locator(".tracking-news-alert").isVisible(),true);
  await page.getByRole("button",{name:"Ver novedad"}).click();await page.locator("#trackingNewsSheet[open]").waitFor();await page.keyboard.press("Escape");await page.locator("#trackingNewsSheet[open]").waitFor({state:"hidden"});
  let oldPosts=posts;await page.locator("#trackingRefresh").click();await wait(page,()=>document.getElementById("trackingRefresh").disabled===false);assert.equal(posts,oldPosts+1);assert.equal(await page.locator("#trackingNewsSheet[open]").count(),0);
  projection.incident={...projection.incident,state:"resolved",resolved_at:next};
  await page.locator("#trackingRefresh").click();await page.getByText("Incidencia resuelta",{exact:true}).waitFor();await wait(page,()=>document.getElementById("trackingRefresh").disabled===false);assert.equal(await page.locator("#trackingNewsSheet[open]").count(),0);assert.ok(!(await page.locator(".tracking-news-alert").textContent()).includes("incidencia activa"));assert.equal(await page.locator(".tracking-timeline [aria-current=step]").getAttribute("data-lifecycle-status"),"dispatched");
  projection.observations.items.unshift({body:"Nueva actualización de distribución.",created_at:latest});
  await page.locator("#trackingRefresh").click();await page.locator("#trackingNewsSheet[open]").waitFor();assert.equal(await page.locator(".tracking-news-text").textContent(),"Nueva actualización de distribución.");await page.getByRole("button",{name:"Entendido",exact:true}).click();
  await wait(page,()=>document.getElementById("trackingRefresh").disabled===false);
  assert.equal(await page.locator(".tracking-news-history-text").first().locator("span").textContent(),"Nueva actualización de distribución.");
  if(width===390){
   projection.observations.items=[];projection.incident={state:"active",opened_at:latest,resolved_at:null};
   await page.locator("#trackingNewsSheet[open]").waitFor({timeout:45000});
   assert.ok((await page.locator(".tracking-news-text").textContent()).includes("Hay una incidencia"));
   assert.equal(await page.locator(".tracking-news-label").textContent(),"Incidencia logística activa");
   console.log("PASS automatic 30s refresh and generic incident without public text");
  }
  await ctx.close();console.log("PASS actual saved preview "+width+"px: palette, native header/footer absent/hidden, modal, safe plain text, dismiss/reopen, stable state, resolution, new news and history");
 }
}finally{await browser.close();}
