/* SDS-LOG-PUBLIC-02A | isolated SDS public reference adapter.
 * No production endpoints, credentials, URL IDs or persistent storage.
 */
(function(global){
"use strict";
const ENDPOINT="https://srdbmitnmaifcgpryvzm.supabase.co/functions/v1/sds-log-public-02a-lab";
const ORIGINS=Object.freeze({"https://santadelsur.store":"00000000-0000-4000-8000-000000000003","https://b06xsm-bh.myshopify.com":"00000000-0000-4000-8000-000000000007"});
const SYNTHETIC_KEY="00000000-0000-4000-8000-000000000003";
const STATES=["received","dispatched","in_transit","delivered"];
const CARRIERS=["Correo Argentino","Andreani","OCA","Urbano","Envío propio"];
const NOTES=["Tu pedido ingresó al circuito logístico.","Tu pedido fue despachado.","Tu envío se encuentra en camino.","Tu pedido fue entregado.","El transportista notificó una reprogramación.","La entrega fue reprogramada.","Estamos preparando tu envío."];
const FIELDS=["lifecycle_status","carrier_label","tracking_number","tracking_url","shipping_promise_label","delivery_min_operational_days","delivery_max_operational_days","delivery_time_band","status_changed_at","delivered_at","observations"];
const exact=(o,keys)=>o!==null&&typeof o==="object"&&!Array.isArray(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k));
const date=v=>typeof v==="string"&&v.length<=45&&Number.isFinite(Date.parse(v));
const state=status=>Object.freeze({status});
function normalizeReference(raw){
 if(typeof raw!=="string"||raw.length>64||!/^[A-Za-z0-9 \t-]+$/.test(raw))return null;
 const compact=raw.toUpperCase().replace(/[ \t-]/g,"");
 return /^SDS[0-9A-F]{20}$/.test(compact)?"SDS-"+compact.slice(3).match(/.{4}/g).join("-"):null;
}
function parse(p){
 if(!exact(p,FIELDS)||!STATES.includes(p.lifecycle_status)||!date(p.status_changed_at)||
    !(p.delivered_at===null||date(p.delivered_at))||
    !(p.carrier_label===null||CARRIERS.includes(p.carrier_label))||
    p.tracking_number!==null||p.tracking_url!==null||
    !(p.delivery_time_band===null||typeof p.delivery_time_band==="string"&&/^([01][0-9]|2[0-3]):[0-5][0-9]( a |–| - )([01][0-9]|2[0-3]):[0-5][0-9]$/.test(p.delivery_time_band)))throw Error("projection");
 const a=p.delivery_min_operational_days,b=p.delivery_max_operational_days;
 if(a===null&&b===null){if(p.shipping_promise_label!==null)throw Error("promise");}
 else if(!Number.isInteger(a)||!Number.isInteger(b)||a<0||b<a||b>365||p.shipping_promise_label!==(a===b?a+" días operativos":a+" a "+b+" días operativos"))throw Error("promise");
 const o=p.observations;
 if(!exact(o,["items","page_size","has_more","next_cursor"])||o.page_size!==25||o.has_more!==false||o.next_cursor!==null||!Array.isArray(o.items)||o.items.length>25)throw Error("observations");
 const items=o.items.map(n=>{if(!exact(n,["body","created_at"])||!NOTES.includes(n.body)||!date(n.created_at))throw Error("note");return Object.freeze({body:n.body,createdAt:n.created_at});});
 return Object.freeze({status:"FOUND",projection:Object.freeze({logistics:Object.freeze({lifecycleStatus:p.lifecycle_status,updatedAt:p.status_changed_at,deliveredAt:p.delivered_at,carrierLabel:p.carrier_label,trackingNumber:null,trackingUrl:null,promiseLabel:p.shipping_promise_label,deliveryMinDays:a,deliveryMaxDays:b,deliveryTimeBand:p.delivery_time_band,observations:Object.freeze(items),hasMoreObservations:false})})});
}
function createAdapter(config,{fetchImpl=global.fetch}={}){
 const enabled=config?.enabled===true&&config?.labPreview===true&&Object.hasOwn(ORIGINS,config?.origin)&&config?.endpoint===ENDPOINT&&config?.publicInstallationKey===SYNTHETIC_KEY&&typeof fetchImpl==="function";
 let busy=false;
 return Object.freeze({enabled,async lookup(raw,{signal}={}){
  if(!enabled)return state("UNAVAILABLE");
  const ref=normalizeReference(raw);
  if(!ref)return state("NOT_FOUND");
  if(busy||signal?.aborted)return state("ERROR");
  busy=true;
  try{
   const response=await fetchImpl(ENDPOINT,{method:"POST",mode:"cors",credentials:"omit",cache:"no-store",redirect:"error",referrerPolicy:"no-referrer",signal,headers:{"Content-Type":"application/json"},body:JSON.stringify({public_installation_key:ORIGINS[config.origin],tracking_reference:ref})});
   if(response.status===404)return state("NOT_FOUND");
   if(response.status===429)return state("RATE_LIMITED");
   if(response.status===503)return state("UNAVAILABLE");
   if(response.status!==200||response.ok!==true)return state("ERROR");
   const result=parse(await response.json());
   if(signal?.aborted||JSON.stringify(result).includes(ref))return state("ERROR");
   return result;
  }catch{return state("ERROR");}finally{busy=false;}
 }});
}
global.SDSLogistics02A=Object.freeze({createAdapter,normalizeReference});
})(globalThis);
