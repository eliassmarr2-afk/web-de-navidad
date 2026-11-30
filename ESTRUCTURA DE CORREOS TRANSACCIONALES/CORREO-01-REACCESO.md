# SDS-MAIL-01 — Respuesta y reacceso contextual
30/11/2026. **CANDIDATO COMERCIAL AISLADO / NO LIVE**. Prioridad: correo ya disparado por respuesta pública del operador, al que le falta acceso; no se añade un disparador de primer correo.

## Auditoría
Worker alojado support-reply-notification-worker V26 ACTIVE, hash reportado 9145ac499d708f5a78205c4f6cbc2868fc1ffcd7cdefa2becdec9dd743ae6ec1. Lectura efectiva: subject Nueva respuesta a tu consulta, textContent; sin renderCommercialEmail, htmlContent, emisión de recovery. No confundir número de deployment con revisión semántica del código. Construcción histórica 849acf0e565b365fff3dae075d4b255787650ccd en protocol-data-v2 contiene emisión recovery, configuración por sitio y ruta /recuperar-conversacion?ref=<id opaco> con código separado; no se certifica que esa rama sea producción ni que CHAT-02 sea elegible. No restaurar el worker histórico completo.

## Contrato visual
560 px, tablas de presentación, estilos inline, Arial/Helvetica por compatibilidad de correo, fondo #EDEDED, cabecera y pie #EAF1FA, marca textual #A72732 hasta admitir logo real, texto #24384E, divisorias #CDD9E8, acento #2479FF, CTA #175CC4 para contraste blanco. Respuesta de Soporte escapada, tarjeta producto con enlace canónico autorizado, CTA Volver a mi conversación, código personal separado cuando exista. Alternativa textContent completa. Sin scripts, formularios, imágenes remotas, píxeles ni UTM. Ejemplo visual no es correo real.

## Integración pendiente — NO ejecutar sin autorización
Reutilizar evento support_operator_public_reply y entrega vigente; no alterar cola, CRON, envío atómico, Vault, credenciales, reintentos ni eventos previos. Derivar producto y URL desde contexto persistido autorizado (no navegador); la tarjeta se omite si no hay producto válido. Derivar origin del portal desde configuración certificada, no de entrada pública. Solo entregar access tras emisión server-side y admisión contextual: ref UUID no bearer, código de un solo uso, expiresAt futuro. El renderer valida forma, no prueba autorización ni emite credenciales; no aceptar objeto construido por cliente. Si falta acceso, conservar aviso sin CTA o código falso. Verificar contrato RPC y elegibilidad CHAT-02, correspondencia del sitio/domino comercial y portal, vencimiento, uso único, correlación de aceptación Brevo y política de no tracking del enlace. Si el formato del portal vigente difiere, adaptar contrato tras readback. Mantener privacidad de notas internas y secretos; nunca imprimir código real en logs. No añadir nuevos envíos iniciales hasta acordar evento separado. No usar fixture como destinatario, no enviar HTML de ejemplo.

## Pruebas aisladas
- CTA y código válidos: PASS
- Texto alternativo: PASS
- Sin acceso: sin CTA ni código: PASS
- Escape HTML: PASS
- Expiración: PASS
- Origen inválido: PASS
- Código inválido: PASS
- Tarjeta producto: PASS
- Sin pixeles ni JS: PASS
Se ejecutaron pruebas puras sobre el renderer previo a guardar; no se certificó render de Gmail/Outlook, proveedor ni portal real. Vista previa estática utiliza un dominio .invalid y código sintético, no credenciales.
