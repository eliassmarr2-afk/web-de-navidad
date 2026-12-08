# SDS-PDP-R3-UX-01 a UX-04 — Cierre de aceptación MANDO
Fecha: 08/12/2026 (Argentina). Tema Shopify MAIN 191953535175, Santa Del Sur | R2 · Desarrollo comercial. Alcance: landings que usan la sección universal. MANDO autorizó e implementó manualmente los cambios y confirmó su funcionamiento; cierre funcional declarado por MANDO, no certificación independiente de cada circuito. El asistente entregó reemplazos localizados y realizó lecturas Admin GraphQL; no ejecutó escritura ni publicación del tema en este tramo. Theme Bash había sido limitado temporalmente.

## UX-01 — Consultas
Skeleton de disponibilidad mínimo 4 s, extendido si la respuesta demora más; la solicitud original se inicia sin demora. Reapertura ya comprobada sin espera nueva. CSS respeta movimiento reducido. Botón Ir a Soporte eliminado. Subtítulo sticky Tiempo de espera: 3 minutos (estimación, no SLA medido). MANDO aprobó. Readback: skeleton, ausencia de enlace y subtítulo confirmados; el feedback de éxito inicial «Un operador revisará tu caso pronto.» aún figura en JS. Reconciliar antes de declarar conformidad total del código. No tocar el texto de confirmación del chat.

## UX-02 — Comercial
Política embebida de 15 días desde compra, fotos/videos para evaluar daños, defectos o diferencias, sin excluir arrepentimiento ni garantía legal. El texto conserva plazo legal de 10 días desde entrega o contrato, lo posterior. Política oficial de Shopify separada aún por sincronizar; no se certificó cumplimiento legal integral. Fila Pagos seguros con subtítulo verde «Pagá con Mercado Pago sin darnos los datos de tu tarjeta»; slide intacto. Afirmación depende de procesamiento directo de tarjeta por Mercado Pago, pendiente verificar. Retiro de fila recordatorio y separador aprobado por MANDO; el readback aún devuelve purchase-reminder-entry. Slide aislado conservado, desarrollo diferido. Skeleton logístico mínimo 3 s mientras consulta real corre sin demora, destino/precio/fecha; estado vacío normal, elección de localidad y reintento preservados por diseño. Se retiró texto «Seguimiento online próximamente» de la fila; slide y guardia de disponibilidad conservados. MANDO confirmó funcionamiento.

## UX-03 — Checkout directo
Formulario nativo product con return_to: '/checkout'; omite pantalla de carrito, no borra el carrito existente. Variante y cantidad preservadas; validación de oferta disponible permanece. MANDO confirmó implementación. Pendiente prueba independiente AddToCart/InitiateCheckout en Meta, sin atribuir PASS al tracking posterior al cambio.

## UX-04 — Sticky
Retiro de fila logística y cuotas exclusivamente del sticky. Precio unitario y acceso de consultas conservados. Botón mínimo 48 px, fondo completo #2479FF sin inset, radio 4 px; overlay #1764D9 cubre superficie con scaleX, 0–80% en 240 ms y resto hasta 4 s, sin espera artificial ni representación de progreso real. Clase is-checkout-loading solo en submit válido según guardia existente; pageshow restablece. Movimiento reducido: estado estático 80%. Navegación nativa puede interrumpir el efecto. MANDO confirmó todo implementado perfectamente; no se ejecutó suite automatizada adicional.

## Readback Admin GraphQL MAIN (08/12/2026)
| Archivo | MD5 reportado | Evidencia |
|---|---|---|
| assets/sds-contextual-support.js | 752dd7b4408c1722854964b3ac0ff918 | skeleton presente; feedback anterior aún presente |
| assets/sds-product-r1.css | bb46510537316a88fb87aa1d1ba1562a | skeleton y animación/48 px presentes |
| assets/sds-product.js | 32b8d75ecea4022d0cde1c3c1d32c658 | activación clase checkout presente |
| assets/sds-shipping-browser.js | 3cb461f090eb7f8cdb602fc8a2d84542 | skeleton y mínimo 3 s presentes |
| assets/sds-shipping-card.css | 2976609416423bfe77345f70ac5887f7 | shimmer presente |
| sections/sds-native-product.liquid | d096f426a488f9a8471969fbe69bc804 | checkout, subtítulo; sin fila envío/cuotas sticky |
| snippets/sds-commercial-rows.liquid | aab2f50ced18652c635b0cd0576063e8 | subtítulo pago presente; recordatorio aún presente |
| snippets/sds-commercial-screens.liquid | 08f7f58c3cb9d0fc55437f0db4c9f451 | política presente, enlace soporte ausente |
| snippets/sds-tracking-info.liquid | c48615c7ff7803657b3c2d887ad8be4d | texto provisional ausente, slide presente |

Los hashes son identificadores reportados por Shopify, no un snapshot del código en GitHub. Dos discrepancias de readback pendientes, sin inferir cache ni causa. No se intervino backend, permisos, secretos, tarifas, Brevo, Web Push ni Cron. No se realizó compra real ni nueva emisión de eventos desde esta auditoría. Reversión: restaurar solo los bloques UX afectados desde historial del editor Shopify, preservando ediciones manuales y return_to aprobado si la reversión es de UX-04. No restaurar el tema completo. Registro documental, no despliegue ni sincronización de código ejecutable.
