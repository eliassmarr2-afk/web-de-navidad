/* SDS-LOG-P05A | isolated tracking assembly; no commercial gate. */
(()=>{
"use strict";
/* SDS-LOG-PUBLIC-03: canonical public SDS, released A1 renderer. */
const {createAdapter:createPublicTrackingAdapter,normalizeReference}=globalThis.SDSLogisticsPublicV2||{createAdapter:()=>Object.freeze({enabled:false,lookup:async()=>({status:"UNAVAILABLE"})}),normalizeReference:()=>null};
(()=>{
const by=id=>document.getElementById(id);
const root=document.querySelector(".tracking-body");
const adapter=createPublicTrackingAdapter({
 enabled:root?.dataset.trackingEnabled==="true",
 origin:window.location.origin,
 endpoint:"https://bnatbusjdomvnsurgtja.supabase.co/functions/v1/sds-log-public-v1",
 publicInstallationKey:root?.dataset.trackingInstallation||""
});
// MAIL-01-A1: accept the existing canonical SDS fragment on startup and
// later same-document navigation. Never store or put the reference in a query.
function consumeMailReference(){
 const fragment=window.location.hash;
 if(!fragment.startsWith("#sds="))return null;
 const raw=fragment.slice(5);
 let decoded="";
 try{decoded=decodeURIComponent(raw);}catch{}
 try{history.replaceState(history.state,"",window.location.pathname+window.location.search);}
 catch{return null;}
 return /^SDS-[0-9A-F]{4}(-[0-9A-F]{4}){4}$/.test(decoded)?normalizeReference(decoded):null;
}
const STATES=["received","dispatched","in_transit","delivered"];
const TEXT={
  received:["Recibido","Tu pedido ingresó a nuestro circuito logístico."],
  dispatched:["Despachado","El paquete fue despachado para su distribución."],
  in_transit:["En camino","El envío se encuentra en camino."],
  delivered:["Entregado","El pedido figura como entregado."]
};
const els={
  form:by("trackingSearchForm"),input:by("trackingId"),
  submit:by("trackingSubmit"),status:by("trackingStatus"),
  empty:document.querySelector(".tracking-empty"),
  help:document.querySelector(".tracking-help-row"),results:by("trackingResults"),
  drawer:by("trackingDrawer"),backdrop:by("trackingDrawerBackdrop"),
  menu:by("trackingMenuButton"),close:by("trackingDrawerClose"),
  unknown:by("trackingUnknownId")
};
const illustration=els.empty?.querySelector("img");
const INITIAL=document.querySelector(".tracking-body")?.dataset.emptyImage||"";
const NOT_FOUND=document.querySelector(".tracking-body")?.dataset.missingImage||"";
let loading=false;
let generation=0;
let pendingController=null;
function node(tag,className,value){
  const e=document.createElement(tag);
  if(className)e.className=className;
  if(value!==undefined&&value!==null)e.textContent=String(value);
  return e;
}
function put(root,...children){for(const child of children)if(child)root.append(child);return root;}
function stamp(raw){
  if(typeof raw!=="string"||!Number.isFinite(Date.parse(raw)))return "Fecha no disponible";
  return new Intl.DateTimeFormat("es-AR",{timeZone:"America/Argentina/Buenos_Aires",day:"2-digit",month:"short",hour:"2-digit",minute:"2-digit",hour12:false}).format(new Date(raw)).replace(",","");
}
function line(label,value){
  if(value===undefined||value===null||value==="")return null;
  return put(node("div","tracking-data-item"),node("dt","",label),node("dd","",value));
}
function card(title,updatedAt,area){
  const article=node("article","tracking-result-card");
  article.dataset.projection=area;
  const header=put(node("header","tracking-result-card__header"),node("h2","tracking-result-card__title",title),node("span","tracking-result-card__updated",stamp(updatedAt)));
  const body=node("div","tracking-result-card__body");
  put(article,header,body);return {article,body};
}

let activeReference=null, refreshTimer=null, lastData="", lastAttention="", lastActiveIncident="", dialog=null, lastDialogTrigger=null;
function stopTimer(){clearTimeout(refreshTimer);refreshTimer=null;}
function scheduleRefresh(){stopTimer();if(activeReference&&!loading&&!document.hidden)refreshTimer=setTimeout(()=>performLookup(activeReference,false),30000);}
function button(label,cls,fn){const b=node("button",cls,label);b.type="button";b.addEventListener("click",fn);return b;}
function warningIcon(){const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");svg.setAttribute("viewBox","0 0 24 24");svg.setAttribute("aria-hidden","true");svg.setAttribute("fill","none");svg.setAttribute("stroke","currentColor");svg.setAttribute("stroke-width","1.7");svg.setAttribute("stroke-linecap","round");svg.setAttribute("stroke-linejoin","round");const path=document.createElementNS(svg.namespaceURI,"path");path.setAttribute("d","M10.3 4.4 2.8 18a1.7 1.7 0 0 0 1.5 2.5h15.4a1.7 1.7 0 0 0 1.5-2.5L13.5 4.4a1.8 1.8 0 0 0-3.2 0ZM12 9v4m0 3.5h.01");svg.append(path);return svg;}
function closeNews(){if(dialog?.open)dialog.close();if(dialog)dialog.replaceChildren();}
// No explicit incident-to-note foreign key exists in 02C. A resolution closes
// the active presentation of public notes at or before its timestamp; history is untouched.
function currentPublicNotes(g){
 const notes=Array.isArray(g.observations)?g.observations:[];
 const cutoff=g.incident?.state==="resolved"?Date.parse(g.incident.resolvedAt):null;
 return cutoff===null?notes:notes.filter(n=>Date.parse(n.createdAt)>cutoff);
}
function createNewsDialog(){
 if(dialog)return dialog;
 const d=node("dialog","tracking-news-sheet");d.id="trackingNewsSheet";d.setAttribute("aria-labelledby","trackingNewsTitle");
 d.addEventListener("click",e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();}});
 d.addEventListener("close",()=>{if(lastDialogTrigger?.isConnected)lastDialogTrigger.focus({preventScroll:true});else if(els.results&&!els.results.hidden)(els.results.querySelector(".tracking-news-open")||els.input)?.focus({preventScroll:true});lastDialogTrigger=null;});
 root.append(d);dialog=d;return d;
}
function drawNewsDialog(g,trigger,open){
 const active=g.incident?.state==="active",latest=currentPublicNotes(g)[0];
 if(!active&&!latest){closeNews();return;}
 const d=createNewsDialog();
 const panel=node("div","tracking-news-sheet__panel");
 const head=put(node("div","tracking-news-sheet__head"),put(node("span","tracking-news-icon"),warningIcon()),button("×","tracking-news-close",()=>d.close()));
 head.lastChild.setAttribute("aria-label","Cerrar novedad");
 const title=node("h2","tracking-news-sheet__title","Una novedad sobre tu pedido");title.id="trackingNewsTitle";
 put(panel,node("div","tracking-news-handle"),head,title);
 if(active)panel.append(node("p","tracking-news-label","Incidencia logística activa"));
 if(latest)panel.append(put(node("div","tracking-news-content"),node("time","",stamp(latest.createdAt)),node("p","tracking-news-text",latest.body)));
 if(active&&!latest)panel.append(put(node("div","tracking-news-content"),node("time","",stamp(g.incident.openedAt)),node("p","tracking-news-text","Hay una incidencia en tu envío. Estamos trabajando para continuar con el proceso logístico.")));
 panel.append(put(node("div","tracking-news-info"),node("span","tracking-news-info__icon","ⓘ"),node("p","","Podés consultar las próximas novedades desde el seguimiento de tu pedido.")));
 const understood=button("Entendido","tracking-news-understood",()=>d.close());understood.autofocus=true;panel.append(understood);
 const support=node("a","tracking-news-support","Contactar con soporte");support.href="/pages/soporte";panel.append(support);
 const wasOpen=d.open;d.replaceChildren(panel);
 if(open&&!wasOpen&&typeof d.showModal==="function"){lastDialogTrigger=trigger||document.activeElement;d.showModal();}
 else if(wasOpen)understood.focus({preventScroll:true});
}
function buildNotice(g){
 const active=g.incident?.state==="active",latest=currentPublicNotes(g)[0];
 if(!active&&!latest)return null;
 const a=node("aside","tracking-news-alert");
 a.setAttribute("aria-label","Novedad importante sobre tu pedido");
 put(a,put(node("div","tracking-news-alert__head"),warningIcon(),node("h2","","Novedad importante")),node("p","",active?"Hay una incidencia activa en el envío de tu pedido.":"Hay una actualización importante sobre tu envío."));
 const trigger=button("Ver novedad  ›","tracking-news-open",()=>drawNewsDialog(g,trigger,true));a.append(trigger);return a;
}
function historyRows(g){
 const result=g.observations.map(n=>({title:"Novedad logística",body:n.body,at:n.createdAt,type:"news"}));
 if(g.incident){
  result.push({title:"Incidencia registrada",body:"Se registró una incidencia en el proceso logístico de tu pedido.",at:g.incident.openedAt,type:"incident"});
  if(g.incident.state==="resolved")result.push({title:"Incidencia resuelta",body:"La incidencia logística fue resuelta.",at:g.incident.resolvedAt,type:"resolved"});
 }
 return result.sort((a,b)=>Date.parse(b.at)-Date.parse(a.at));
}

function showState(state){
  closeNews();
  els.results?.replaceChildren();
  if(els.results)els.results.hidden=true;
  if(els.empty){els.empty.hidden=false;els.empty.dataset.trackingState=state.toLowerCase();}
  if(els.help)els.help.hidden=false;
  if(illustration){
    const missing=state==="NOT_FOUND";
    illustration.src=missing?(NOT_FOUND||INITIAL):INITIAL;
    illustration.alt=missing?"Ilustración de seguimiento no encontrado":"Ilustración de una persona buscando información de seguimiento con binoculares";
  }
  const message={
    EMPTY:"Introducí el ID logístico SDS de tu pedido.",
    LOADING:"Consultando...",
    NOT_FOUND:"No encontramos un seguimiento válido con ese ID logístico.",
    UNAVAILABLE:"El seguimiento no está disponible en este momento. Intentá nuevamente.",
    RATE_LIMITED:"Se alcanzó el límite de consultas. Intentá más tarde.",
    ERROR:"No pudimos consultar el seguimiento en este momento. Intentá nuevamente."
  }[state]||"";
  if(els.status)els.status.textContent=message;
}
function showFound(result){
function commercialCatalog(){
 try{const raw=JSON.parse(by("trackingCommercialCatalog")?.textContent||"[]");return Array.isArray(raw)?raw:[];}catch{return [];}
}
function catalogImage(p){
 const product=commercialCatalog().find(n=>n.id===p.product_id);
 if(!product)return null;
 const variant=Array.isArray(product.variants)?product.variants.find(v=>v.id===p.variant_id):null;
 for(const raw of [variant?.image,product.image]){
  if(typeof raw!=="string"||!raw)continue;
  try{const u=new URL(raw,window.location.origin);if(u.protocol==="https:"&&!u.username&&!u.password&&!u.hash&&((u.hostname==="cdn.shopify.com"&&u.pathname.startsWith("/s/files/"))||(u.origin===window.location.origin&&u.pathname.startsWith("/cdn/shop/"))))return u.href;}catch{}
 }
 return null;
}
function commercialIcon(kind){
 const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");
 svg.setAttribute("viewBox","0 0 24 24");svg.setAttribute("aria-hidden","true");svg.setAttribute("fill","none");svg.setAttribute("stroke","currentColor");svg.setAttribute("stroke-width","1.7");svg.setAttribute("stroke-linecap","round");svg.setAttribute("stroke-linejoin","round");
 const p=document.createElementNS(svg.namespaceURI,"path");p.setAttribute("d",kind==="user"?"M20 21v-2a7 7 0 0 0-14 0v2M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z":kind==="house"?"M3 10 12 3l9 7v10H3zM9 20v-7h6v7":"M6 11h12v10H6zM8 11V7a4 4 0 0 1 8 0v4");svg.append(p);return svg;
}
function commercialCards(c){
 const products=card("Productos de tu pedido",null,"products");
 const delivery=card("Datos de entrega",null,"delivery");
 const p=c?.products||[],d=c?.delivery||{};
 const units=p.reduce((sum,n)=>sum+n.quantity,0);
 products.body.classList.add("tracking-result-card__body--flush");
 const head=node("div","tracking-commercial-summary");
 const productHeader=products.article.querySelector(".tracking-result-card__header");
 const orderLabel=productHeader?.querySelector(".tracking-result-card__updated");if(orderLabel){if(c?.order_label)orderLabel.textContent=c.order_label;else orderLabel.remove();}
 delivery.article.querySelector(".tracking-result-card__updated")?.remove();
 head.append(node("span","",p.length+" "+(p.length===1?"producto":"productos")+" · "+units+" "+(units===1?"unidad":"unidades")));
 products.body.append(head);
 if(!p.length)products.body.append(node("p","tracking-commercial-empty","No hay productos registrados para este pedido."));
 const rows=node("ul","tracking-commercial-products");rows.setAttribute("role","list");
 for(const n of p){
  const pic=node("div","tracking-commercial-image");pic.setAttribute("aria-hidden","true");
  const placeholder=node("span","tracking-commercial-image-placeholder","Sin imagen");
  pic.append(placeholder);
  const url=catalogImage(n);
  if(url){const img=node("img","");img.alt="";img.loading="lazy";img.decoding="async";img.width=84;img.height=84;img.referrerPolicy="no-referrer";img.addEventListener("error",()=>img.remove(),{once:true});img.src=url;pic.append(img);}
  const details=put(node("div","tracking-commercial-product-info"),node("strong","",n.title));
  if(n.variant)details.append(node("span","","Variante: "+n.variant));
  details.append(node("small","","Cantidad: "+n.quantity+" "+(n.quantity===1?"unidad":"unidades")));
  rows.append(put(node("li","tracking-commercial-product"),pic,details,node("span","tracking-commercial-quantity","×"+n.quantity)));
 }
 products.body.append(rows);
 products.body.append(put(node("div","tracking-commercial-total"),node("span","","Total de unidades"),node("strong","",units+" "+(units===1?"unidad":"unidades"))));
 delivery.body.classList.add("tracking-result-card__body--flush");
 const recipient=put(node("div","tracking-commercial-delivery-row"),put(node("span","tracking-commercial-delivery-icon"),commercialIcon("user")),put(node("div","tracking-commercial-delivery-copy"),node("small","","DESTINATARIO"),node("strong","",d.recipient||"No disponible")));
 const location=put(node("div","tracking-commercial-delivery-copy"),node("small","","DOMICILIO DE ENTREGA"),node("strong","",d.address||"No disponible"));
 const locality=[d.city,d.region].filter((v,i,a)=>v&&a.indexOf(v)===i).join(" · ");
 if(locality)location.append(node("span","",locality));
 if(d.postal_area)location.append(node("span","","Código postal "+d.postal_area));
 if(d.country_code)location.append(node("span","",d.country_code==="AR"?"Argentina":d.country_code));
 delivery.body.append(recipient,put(node("div","tracking-commercial-delivery-row"),put(node("span","tracking-commercial-delivery-icon"),commercialIcon("house")),location),put(node("p","tracking-commercial-privacy"),commercialIcon("lock"),node("span","","Protegemos tus datos personales durante el seguimiento.")));
 return [products.article,delivery.article];
}
  const g=result?.projection?.logistics;
  if(!g||!STATES.includes(g.lifecycleStatus)){showState("ERROR");return;}
  const stepIndex=STATES.indexOf(g.lifecycleStatus);
  const first=card("Estado de tu pedido",g.updatedAt,"logistics");
  const timeline=node("ol","tracking-timeline");timeline.setAttribute("aria-label","Estados logísticos del pedido");timeline.setAttribute("role","list");
  STATES.forEach((id,index)=>{
    const [title,subtitle]=TEXT[id];
    const cls=index<stepIndex?"is-complete":index===stepIndex?"is-current":"is-pending";
    const item=put(node("li","tracking-timeline__item "+cls),
      node("span","tracking-timeline__node"),
      node("p","tracking-timeline__title",title),
      node("p","tracking-timeline__subtitle",subtitle));
    item.dataset.lifecycleStatus=id;if(index===stepIndex)item.setAttribute("aria-current","step");timeline.append(item);
  });
  first.body.append(timeline);
  // BC-02 supplies PUBLIC observation bodies; the most recent may be rendered
  // under the operator-facing label “Mensaje de logística” without inventions.
  const publicNotes=currentPublicNotes(g);
  if(publicNotes.length){
    const latest=publicNotes[0];
    const message=put(node("section","tracking-public-message"),
      node("h3","","Mensaje de logística"),
      node("p","",latest.body),
      node("time","",stamp(latest.createdAt)));
    first.body.append(message);
  }
  if(g.lifecycleStatus==="delivered"&&g.deliveredAt)
    first.body.append(node("p","tracking-public-note","Entrega registrada: "+stamp(g.deliveredAt)));

  const second=card("Información del envío",g.updatedAt,"shipment");
  const facts=node("dl","tracking-data-list");
  const promise=g.promiseLabel||(g.deliveryMinDays!==null&&g.deliveryMaxDays!==null?
    g.deliveryMinDays+" a "+g.deliveryMaxDays+" días operativos":null);
  put(facts,line("Estado",TEXT[g.lifecycleStatus][0]),line("Transportista",g.carrierLabel),
    line("Seguimiento",g.trackingNumber),line("Entrega prevista",promise),line("Franja horaria",g.deliveryTimeBand));
  if(!facts.children.length)facts.append(line("Información","Datos aún no disponibles"));
  second.body.append(facts);
  if(g.trackingUrl){
    const link=node("a","tracking-safe-link","Consultar con el transportista");
    link.href=g.trackingUrl;link.target="_blank";link.rel="noopener noreferrer";second.body.append(link);
  }

  const commercialCardsForOrder=commercialCards(result?.projection?.commercial);
  const third=card("Actualizaciones del envío",g.updatedAt,"updates");
  const rows=historyRows(g);
  if(rows.length){
    const ul=node("ul","tracking-public-notes");ul.setAttribute("role","list");
    for(const note of rows){
      const icon=put(node("span","tracking-news-history-icon "+(note.type==="resolved"?"is-resolved":"")),note.type==="resolved"?node("span","","✓"):warningIcon());
      const li=put(node("li","tracking-news-history-row"),icon,put(node("div","tracking-news-history-text"),node("small","",stamp(note.at)),node("strong","",note.title),node("span","",note.body)));
      ul.append(li);
    }
    third.body.classList.add("tracking-result-card__body--flush");
    third.body.append(ul);
    if(g.hasMoreObservations)third.body.append(node("p","tracking-public-note","Hay actualizaciones anteriores disponibles."));
  }else third.body.append(node("p","tracking-public-note","Todavía no hay mensajes públicos adicionales."));

  const fourth=card("Ayuda",g.updatedAt,"help");
  fourth.body.classList.add("tracking-result-card__body--flush");
  // SDS-LOG-02: exact INDUMENTARY action sequence. Only safe referrals:
  // these links CANNOT mutate orders or carry tracking capabilities/IDs.
  const helpActions=[
    {label:"Cambiar mi dirección de entrega",href:"/pages/soporte?motivo=change_delivery_address"},
    {label:"Cambiar/Agregar productos",href:"/pages/soporte?motivo=change_products"},
    {label:"Reportar error",href:"/pages/soporte?motivo=report_error"},
    {label:"Cancelar compra",href:"/pages/soporte?motivo=cancel_purchase"},
    {label:"Hablar con Soporte",href:"/pages/soporte"}
  ];
  const actions=node("div","tracking-actions");
  for(const action of helpActions){
    const link=node("a","tracking-action");
    link.href=action.href;
    link.append(node("span","",action.label),node("span","tracking-action__chevron","›"));
    actions.append(link);
  }
  fourth.body.append(actions);

  const notice=buildNotice(g);
  els.results?.replaceChildren(...[notice,first.article,second.article,...commercialCardsForOrder,third.article,fourth.article].filter(Boolean));
  const attention=g.incident?.state==="active"?g.incident.openedAt:"";
  const key=publicNotes.length?JSON.stringify([publicNotes[0].createdAt,publicNotes[0].body]):"";
  const shouldOpen=!!notice&&((!!key&&key!==lastAttention)||(!!attention&&attention!==lastActiveIncident));
  lastAttention=key;lastActiveIncident=attention;
  if(els.results)els.results.hidden=false;
  if(!notice)closeNews();
  else if((shouldOpen&&!els.drawer?.classList.contains("is-open"))||dialog?.open)drawNewsDialog(g,notice.querySelector(".tracking-news-open"),shouldOpen&&!els.drawer?.classList.contains("is-open"));
  if(els.results)els.results.hidden=false;
  if(els.empty)els.empty.hidden=true;
  if(els.help)els.help.hidden=true;
  if(els.status)els.status.textContent="Seguimiento actualizado correctamente." ;
}
function setDrawer(isOpen){
  els.drawer?.classList.toggle("is-open",isOpen);
  els.backdrop?.classList.toggle("is-open",isOpen);
  els.drawer?.setAttribute("aria-hidden",String(!isOpen));
  els.menu?.setAttribute("aria-expanded",String(isOpen));
  document.body.style.overflow=isOpen?"hidden":"";
}
els.menu?.addEventListener("click",()=>setDrawer(true));
els.close?.addEventListener("click",()=>setDrawer(false));
els.backdrop?.addEventListener("click",()=>setDrawer(false));
document.querySelectorAll("[data-tracking-submenu]").forEach(toggle=>{
  toggle.addEventListener("click",()=>{
    const target=by(toggle.getAttribute("aria-controls"));
    const open=!target?.classList.contains("is-open");
    target?.classList.toggle("is-open",open);
    toggle.setAttribute("aria-expanded",String(open));
  });
});
document.addEventListener("keydown",event=>{
  if(event.key==="Escape"&&els.drawer?.classList.contains("is-open"))setDrawer(false);
});
els.unknown?.addEventListener("click",()=>{window.location.assign("/pages/soporte");});
// One in-memory reference per successful lookup. No storage or query credentials.
function setReady(){if(els.input){els.input.value="";els.input.disabled=!adapter.enabled;els.input.setAttribute("aria-invalid","false");}if(els.submit)els.submit.disabled=!adapter.enabled;els.form?.setAttribute("aria-busy","false");showState(adapter.enabled?"EMPTY":"UNAVAILABLE");}
function resetTracking(){generation++;pendingController?.abort();pendingController=null;loading=false;stopTimer();activeReference=null;lastData="";lastAttention="";lastActiveIncident="";}
function clearSensitive(){resetTracking();setReady();}
els.input?.addEventListener("input",()=>{resetTracking();els.input.setAttribute("aria-invalid","false");els.input.disabled=!adapter.enabled;els.submit.disabled=!adapter.enabled;els.form?.setAttribute("aria-busy","false");showState("EMPTY");});
async function performLookup(reference,initial){
 if(loading||!adapter.enabled||!reference)return;
 stopTimer();
 const current=++generation,controller=new AbortController();pendingController=controller;loading=true;
 if(initial){if(els.input)els.input.disabled=true;if(els.submit)els.submit.disabled=true;showState("LOADING");}
 els.form?.setAttribute("aria-busy","true");
 const timer=setTimeout(()=>controller.abort(),15000);
 try{
  const result=await adapter.lookup(reference,{signal:controller.signal});
  if(current!==generation)return;
  if(controller.signal.aborted||result.status!=="FOUND"){
   activeReference=null;lastData="";lastAttention="";showState(controller.signal.aborted?"ERROR":result.status);return;
  }
  activeReference=reference;const key=JSON.stringify(result.projection);
  if(key!==lastData){lastData=key;showFound(result);}
  else if(els.status)els.status.textContent="Seguimiento actualizado correctamente.";
 }catch{if(current===generation){activeReference=null;lastData="";lastAttention="";showState("ERROR");}}
 finally{clearTimeout(timer);if(current===generation){pendingController=null;loading=false;if(els.input)els.input.disabled=!adapter.enabled;if(els.submit)els.submit.disabled=!adapter.enabled;els.form?.setAttribute("aria-busy","false");scheduleRefresh();}}
}
els.form?.addEventListener("submit",event=>{
 event.preventDefault();if(loading||!adapter.enabled)return;
 const reference=normalizeReference(els.input?.value||"");
 resetTracking();if(els.input)els.input.value="";
 if(!reference){els.input?.setAttribute("aria-invalid","true");showState("NOT_FOUND");return;}
 els.input?.setAttribute("aria-invalid","false");performLookup(reference,true);
});
// A redirected email link can navigate an existing document rather than reload it.
// The accepted fragment is consumed once; a later link replaces any pending lookup.
function processMailReference(){
 if(!adapter.enabled||!window.location.hash.startsWith("#sds="))return false;
 const reference=consumeMailReference();
 if(!reference)return false;
 resetTracking();
 if(els.input){els.input.value="";els.input.setAttribute("aria-invalid","false");}
 performLookup(reference,true);
 return true;
}
window.addEventListener("hashchange",processMailReference);
document.addEventListener("visibilitychange",()=>{
 if(document.hidden){stopTimer();return;}
 if(processMailReference())return;
 if(activeReference&&!loading)performLookup(activeReference,false);
});
window.addEventListener("pagehide",clearSensitive);
window.addEventListener("pageshow",event=>{
 if(event.persisted)clearSensitive();
 processMailReference();
});
setReady();
processMailReference();

})();
})();