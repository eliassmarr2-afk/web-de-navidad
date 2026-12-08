// Unpublished acceptance only: synthetic mode or canonical public V2 lookup.
(()=>{"use strict";
 const real=globalThis.SDSLogisticsPublicV2;if(!real)return;
 const theme=globalThis.Shopify?.theme;
 const mode=new URL(location.href).searchParams.get("sds_log_04");
 const gate=String(theme?.id)==="191621038279"&&String(theme?.role).toLowerCase()==="unpublished"&&location.origin==="https://santadelsur.store"&&(mode==="1"||mode==="real");
 const fixture="SDS-AAAA-BBBB-CCCC-DDDD-EEEE";
 const wrap=(config)=>{
  if(!gate)return Object.freeze({enabled:false,lookup:async()=>({status:"UNAVAILABLE"})});
  if(mode==="real")return real.createAdapter(config);
  const native=real.createAdapter(config,{fetchImpl:async(url,opts)=>{
   const req=JSON.parse(opts.body);
   if(req.tracking_reference!==fixture)return new Response("{}",{status:404});
   let catalog=[];try{catalog=JSON.parse(document.getElementById("trackingCommercialCatalog").textContent)}catch{}
   const row=(n,title,variant,quantity)=>({title,variant,quantity,product_id:catalog[n]?.id??null,variant_id:catalog[n]?.variants?.[0]?.id??null});
   const data={lifecycle_status:"dispatched",carrier_label:"Andreani",tracking_number:null,tracking_url:null,shipping_promise_label:"2 a 5 días operativos",delivery_min_operational_days:2,delivery_max_operational_days:5,delivery_time_band:"16:00 - 20:00",status_changed_at:"2026-12-07T14:15:00Z",delivered_at:null,observations:{items:[],page_size:25,has_more:false,next_cursor:null},incident:null,commercial:{order_label:"#9999",products:[row(0,"Producto de ejemplo A","Variante de ejemplo",1),row(1,"Producto de ejemplo B",null,2)],delivery:{recipient:"María G.",address:"Av. Corrientes ••••",city:"Buenos Aires",region:"Ciudad Autónoma de Buenos Aires",postal_area:"1043",country_code:"AR"}}};
   return new Response(JSON.stringify(data),{status:200,headers:{"content-type":"application/json"}});
  }});
  const root=document.querySelector(".tracking-body");if(root){const hint=document.createElement("p");hint.textContent="VISTA DE ENSAYO · Datos ficticios e imágenes del catálogo.";hint.style.cssText="margin:12px auto;padding:0 18px;text-align:center;font-size:12px;color:#666";root.querySelector(".tracking-main")?.prepend(hint);}
  return native;
 };
 globalThis.SDSLogisticsPublicV2=Object.freeze({createAdapter:wrap,normalizeReference:real.normalizeReference});
})();
