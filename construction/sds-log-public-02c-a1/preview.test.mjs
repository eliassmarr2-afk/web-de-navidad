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
  assert.equal(await page.locator("#trackingRefresh").count(),0);
  await page.clock.install();
  const search=async()=>{await page.locator("#trackingId").fill("SDS-AAAA-BBBB-CCCC-DDDD-EEEE");await page.locator("#trackingSubmit").click();await page.locator(".tracking-result-card").first().waitFor();};
  const advance=async()=>{let before=posts;await page.clock.fastForward(31000);await wait(page,()=>document.getElementById("trackingSearchForm")?.getAttribute("aria-busy")==="false");assert.equal(posts,before+1);};
  const current=page.locator(".tracking-timeline [aria-current=step]");
  await search();await page.locator("#trackingNewsSheet[open]").waitFor();
  assert.equal(await page.locator(".tracking-news-text").textContent(),body);assert.equal(await page.locator("#trackingNewsSheet img").count(),0);
  assert.equal(await current.getAttribute("data-lifecycle-status"),"dispatched");
  assert.equal(await page.locator(".tracking-public-message").count(),1);
  const styles=await page.evaluate(()=>{const alert=document.querySelector(".tracking-news-alert"),trigger=document.querySelector(".tracking-news-open"),pulse=document.querySelector(".tracking-timeline .is-current .tracking-timeline__node"),other=document.querySelector(".tracking-timeline .is-complete .tracking-timeline__node");return {alertBorder:getComputedStyle(alert).borderTopWidth,alertBg:getComputedStyle(alert).backgroundColor,buttonBorder:getComputedStyle(trigger).borderTopColor,pulse:getComputedStyle(pulse).animationName,other:getComputedStyle(other).animationName};});
  assert.equal(styles.alertBorder,"0px");assert.equal(styles.alertBg,"rgb(255, 243, 221)");assert.equal(styles.buttonBorder,"rgb(222, 222, 222)");assert.equal(styles.pulse,"sds-tracking-outline-pulse");assert.equal(styles.other,"none");
  await page.getByRole("button",{name:"Entendido",exact:true}).click();await page.locator("#trackingNewsSheet[open]").waitFor({state:"hidden"});
  assert.equal(await page.locator(".tracking-news-alert").isVisible(),true);
  await advance();assert.equal(await page.locator("#trackingNewsSheet[open]").count(),0);
  await page.getByRole("button",{name:"Ver novedad"}).click();await page.locator("#trackingNewsSheet[open]").waitFor();
  projection.incident={...projection.incident,state:"resolved",resolved_at:next};
  await advance();
  await page.getByText("Incidencia resuelta",{exact:true}).waitFor();
  assert.equal(await page.locator(".tracking-news-alert").count(),0);assert.equal(await page.locator(".tracking-public-message").count(),0);assert.equal(await page.locator("#trackingNewsSheet[open]").count(),0);assert.equal(await page.locator("#trackingNewsSheet").textContent(),"");
  assert.equal(await current.getAttribute("data-lifecycle-status"),"dispatched");
  assert.equal(await page.locator(".tracking-news-history-text").filter({hasText:body}).count(),1);
  // A separate consultation of a previously resolved incident must not reopen old news.
  await search();assert.equal(await page.locator(".tracking-news-alert").count(),0);assert.equal(await page.locator("#trackingNewsSheet[open]").count(),0);assert.equal(await page.locator(".tracking-public-message").count(),0);
  // An independent newer public update remains eligible.
  projection.observations.items.unshift({body:"Nueva actualización de distribución.",created_at:latest});
  await advance();await page.locator("#trackingNewsSheet[open]").waitFor();assert.equal(await page.locator(".tracking-news-text").textContent(),"Nueva actualización de distribución.");assert.equal(await page.locator(".tracking-public-message p").textContent(),"Nueva actualización de distribución.");
  await page.getByRole("button",{name:"Entendido",exact:true}).click();
  assert.equal(await page.locator(".tracking-news-history-text").first().locator("span").textContent(),"Nueva actualización de distribución.");
  // A fresh active incident without public note has generic safe text.
  projection.observations.items=[];projection.incident={state:"active",opened_at:latest,resolved_at:null};
  await advance();await page.locator("#trackingNewsSheet[open]").waitFor();assert.ok((await page.locator(".tracking-news-text").textContent()).includes("Hay una incidencia"));
  await page.getByRole("button",{name:"Entendido",exact:true}).click();
  await page.emulateMedia({reducedMotion:"reduce"});assert.equal(await current.locator(".tracking-timeline__node").evaluate(e=>getComputedStyle(e).animationName),"none");
  await ctx.close();console.log("PASS actual saved preview "+width+"px: no manual refresh, borderless notice, active ring, simulated 30s polling, closure while open, fresh lookup of resolved incidence, retained history and newer independent public note");
 }
}finally{await browser.close();}
