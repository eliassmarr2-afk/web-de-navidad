import {chromium} from "playwright";
const url="https://santadelsur.store/products/luces-navidenas-de-jardin-hogar";
const browser=await chromium.launch({headless:true});
let failures=0;
try {
 for(const viewport of [{width:390,height:844},{width:1440,height:1000}]){
  const ctx=await browser.newContext({viewport});
  const page=await ctx.newPage();
  const errors=new Set();
  page.on("pageerror",e=>errors.add(e.name));
  for(const phase of ["fresh","revisit"]){
   if(phase==="fresh") await page.goto(url,{waitUntil:"domcontentloaded",timeout:45000});
   else await page.reload({waitUntil:"domcontentloaded",timeout:45000});
   await page.locator(".sds-commercial-rail").waitFor({state:"attached",timeout:15000});
   await page.waitForTimeout(1200);
   const result=await page.evaluate(()=>{
    function visible(e){if(!e)return false;let a=e;while(a){const s=getComputedStyle(a);if(s.display==="none"||s.visibility==="hidden"||s.visibility==="collapse"||Number(s.opacity)===0||s.contentVisibility==="hidden")return false;a=a.parentElement;}const r=e.getBoundingClientRect();return r.width>0&&r.height>0;}
    const stars=[...document.querySelectorAll(".sds-commercial-rail__stars svg")];
    const vids=[...document.querySelectorAll("#sds-videos [data-sds-story-card]")];
    const faq=[...document.querySelectorAll("#sds-questions details")];
    return {theme:String(window.Shopify?.theme?.id),badge:document.querySelector(".sds-commercial-rail__badge")?.textContent.trim(),badgeVisible:visible(document.querySelector(".sds-commercial-rail__badge")),stars:stars.map(e=>{const s=getComputedStyle(e.querySelector("path")??e),r=e.getBoundingClientRect();return {visible:visible(e),width:r.width,height:r.height,stroke:s.stroke,fill:s.fill,strokeWidth:s.strokeWidth}}),videosVisible:visible(document.getElementById("sds-videos")),videoCards:vids.filter(visible).length,posters:vids.filter(x=>!!x.dataset.poster).length,questionsVisible:visible(document.getElementById("sds-questions")),questions:faq.filter(visible).length,tabs:[...document.querySelectorAll("[data-sds-commercial-tab]")].filter(visible).map(x=>x.dataset.sdsCommercialTab),rsiStylePresent:!!document.getElementById("rsi-visibility-styles")};
   });
   console.log(JSON.stringify({viewport:viewport.width,phase,...result}));
   if(result.theme!=="191953535175"||!result.badgeVisible||result.stars.length!==5||!result.stars.every(x=>x.visible&&(x.stroke!=="none"||x.fill!=="none"))||!result.videosVisible||result.videoCards!==3||!result.questionsVisible||result.questions<5) failures++;
  }
  const faq=page.locator("#sds-questions details").nth(1);
  await faq.locator("summary").click({timeout:8000});
  console.log(JSON.stringify({viewport:viewport.width,faqOpened:await faq.evaluate(e=>e.open),pageErrorTypes:[...errors]}));
  if(!(await faq.evaluate(e=>e.open)))failures++;
  await ctx.close();
 }
}finally{await browser.close();}
if(failures)throw Error("Visibility or interaction checks failed: "+failures);
