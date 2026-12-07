/* SDS-LOG-PUBLIC-03 | production public SDS adapter, no customer session or ticket. */
(function(global){
"use strict";
const ENDPOINT="https://bnatbusjdomvnsurgtja.supabase.co/functions/v1/sds-log-public-v1";
const ORIGIN="https://santadelsur.store";
const INSTALLATION="a5c9fb03-b43d-4393-8f9f-bb01babef827";
const STATES=["received","dispatched","in_transit","delivered"];
const CARRIERS=["Correo Argentino","Andreani","OCA","Urbano","Envío propio"];
const commercialExact=(o,keys)=>o!==null&&typeof o==="object"&&!Array.isArray(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k));
const plain=(v,max)=>typeof v==="string"&&v.trim().length>0&&Array.from(v).length<=max&&!/[\u0000-\u001f\u007f]/.test(v);
const nullable=(v,max)=>v===null||plain(v,max);
const id=v=>v===null||typeof v==="string"&&/^[0-9]{1,20}$/.test(v);
function validateCommercial(c){
 if(!commercialExact(c,["order_label","products","delivery"])||!(c.order_label===null||typeof c.order_label==="string"&&/^#[0-9]{1,20}$/.test(c.order_label))||!Array.isArray(c.products)||c.products.length>1000)throw Error("commercial");
 const products=c.products.map(n=>{
  if(!commercialExact(n,["title","variant","quantity","product_id","variant_id"])||!plain(n.title,250)||!nullable(n.variant,150)||!Number.isSafeInteger(n.quantity)||n.quantity<1||!id(n.product_id)||!id(n.variant_id))throw Error("product");
  return {title:n.title,variant:n.variant,quantity:n.quantity,product_id:n.product_id,variant_id:n.variant_id};
 });
 const d=c.delivery;
 if(!commercialExact(d,["recipient","address","city","region","postal_area","country_code"])||
 !(d.recipient===null||d.recipient==="Destinatario registrado"||typeof d.recipient==="string"&&/^\p{L}{1,40} \p{L}\.$/u.test(d.recipient))||
 !(d.address===null||d.address==="Domicilio registrado (oculto)"||typeof d.address==="string"&&/^[\p{L} .-]{1,80} ••••$/u.test(d.address))||
 ![d.city,d.region].every(x=>x===null||typeof x==="string"&&/^[\p{L} .-]{1,80}$/u.test(x))||
 !(d.postal_area===null||typeof d.postal_area==="string"&&/^[0-9]{4}$/.test(d.postal_area))||
 !(d.country_code===null||typeof d.country_code==="string"&&/^[A-Z]{2}$/.test(d.country_code)))throw Error("masked delivery");
 return {order_label:c.order_label,products,delivery:{recipient:d.recipient,address:d.address,city:d.city,region:d.region,postal_area:d.postal_area,country_code:d.country_code}};
}

const FIELDS=["lifecycle_status","carrier_label","tracking_number","tracking_url","shipping_promise_label","delivery_min_operational_days","delivery_max_operational_days","delivery_time_band","status_changed_at","delivered_at","observations","incident","commercial"];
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
 if(!exact(o,["items","page_size","has_more","next_cursor"])||o.page_size!==25||typeof o.has_more!=="boolean"||o.next_cursor!==null||!Array.isArray(o.items)||o.items.length>25)throw Error("observations");
 const items=o.items.map(n=>{if(!exact(n,["body","created_at"])||typeof n.body!=="string"||!n.body.trim()||Array.from(n.body).length>8000||!date(n.created_at))throw Error("note");return Object.freeze({body:n.body,createdAt:n.created_at});});
 const i=p.incident;
 if(i!==null&&(!exact(i,["state","opened_at","resolved_at"])||!["active","resolved"].includes(i.state)||!date(i.opened_at)||(i.state==="active"?i.resolved_at!==null:!date(i.resolved_at)||Date.parse(i.resolved_at)<Date.parse(i.opened_at))))throw Error("incident");
 const incident=i===null?null:Object.freeze({state:i.state,openedAt:i.opened_at,resolvedAt:i.resolved_at});
 const commercial=validateCommercial(p.commercial);
 return Object.freeze({status:"FOUND",projection:Object.freeze({logistics:Object.freeze({lifecycleStatus:p.lifecycle_status,updatedAt:p.status_changed_at,deliveredAt:p.delivered_at,carrierLabel:p.carrier_label,trackingNumber:null,trackingUrl:null,promiseLabel:p.shipping_promise_label,deliveryMinDays:a,deliveryMaxDays:b,deliveryTimeBand:p.delivery_time_band,observations:Object.freeze(items),hasMoreObservations:o.has_more,incident}),commercial})});
}
function createAdapter(config,{fetchImpl=global.fetch}={}){
 const enabled=config?.enabled===true&&config?.origin===ORIGIN&&config?.endpoint===ENDPOINT&&config?.publicInstallationKey===INSTALLATION&&typeof fetchImpl==="function";
 let busy=false;
 return Object.freeze({enabled,async lookup(raw,{signal}={}){
  if(!enabled)return state("UNAVAILABLE");
  const ref=normalizeReference(raw);
  if(!ref)return state("NOT_FOUND");
  if(busy||signal?.aborted)return state("ERROR");
  busy=true;
  try{
   const response=await fetchImpl(ENDPOINT,{method:"POST",mode:"cors",credentials:"omit",cache:"no-store",redirect:"error",referrerPolicy:"no-referrer",signal,headers:{"Content-Type":"application/json"},body:JSON.stringify({public_installation_key:INSTALLATION,tracking_reference:ref,projection_version:2})});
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
global.SDSLogisticsPublicV2=Object.freeze({createAdapter,normalizeReference});
})(globalThis);
