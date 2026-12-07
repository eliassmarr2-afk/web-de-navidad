# SDS-LOG-MAIL-01 — Shopify email-link receiver

This branch carries the storefront half of the logistics email access flow.

- `shopify/assets/sds-tracking-preview.js`: validates the canonical `#sds=...` fragment, removes it from the visible URL using `history.replaceState`, then calls the existing public tracking adapter once. Manual ID search, styles, layout, API endpoint, and polling remain unchanged.
- No query-string token, localStorage, sessionStorage, OTP, customer session, or new endpoint.
- The SDS value is a bearer credential already accepted by the public tracking service; do not share it. Revocation is controlled by the canonical SDS reference, not by a second token registry.
- `fragment.test.mjs`: 4/4 parser and cleanup tests passed.
- `email-link-browser.test.mjs`: browser proof for the published page, mobile and desktop, after the updated asset is published. This test is intentionally not wired into CI until the asset is published, so it does not fail against the current pre-release theme.
- The email template and server-side event/worker design are documented in the companion repository [protocol-data-v2](https://github.com/eliassmarr2-afk/protocol-data-v2/tree/construction/sds-log-mail-01/construction/sds-log-mail-01).

**Release order:** deploy database migration and logistics worker V47; publish only this one JavaScript asset into the existing R2 theme; test one email and the real click; enable new-order event creation only after acceptance. No Conversations code, assets, backend, or Brevo integration are modified.

## Estado del despliegue — 07/12/2026

- El asset de esta rama contiene el receptor automático `#sds=`, pero todavía no se publicó en el tema R2. El tema publicado conserva el seguimiento manual funcionando.
- El backend logístico recibió la migración de `received` y el worker V47; la integración Brevo logística permanece configurada y deshabilitada para envíos generales.
- Parser del enlace: 4/4 PASS en GitHub Actions: https://github.com/eliassmarr2-afk/web-de-navidad/actions/runs/47894886386
- La prueba Playwright `email-link-browser.test.mjs` está preparada para correr una vez publicado el asset. Debe confirmar carga automática en 390px y 1440px, una única consulta y limpieza del fragmento.
- No se cambió CSS, layout, plantilla, página, endpoint ni diseño aprobado. El cambio de storefront se limita a `assets/sds-tracking-preview.js`.
- La publicación se realizará sobre el tema MAIN R2 existente, guardando únicamente ese archivo. No se publicará el tema LAB ni se tocará Conversaciones.

## Publicación del receptor — PASS

- Tema MAIN R2 `gid://shopify/OnlineStoreTheme/191953535175` publicado correctamente; commit Shopify `cc60765b49ef5b5308a54514b6dbd2c9f2f8e986`; sin archivos pendientes ni errores.
- Se modificó únicamente `assets/sds-tracking-preview.js`. SHA256 publicado: `4602625fd77965580b258120651f8d1c1a75c08bb2ae83d609b2ffe3493816e1`.
- Respaldo exacto previo: `r2-before-mail-01-sds-tracking-preview.js`.
- Verificación posterior: la función `consumeMailReference` y la llamada `performLookup(mailReference,true)` están en el asset publicado. El hash del fragmento se elimina antes de la consulta.
- SHA256 de sección, CSS y plantilla se mantuvieron idénticos a los valores de R2 verificados antes de la publicación. El layout no fue editado en este despliegue.
- Prueba Playwright móvil/escritorio de carga automática en ejecución en GitHub Actions; no enviar el correo real hasta cerrar este control.

## Browser certification — PASS

- Automatic email fragment lookup: GitHub Actions run 47914907508, PASS at 390px and 1440px.
- Existing production tracking regression suite: GitHub Actions run 47914907504, PASS for unknown real SDS, incident opening/resolution, approved styles and the email-link receiver at both viewport sizes.
- The only changed Shopify asset remains `assets/sds-tracking-preview.js`; no CSS, section, layout or page template changes.
- Actual transactional email still not sent. The next action requires operator confirmation of the control recipient on order #1003.
