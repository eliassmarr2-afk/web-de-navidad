# GLOBALIZACIÓN COMERCIAL — SDS-L01.16
30/11/2026 · **PLANTILLA COMPARTIDA VERIFICADA / DATOS EDITORIALES PREPARADOS / RENDER PÚBLICO PASS 3/3 / REVISIÓN VISUAL PENDIENTE.**
Alcance autorizado: globalizar landings, preservar R1, catálogo y funciones operativas; sin nuevas imágenes ni intervención de Protocol Data.

## Arquitectura vigente
Shopify b06xsm-bh.myshopify.com, tema MAIN Santa Del Sur | Migración R1, id 191487017159. Los cuatro productos ACTIVE tienen templateSuffix:null; templates/product.json contiene una única sección sds_main tipo sds-native-product. No se duplican archivos, plantillas ni datos del piloto. El registro global tiene videos, description, specifications, images, warehouse, reviews, questions; la disponibilidad pública se deriva del contenido admitido, el editor permite preparar los bloques sin contenido. Imágenes permanece reservado; reseñas sin fuente auténtica no muestran puntuación inventada ni tab público. Consultas de ejemplo del rollo no se copian a otros productos.

## Intervención
Solo seis metacampos PRODUCT de tipo json nuevos, esquema 1, con compareDigest:null en una operación metafieldsSet atómica. Sin errores. Fuentes: descripciones nativas existentes y composición de variantes ya configuradas; no se certificó manual físico ni se añadieron características no documentadas. No se alteró descripción nativa, precio, stock, SKU, título, variantes, recursos, publicación, plantilla, código del tema, ajustes operativos ni piloto. Sin theme_commit/theme_publish. Datos editoriales no son testimonios de compradores.
- Proyector 15549532307655: custom.sds_technical_specs 193136212771015 (8 filas: proyección multicolor, interior, soporte orientable, paredes/techos, alto 12 cm, largo 11 cm, cable 1 m, 220 V). custom.sds_faq 193136212738247 (5 preguntas). Galería existente 5 imágenes, 2 variantes.
- Tubos 15549973627079: custom.sds_technical_specs 193136212705479 (9 filas: 8 tubos/conjunto, 45 cm/tubo, 18 LED/tubo, 144 LED/conjunto, conexión entre conjuntos, 220–240 V CA, 50/60 Hz, 7 W/conjunto, lámparas no reemplazables). custom.sds_faq 193136212672711 (5 preguntas; ofertas 8/16/24). Galería existente 6 imágenes, 3 variantes.
- Árbol 15540665843911: custom.sds_technical_specs 193136212639943 (4 filas: tipo artificial, modelo canadiense, 150 cm, árbol individual sin adornos). custom.sds_faq 193136212607175 (3 preguntas). Galería existente 2 imágenes, una variante, precio 0, inventario 0, onlineStoreUrl:null; no se publica.
- Rollo 15540666695879: 4 imágenes existentes, 13 filas técnicas, 5 FAQ y 5 consultas ilustrativas; 2 variantes. Sin escrituras.
Los tres FAQ nuevos llevan contact.enabled:false y textos estándar del CTA. En R1 efectivo, contextual_support_ready se deriva de gate acotado al ID/handle del piloto y fuera del editor; no ampliarlo. Se detectó modificación previa del frente paralelo (sds_contextual_ready y assets de soporte); se preservó sin atribuir certificación operativa ni ejecutar el puerto.

## Evidencias y límites
Readback Admin: seis IDs coinciden, 21 filas técnicas nuevas, 13 FAQ nuevos, recursos principales 4/5/6/2, ocho variantes con precio, inventario y SKU iguales a la lectura previa; templateSuffix:null en 4/4. Public storefront antes: solo descripción en proyector/tubos. Después (qa=sds-l0116-post): 
- Rollo: videos, descripción, ficha técnica, depósito, preguntas; 13 filas, 5 FAQ, 5 ejemplos, footer y sticky presentes; CTA support en HTML (frente paralelo, no ejercitado).
- Proyector: descripción, ficha técnica, preguntas; 8 filas, 5 FAQ, 0 ejemplos del piloto, footer y sticky presentes, CTA disabled.
- Tubos: descripción, ficha técnica, preguntas; 9 filas, 5 FAQ, 0 ejemplos del piloto, footer y sticky presentes, CTA disabled.
- Árbol: verificación Admin únicamente. No URL pública. No se realizó interacción de navegador, formularios, checkout ni cotizaciones; no se declara certificación funcional ni aprobación visual de las nuevas fichas.
Observaciones preexistentes: combo del rollo conserva título/resumen histórico de mariposas pese a composición de ocho tubos; descripción del piloto servida como fallback nativo en HTML. No corregir fuera de alcance. Los multimedia específicos, reseñas auténticas y preguntas auténticas quedan pendientes de personalización; no copiar las referencias de otro producto. No borrar imágenes existentes.

## Siguiente frontera
Revisión visual de las nuevas fichas y SDS-L01.17 cierre de contrato estructural. Después página de consulta de envíos como frente separado. No tocar Protocol Data en este chat. No merge a main.
