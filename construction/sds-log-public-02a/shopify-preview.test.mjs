import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser=await chromium.launch({headless:true});
try {
 const ctx=await browser.newContext({viewport:{width:390,height:844},serviceWorkers:"block"});
 const page=await ctx.newPage();
 const allowed=new Set(["https://b06xsm-bh.myshopify.com","https://santadelsur.store","https://cdn.shopify.com","https://srdbmitnmaifcgpryvzm.supabase.co"]);
 await page.route("**/*",route=>{const u=new URL(route.request().url());return allowed.has(u.origin)||u.hostname.endsWith(".shopifycdn.com")?route.continue():route.abort()});
 const url="https://b06xsm-bh.myshopify.com/pages/seguimiento?sds_log_lab=1&preview_theme_id=191621038279";
 const navigation=await page.goto(url,{waitUntil:"domcontentloaded",timeout:40000});
 await page.waitForTimeout(1500);
 const gate=await page.evaluate(()=>({origin:location.origin,themeId:String(window.Shopify?.theme?.id),role:String(window.Shopify?.theme?.role).toLowerCase(),marker:document.querySelector(".tracking-body")?.dataset.trackingEnabled,adapter:!!window.SDSLogistics02A,lab:new URLSearchParams(location.search).get("sds_log_lab")}));
 console.log("PREVIEW GATE",JSON.stringify(gate),"HTTP",navigation?.status());
 assert.equal(gate.themeId,"191621038279","Unpublished theme not proved; no form submission");
 assert.equal(gate.role,"unpublished");assert.equal(gate.marker,"true");assert.equal(gate.lab,"1");
 const field=page.locator("#trackingId"),btn=page.locator("#trackingSubmit");
 await field.waitFor({state:"visible",timeout:10000});
 assert.equal(await field.getAttribute("placeholder"),"ID logístico SDS");assert.equal(await field.isEnabled(),true);
 const wait=page.waitForResponse(r=>r.url().includes("/functions/v1/sds-log-public-02a-lab")&&r.request().method()==="POST",{timeout:25000});
 await field.fill("SDS-AAAA-BBBB-CCCC-DDDD-EEEE");await btn.click();
 const response=await wait;assert.equal(response.status(),200);
 await page.locator("#trackingResults").waitFor({state:"visible",timeout:10000});
 const content=await page.locator("#trackingResults").innerText();
 for(const value of ["Estado de tu pedido","Información del envío","Actualizaciones del envío","Andreani","2 a 5 días operativos","09:00 a 18:00"])assert.ok(content.includes(value),value);
 assert.equal(await page.locator(".tracking-timeline__item.is-current").getAttribute("data-lifecycle-status"),"received");
 assert.ok(!content.includes("private@example.invalid"));assert.ok(!content.includes("private number"));
 console.log("PASS actual unpublished Shopify browser -> LAB HTTP -> renderer");
} finally {await browser.close();}
