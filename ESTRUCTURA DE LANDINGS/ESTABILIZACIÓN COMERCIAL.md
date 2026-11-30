# ESTABILIZACIÓN COMERCIAL — SDS-L01.15-R1
30/11/2026 · **LIVE / APROBACIÓN VISUAL DEL OPERADOR / CIERRE ESTRUCTURAL DEL PILOTO.**
El operador confirmó «El diseño quedó PERFECTO Y APROBADO. Felicitaciones.» después de acceder a la landing pública estabilizada. Esto no certifica puertos ni pruebas automatizadas de navegador.

## Causa raíz y norma vigente
La auditoría de R1 MAIN 191487017159 y HTML público confirmó que no se habían eliminado los componentes: badge, rating y ejemplos dependían de metacampos vacíos, modo editor o parámetro de preview; el sticky dependía del porcentaje de longitud total, desplazable al agregar contenido. Separar construcción visual, admisión de contenido comercial y habilitación operativa. No reintroducir dependencias de editor para componentes públicos aprobados. No convertir ejemplos o datos ausentes en afirmaciones de ventas, puntuaciones o consultas reales.

## Correcciones
- Rail superior: badge configurado en custom.sds_product_badge si existe; fallback visible DESTACADO. MAS VENDIDO solo con evidencia comercial. Valoración desde reviews.rating cuando exista; de lo contrario cinco estrellas verdes delineadas y texto Sin valoraciones, sin puntuación numérica ficticia. Se elimina dependencia JS del parámetro sds_preview para estos indicadores. Mantener categoría, diseño responsive y título nativo.
- Preguntas: conservar FAQ cinco entradas y CTA público deshabilitado. Subbloque R3 visible en piloto sin configuración custom.sds_user_questions, con título Consultas de ejemplo y aviso explícito de que nombres, fechas y consultas son ficticios; respuesta temporal marcada (ejemplo). Conservar diseño R3. Si hay configuración auténtica admitida, usar Otros usuarios preguntaron (o título configurado). No copiar ejemplos específicos del rollo a otros productos. No habilitar consultas reales.
- Sticky: conservar un único controlador. showChat se calcula cuando el comienzo de [data-sds-commercial-content] llega a la mitad de la altura visible del scroll owner (wrapper en desktop, ventana en móvil); fallback 50% si no existe el ancla. Dock visible si progress>=.30 o showChat. Mantener estado hidden/inert antes del umbral, reserva inferior, router y compra. Subtítulo público verde «Consultas sobre productos»; «Tiempo de espera: 3 minutos (ensayo)» solo en editor hasta contar con evidencia y autorización. Sin promesa temporal pública.
- Footer y demás componentes no se reconstruyen ni se eliminan.

## Evidencias y reconciliación
Construcción guardada 70eea3a3c95ead8ebc4d4716fe91c6f4ad126da0, cuatro archivos awaitingPublish: assets/sds-product-r1.css, assets/sds-product.js, sections/sds-native-product.liquid, snippets/sds-product-user-questions.liquid. Operador autorizó publicación de esos cuatro. En preflight posterior, Shopify informó versión 8f4a90bc05f2e6e3cf75121dc48ae2397699b408 y awaitingPublish=[], pending=[], pushErrors=[]; se detuvo nueva publicación. Origen del avance de versión no atribuido; reconciliar con frente paralelo antes de nuevas escrituras.
Lectura pública qa=sds-l0115-r1-check: badge DESTACADO, Sin valoraciones, cinco entradas de ejemplo identificadas, cinco FAQ originales, CTA disabled, sticky y subtítulo presentes en HTML inicial (hidden/inert antes de scroll), footer presente. Captura de herramienta sin imagen inspeccionable. Operador otorgó aprobación visual posterior; no se realizó prueba automatizada independiente del sticky ni de interacción. No ejecutar nueva publicación por inferencia.

## Control de regresión obligatorio para próximos cambios
1. Leer R1 efectivo, reconciliar commit y estado awaitingPublish completo; no descartar cambios de terceros ni publicar fuera del alcance autorizado.
2. Preservar rail superior, galería y ofertas propias, navegación, videos, descripción modular, ficha, depósito, reseñas, FAQ y subbloque Q&A, sticky, rastreo y footer según datos/admisión aplicables.
3. Verificar HTML servido y, para cambios visuales/dinámicos, navegador móvil y desktop con scroll, apertura/cierre y navegación; si no hay prueba disponible registrar límite, no inventar PASS.
4. Registrar aprobación visual, versiones y decisiones; no equiparar aprobación comercial a certificación operativa.
5. Mantener datos específicos de cada producto y evitar contenido ficticio presentado como auténtico. Sin carga de nuevas imágenes en la globalización inicial, sin borrar recursos existentes.

## Siguiente frontera
SDS-L01.16 — Globalización comercial: verificar plantilla compartida y render de productos restantes, preparar estructuras sin duplicar Liquid/CSS ni transferir textos o recursos incorrectos. El árbol canadiense no tiene URL pública confirmada. No modificar stock, precio, variante, SKU, publicación del catálogo ni Protocol Data sin autorización independiente. Siguiente frente separado: página de consulta de envíos. Reseñas conserva diseño aprobado y estado pendiente de datos auténticos.
