set -e
printf '%s\n' '30baa9c387895ab464d1699cd4ff45e3ab9ca2b655e0bb61fefc72d2798e737e  sections/sds-tracking.liquid' '6ec318e69cf16309c2b30c65f613b100bceadd330f912925c86b416438bf3033  assets/sds-tracking-preview.js' '1374cf1449ab30386a020b79500b67484047a159ab286df735c2776a087455e5  assets/sds-tracking.css' '75506e86e8eead4f0e449cb2e2426f57279d19283a3b298e8080b9caf7005585  templates/page.seguimiento.json' | sha256sum -c -
test ! -e assets/sds-tracking-public-02a.js
awk '
/<script src=.*sds-tracking-preview.js/ { print "<script src=\"{{ \047sds-tracking-public-02a.js\047 | asset_url }}\" defer></script>" }
/data-tracking-enabled="false" data-tracking-installation=""/ { sub(/data-tracking-enabled="false" data-tracking-installation=""/,"data-tracking-enabled=\"true\" data-tracking-installation=\"00000000-0000-4000-8000-000000000003\"") }
/id="trackingId"/ { sub(/type="password"/,"type=\"text\""); sub(/autocapitalize="off"/,"autocapitalize=\"characters\""); sub(/maxlength="43"/,"maxlength=\"64\""); sub(/placeholder="Clave de acceso segura"/,"placeholder=\"ID logístico SDS\""); sub(/aria-label="Clave de acceso segura de seguimiento"/,"aria-label=\"ID logístico SDS de seguimiento\"") }
{ print }
' sections/sds-tracking.liquid > sections/sds-tracking.liquid.tmp
awk '
/\/\* P05A ADAPTER BEGIN \*\// { print "/* SDS-LOG-PUBLIC-02A ADAPTER: single independent SDS contract. */"; print "const {createAdapter:createPublicTrackingAdapter,normalizeReference}=globalThis.SDSLogistics02A||{createAdapter:()=>Object.freeze({enabled:false,lookup:async()=>({status:\"UNAVAILABLE\"})}),normalizeReference:()=>null};"; skip=1; next }
/\/\* P05A ADAPTER END \*\// { skip=0; next }
skip { next }
/enabled:root\?\.dataset\.trackingEnabled==="true",/ { print; print "  labPreview:new URLSearchParams(window.location.search).get(\"sds_log_lab\")===\"1\" && String(window.Shopify?.theme?.id)===\"191621038279\" && String(window.Shopify?.theme?.role).toLowerCase()===\"unpublished\","; next }
/endpoint:"https:\/\/bnatbusjdomvnsurgtja\.supabase\.co\/functions\/v1\/logistics-public-tracking",/ { print "  endpoint:\"https://srdbmitnmaifcgpryvzm.supabase.co/functions/v1/sds-log-public-02a-lab\","; next }
/EMPTY:"",/ { print "    EMPTY:\"Entorno de prueba: utilizá exclusivamente IDs sintéticos.\","; next }
/NOT_FOUND:"No encontramos un seguimiento válido con ese acceso\."/ { print "    NOT_FOUND:\"No encontramos un seguimiento válido con ese ID logístico.\","; next }
/UNAVAILABLE:"El seguimiento real todavía no está habilitado\./ { print "    UNAVAILABLE:\"El seguimiento está en etapa de prueba y no se encuentra habilitado para pedidos reales.\","; print "    RATE_LIMITED:\"Se alcanzó el límite de consultas de prueba. Intentá más tarde.\","; next }
/if\(els.status\)els.status.textContent="Consulta realizada correctamente\."/ { print "  if(els.status)els.status.textContent=\"Consulta de prueba realizada correctamente.\";"; next }
/const access=String\(els.input\?\.value/ { print "  const reference=normalizeReference(els.input?.value||\"\");"; next }
/if\(!\/\^\[A-Za-z0-9_-\]\{43\}\$\/\.test\(access\)\)/ { print "  if(!reference){"; next }
/adapter.lookup\(access,/ { sub(/adapter.lookup\(access,/,"adapter.lookup(reference,") }
{ print }
' assets/sds-tracking-preview.js > assets/sds-tracking-preview.js.tmp
grep -Fq 'if(!reference){' assets/sds-tracking-preview.js.tmp
grep -Fq 'adapter.lookup(reference,' assets/sds-tracking-preview.js.tmp
grep -Fq 'sds_log_lab' assets/sds-tracking-preview.js.tmp
grep -Fq 'RATE_LIMITED:' assets/sds-tracking-preview.js.tmp
grep -Fq 'sds-tracking-public-02a.js' sections/sds-tracking.liquid.tmp
grep -Fq 'placeholder="ID logístico SDS"' sections/sds-tracking.liquid.tmp
if grep -q 'bnatbusjdomvnsurgtja\|test(access)' assets/sds-tracking-preview.js.tmp; then exit 1; fi
mv sections/sds-tracking.liquid.tmp sections/sds-tracking.liquid
mv assets/sds-tracking-preview.js.tmp assets/sds-tracking-preview.js
