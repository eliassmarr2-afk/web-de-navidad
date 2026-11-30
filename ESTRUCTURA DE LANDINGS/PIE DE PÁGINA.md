# PIE DE PÁGINA — SDS-L01.15
30/11/2026 · **APROBADO VISUALMENTE / LIVE / REUTILIZABLE.**
El operador, tras revisar la landing estabilizada, confirmó: «El diseño quedó PERFECTO Y APROBADO. Felicitaciones.»

## Contrato vigente
- Alcance: únicamente fichas de producto SDS R1, tema MAIN 191487017159; no reemplazar los footers de otros tipos de página. layout/theme.liquid ya excluye footer-group en productos, por lo que no se modifica.
- Una instancia compartida dentro de .sds-commercial-content, después de Preguntas y antes de data-sds-commercial-spacer. No crear tab, sticky, router, formulario ni scripts adicionales. Conservar reserva inferior del dock y navegación comercial.
- Fondo pastel #EAF1FA, texto #24384E, divisorias #CDD9E8, texto de enlaces #374D65, secundario #53677E, iconos #42688E y flechas #7490AD. Manrope heredada, ancho completo del shell (máximo 480 px en diseño R1), gutters existentes 28/22 px, sin tarjetas redondeadas.
- Identidad centrada: selector footer_logo, fallback settings.logo y, si no hay imagen configurada, nombre comercial rojo #A72732 de 20 px peso 800. No inventar logotipo. Texto institucional de 12 px debajo.
- Dos columnas iguales de beneficios: Envíos nacionales / Envíos a domicilio y Compra segura / Protección de tus datos. Iconos SVG de 26 px, títulos 13 px y subtítulos 11 px.
- Atención al cliente: Estado de mi compra, Contacto y soporte, Condiciones de envío, Cambios y devoluciones. Filas de mínimo 44 px, flecha discreta, texto 13 px, foco visible. Reutilizar rutas existentes.
- Información legal: Política de privacidad y Términos y condiciones. Usar objetos Shopify de políticas reales; sin destino válido mostrar Próximamente sin enlace ficticio. Cierre centrado © año dinámico + marca y Argentina.
- 19 ajustes de sección para logotipo, colores y textos. Preservar ajustes actuales de producto, ofertas y catálogo.

## Destinos y admisión
- Estado de mi compra: si custom.sds_tracking_ready es boolean true y pages['seguimiento'].url existe, enlazar esa página; en caso contrario, abrir slide tracking-info existente con aviso Próximamente. No habilitar servicio de rastreo por aprobar diseño.
- Contacto y soporte: pages['soporte'] con fallback pages['contact']; si falta URL, texto no interactivo.
- Condiciones de envío y Cambios y devoluciones: data-sds-open-screen delivery y returns con aria-controls de slides existentes. No modificar sus contratos.
- Privacidad y términos: shop.privacy_policy.url / shop.terms_of_service.url. No crear políticas ni prometer cumplimiento jurídico por el diseño.

## Implementación y evidencias
Archivos: assets/sds-product-footer.css, snippets/sds-product-footer.liquid, sections/sds-native-product.liquid. Commit Shopify c8b23c3e75c45f579d44c6d46e7ec46c986ea369, publicación autorizada exactamente de esos tres archivos, published:true, pending:[], userErrors:[], rejectedReason:null.
Lectura pública posterior confirmó footer en rollo LED 50M, proyector y tubos LED; seguimiento Próximamente, soporte /pages/soporte, privacidad /policies/privacy-policy, términos Próximamente. El árbol canadiense comparte plantilla pero no tiene URL pública confirmada. Logo auténtico pendiente de selección; wordmark textual vigente. Captura de herramienta no entregó imagen inspeccionable; aceptación visual del operador registrada, no certificación técnica independiente del gesto o de los destinos.
SDS-L01.15-R1 conservó el footer en la lectura pública posterior. Ver ESTABILIZACIÓN COMERCIAL.md.
Sin cambios de catálogo, Protocol Data, Logística, Brevo, metacampos de habilitación ni tema aislado WORK. Sin merge a main.
