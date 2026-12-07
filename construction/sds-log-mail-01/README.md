# SDS-LOG-MAIL-01 — Shopify email-link receiver

This branch carries the storefront half of the logistics email access flow.

- `shopify/assets/sds-tracking-preview.js`: validates the canonical `#sds=...` fragment, removes it from the visible URL using `history.replaceState`, then calls the existing public tracking adapter once. Manual ID search, styles, layout, API endpoint, and polling remain unchanged.
- No query-string token, localStorage, sessionStorage, OTP, customer session, or new endpoint.
- The SDS value is a bearer credential already accepted by the public tracking service; do not share it. Revocation is controlled by the canonical SDS reference, not by a second token registry.
- `fragment.test.mjs`: 4/4 parser and cleanup tests passed.
- `email-link-browser.test.mjs`: browser proof for the published page, mobile and desktop, after the updated asset is published. This test is intentionally not wired into CI until the asset is published, so it does not fail against the current pre-release theme.
- The email template and server-side event/worker design are documented in the companion repository [protocol-data-v2](https://github.com/eliassmarr2-afk/protocol-data-v2/tree/construction/sds-log-mail-01/construction/sds-log-mail-01).

**Release order:** deploy database migration and logistics worker V47; publish only this one JavaScript asset into the existing R2 theme; test one email and the real click; enable new-order event creation only after acceptance. No Conversations code, assets, backend, or Brevo integration are modified.
