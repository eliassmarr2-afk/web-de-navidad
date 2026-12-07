/* SDS-LOG-P05A | isolated tracking assembly; no commercial gate. */
(()=>{
"use strict";
/* SDS-LOG-PUBLIC-02B ADAPTER: single-order read-only commercial pilot. */
const {createAdapter:createPublicTrackingAdapter,normalizeReference}=globalThis.SDSLogistics02B||{createAdapter:()=>Object.freeze({enabled:false,lookup:async()=>({status:"UNAVAILABLE"})}),normalizeReference:()=>null};
(()=>{
const by=id=>document.getElementById(id);
const root=document.querySelector(".tracking-body");
const pilotPreview=new URLSearchParams(window.location.search).get("sds_log_pilot")==="1" && String(window.Shopify?.theme?.id)==="191621038279" && String(window.Shopify?.theme?.role).toLowerCase()==="unpublished" && window.location.origin==="https://santadelsur.store";
// A temporary operator ticket, independent from the customer SDS; never persist it or send it to Shopify.
let pilotTicket="";
if(pilotPreview){
  const supplied=new URLSearchParams(window.location.hash.slice(1)).get("sds_pilot")||"";
  if(supplied){try{history.replaceState(history.state,"",window.location.pathname+window.location.search);pilotTicket=/^[A-Za-z0-9_-]{43}$/.test(supplied)?supplied:"";}catch{pilotTicket="";}}
  else{const entered=window.prompt("Código de habilitación temporal del ensayo privado (no es el ID SDS):")||"";pilotTicket=/^[A-Za-z0-9_-]{43}$/.test(entered.trim())?entered.trim():"";}
}
const adapter=createPublicTrackingAdapter({
  enabled:root?.dataset.trackingEnabled==="true",
  pilotPreview,
  ticket:pilotTicket,
  origin:window.location.origin,
  endpoint:"https://bnatbusjdomvnsurgtja.supabase.co/functions/v1/sds-log-public-02b-pilot",
  publicInstallationKey:root?.dataset.trackingInstallation||""
});
pilotTicket="";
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
function slot(body,area){
  // Reserved for a separately certified PUBLIC incidents projection. BC-02
  // currently does not authorize any structured incident field.
  const e=node("div","tracking-public-incident");e.hidden=true;
  e.dataset.publicIncidentSlot=area;body.append(e);return e;
}
function showState(state){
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
    EMPTY:"Ensayo privado: introducí el ID logístico SDS del pedido #1004.",
    LOADING:"Consultando...",
    NOT_FOUND:"No encontramos un seguimiento válido con ese ID logístico.",
    UNAVAILABLE:"El ensayo privado no está habilitado o su autorización venció.",
    RATE_LIMITED:"Se alcanzó el límite de consultas de prueba. Intentá más tarde.",
    ERROR:"No pudimos consultar el seguimiento en este momento. Intentá nuevamente."
  }[state]||"";
  if(els.status)els.status.textContent=message;
}
function showFound(result){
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
  const publicNotes=Array.isArray(g.observations)?g.observations:[];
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
  slot(first.body,"status");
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
  slot(second.body,"shipment");
  const third=card("Actualizaciones del envío",g.updatedAt,"updates");
  if(publicNotes.length){
    const ul=node("ul","tracking-public-notes");ul.setAttribute("role","list");
    for(const note of publicNotes){
      ul.append(put(node("li",""),node("span","",note.body),node("small","",stamp(note.createdAt))));
    }
    third.body.classList.add("tracking-result-card__body--flush");
    third.body.append(ul);
    if(g.hasMoreObservations)third.body.append(node("p","tracking-public-note","Hay actualizaciones anteriores disponibles."));
  }else third.body.append(node("p","tracking-public-note","Todavía no hay mensajes públicos adicionales."));
  slot(third.body,"updates");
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
  slot(fourth.body,"support");
  els.results?.replaceChildren(first.article,second.article,third.article,fourth.article);
  if(els.results)els.results.hidden=false;
  if(els.empty)els.empty.hidden=true;
  if(els.help)els.help.hidden=true;
  if(els.status)els.status.textContent="Consulta comercial de prueba realizada correctamente.";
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
// Attach listeners before enabling input. No named successful control or URL credential.
function setReady(){
  if(els.input){els.input.value="";els.input.disabled=!adapter.enabled;els.input.setAttribute("aria-invalid","false");}
  if(els.submit)els.submit.disabled=!adapter.enabled;
  els.form?.setAttribute("aria-busy","false");
  showState(adapter.enabled?"EMPTY":"UNAVAILABLE");
}
function clearSensitive(){
  generation++;
  pendingController?.abort();
  pendingController=null;
  loading=false;
  setReady();
}
els.input?.addEventListener("input",()=>{
  if(!loading){els.input.setAttribute("aria-invalid","false");showState("EMPTY");}
});
els.form?.addEventListener("submit",async event=>{
  event.preventDefault();
  if(loading||!adapter.enabled)return;
  const reference=normalizeReference(els.input?.value||"");
  if(els.input)els.input.value="";
  if(!reference){
    els.input?.setAttribute("aria-invalid","true");
    showState("NOT_FOUND");return;
  }
  const current=++generation;
  const controller=new AbortController();
  pendingController=controller;
  loading=true;
  if(els.input){els.input.disabled=true;els.input.setAttribute("aria-invalid","false");}
  if(els.submit)els.submit.disabled=true;
  els.form?.setAttribute("aria-busy","true");
  showState("LOADING");
  const timer=setTimeout(()=>controller.abort(),15000);
  try{
    const result=await adapter.lookup(reference,{signal:controller.signal});
    if(current!==generation)return;
    if(controller.signal.aborted){showState("ERROR");return;}
    if(result.status==="FOUND")showFound(result);
    else showState(result.status);
  }catch{if(current===generation)showState("ERROR");}
  finally{
    clearTimeout(timer);
    if(current===generation){
      pendingController=null;loading=false;
      if(els.input)els.input.disabled=false;
      if(els.submit)els.submit.disabled=false;
      els.form?.setAttribute("aria-busy","false");
    }
  }
});
window.addEventListener("pagehide",clearSensitive);
window.addEventListener("pageshow",event=>{if(event.persisted)clearSensitive();});
setReady();

})();
})();
