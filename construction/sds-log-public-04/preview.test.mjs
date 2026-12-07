import {chromium} from "playwright";
import assert from "node:assert/strict";
const browser=await chromium.launch({headless:true});
const origin="https://santadelsur.store",ref="SDS-AAAA-BBBB-CCCC-DDDD-EEEE";
const preview=origin+"/pages/seguimiento?preview_theme_id=191621038279";
try{
 for(const [width,height] of [[390,844],[1440,1000]]){
  const ctx=await browser.newContext({viewport:{width,height},serviceWorkers:"block"});
  const page=await ctx.newPage();let backendCalls=0;
  await page.route("**/functions/v1/**",route=>{backendCalls++;return route.abort()});
  await page.goto(preview,{waitUntil:"domcontentloaded",timeout:40000});
  await page.waitForFunction(()=>!!window.SDSLogisticsPublicV2);
  assert.equal(String(await page.evaluate(()=>window.Shopify?.theme?.id)),"191621038279");
  assert.equal(await page.locator("#trackingId").isEnabled(),false);
  await page.goto(preview+"&sds_log_04=1",{waitUntil:"domcontentloaded",timeout:40000});
  await page.waitForFunction(()=>!!window.SDSLogisticsPublicV2&&document.getElementById("trackingId")?.disabled===false);
  assert.ok(await page.locator("#trackingCommercialCatalog").count());
  const catalog=await page.locator("#trackingCommercialCatalog").evaluate(e=>JSON.parse(e.textContent));assert.ok(catalog.length>=2);
  await page.locator("#trackingId").fill(ref);await page.locator("#trackingSubmit").click();
  await page.getByRole("heading",{name:"Productos de tu pedido",exact:true}).waitFor();
  assert.deepEqual(await page.locator("#trackingResults .tracking-result-card h2").allTextContents(),["Estado de tu pedido","Información del envío","Productos de tu pedido","Datos de entrega","Actualizaciones del envío","Ayuda"]);
  assert.equal(await page.locator(".tracking-commercial-product").count(),2);
  assert.equal(await page.locator(".tracking-commercial-quantity").allTextContents().then(x=>x.join(",")),"×1,×2");
  assert.ok((await page.locator(".tracking-commercial-total").textContent()).includes("3 unidades"));
  assert.ok((await page.locator('[data-projection="delivery"]').textContent()).includes("María G."));
  assert.ok((await page.locator('[data-projection="delivery"]').textContent()).includes("Av. Corrientes ••••"));
  assert.equal(await page.locator(".tracking-commercial-image img").count(),2);
  for(const img of await page.locator(".tracking-commercial-image img").all()){
   await img.scrollIntoViewIfNeeded();await img.evaluate(i=>i.decode());assert.ok(await img.evaluate(i=>i.naturalWidth>0));
  }
  assert.equal(await page.locator(".tracking-timeline [aria-current=step]").getAttribute("data-lifecycle-status"),"dispatched");
  assert.equal(await page.locator('[data-projection="products"]').evaluate(e=>getComputedStyle(e).borderRadius),"16px");
  assert.equal(new URL(page.url()).hash,"");
  assert.equal(backendCalls,0);
  // Manual ID entry must use the same adapter and render the same two cards.
  await page.locator("#trackingId").fill(ref);
  await page.locator("#trackingSubmit").click();
  await page.getByRole("heading",{name:"Productos de tu pedido",exact:true}).waitFor();
  assert.equal(await page.locator(".tracking-commercial-product").count(),2);
  assert.equal(await page.locator(".tracking-commercial-quantity").allTextContents().then(x=>x.join(",")),"×1,×2");
  assert.equal(backendCalls,0);
  await page.locator("#trackingId").fill("SDS-1111-2222-3333-4444-5555");await page.locator("#trackingSubmit").click();
  await page.waitForFunction(()=>document.getElementById("trackingResults").hidden===true&&document.getElementById("trackingSearchForm").getAttribute("aria-busy")==="false");
  assert.equal(await page.locator(".tracking-commercial-product").count(),0);
  assert.equal(backendCalls,0);
  console.log("PASS unpublished "+width+"px: two cards, two real catalog images, masked demo, totals, isolation, wrong ID");
  await ctx.close();
 }
}finally{await browser.close();}
