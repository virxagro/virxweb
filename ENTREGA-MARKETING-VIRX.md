# Entrega de SEO, medición y edición de VIRX

## Informe previo al despliegue

| Área | Producción antes de los cambios | Preparado en pruebas |
| --- | --- | --- |
| Indexación | La raíz redirige con 308 a www.virx.com.ar. Robots y sitemap responden. La propiedad de Search Console y el envío del sitemap fueron confirmados por VIRX. | La portada, el blog, sus seis artículos y el aviso de privacidad responden con HTML renderizado, un H1, título, descripción, canonical y textos alternativos. |
| SEO y enlaces | El sitio ya publica metadatos individuales, tarjetas sociales, Organization y BlogPosting. El contenido editorial reside en código. | Product describe el pluviómetro sin precio, reseñas ni disponibilidad inventados. Los artículos agregan BreadcrumbList, enlaces relacionados y salida medible hacia el producto. |
| Medición | Las páginas de producción revisadas no cargaban GTM ni GA4. Google entrega el contenedor GTM-PC5LBR25, pero su script público inicial no contiene G-KXP9G2Y7NP. | Una sola carga de GTM tras aceptar analítica, una vista por cambio de ruta y los eventos de la tabla inferior. Se probó la revocación y el bloqueo para quien elige solo lo esencial. |
| Contacto | WhatsApp y correo son los canales vigentes. La web pública no tiene formulario. | Se mide la apertura de los canales y el clic al bloque comercial. La calculadora registra el primer uso por visita a la página y sus cifras quedan en el navegador. |
| Privacidad | La web no tenía aviso dedicado ni selector de analítica. | Aviso público, enlace en el pie y preferencia de analítica. La publicidad queda deshabilitada. |
| Edición | Seis artículos en el repositorio, con URLs ya publicadas. | Sanity Studio separado con campos editoriales, borradores, vista previa, SEO, autores, categorías, tablas, imágenes, videos enlazados y CTA. Exportación de los seis artículos. El sitio usa el contenido original hasta que se configure el proyecto editorial. |
| Rendimiento | Imágenes principales en WebP y fuentes locales. PageSpeed Insights devolvió HTTP 429 en la consulta de métricas de campo. | Se mantiene el diseño y se quitó Framer Motion de las tarjetas del blog. Next sirve las imágenes de contenido con carga diferida. LCP, INP y CLS de usuarios reales quedan pendientes de datos de campo. |

La auditoría técnica verifica rastreabilidad y HTML. El estado real de indexación de cada URL y la recepción en DebugView requieren acceso a las vistas administradas de Google.

Lighthouse móvil obtuvo 95 de rendimiento antes y 96 en pruebas. Accesibilidad y SEO dieron 100 en ambas mediciones. El LCP de laboratorio fue 2,1 s en producción y 2,57 s en pruebas, CLS fue 0 en ambas y el tiempo total de bloqueo pasó de 162 a 122 ms. Son mediciones de laboratorio bajo condiciones distintas. El tiempo total de bloqueo no sustituye el INP de usuarios reales.

## Verificación del despliegue

La versión `953b9da` está publicada. Las nueve páginas del sitemap respondieron y la revisión de 17 destinos internos no encontró enlaces rotos. En Chrome se observó una sola descarga de GTM-PC5LBR25 después de aceptar analítica y ninguna antes de aceptar ni después de volver a Solo esenciales. En `dataLayer` aparecieron vistas, contactos, clics en correo y WhatsApp y uso de la calculadora. En esa sesión no se observó ningún envío a Google Analytics. El navegador de trabajo no pudo abrir el panel administrativo de Google. Falta publicar la etiqueta de destino desde la cuenta de VIRX y verificar DebugView.

## Orden de activación

1. Publicar la web probada con el aviso y el contenedor de Analytics bajo consentimiento.
2. Configurar la etiqueta de Google y validar eventos en Tag Assistant y Analytics.
3. Vincular Sanity Studio al proyecto editorial de VIRX, importar los artículos y comprobar borradores, edición, redirecciones y sitemap antes de conectar el sitio de producción.
4. Revisar indexación y rendimiento real, incorporar fotos originales y publicar experiencias de campo con autorización.

## Eventos para Valentino

| Evento en Tag Manager | Evento en GA4 | Cuándo ocurre |
| --- | --- | --- |
| `virx_page_view` | `page_view` | Al aceptar analítica y en cada cambio de página. `page_type=article` distingue las visitas a artículos. |
| `whatsapp_click` | `whatsapp_click` | Al abrir WhatsApp. |
| `email_click` | `email_click` | Al abrir el cliente de correo. |
| `contact_click` | `contact_click` | Al pulsar un botón que lleva al bloque de contacto. |
| `product_click` | `product_click` | Al seguir el CTA comercial desde un artículo. |
| `savings_calculator_use` | `savings_calculator_use` | Al modificar por primera vez un valor válido de la calculadora en la página. |

Los parámetros incluyen `page_path` y, para enlaces, `contact_channel` y `contact_placement`. Para vistas se incluye `page_location`. Los mensajes y el contenido de la calculadora no se envían. El evento reservado para un futuro formulario es `form_submit_success`, que se mapearía a `generate_lead` después de una recepción confirmada. Si VIRX incorpora solicitudes de demostración, podrá agregarse su evento específico cuando esa función exista.

## Configuración de Google

En la cuenta empresarial `virxagro@gmail.com`, vincular una sola etiqueta de Google a `G-KXP9G2Y7NP` dentro de `GTM-PC5LBR25`. Activarla en Inicialización, con `send_page_view=false`, y desactivar en GA4 los cambios automáticos de página por historial. Crear un activador por evento de la tabla y mapear `virx_page_view` a `page_view`. Los eventos de GA4 deben respetar `analytics_storage` y las etiquetas publicitarias tienen que quedar pendientes. Probar Vista previa y DebugView con una sesión de pruebas que acepte analítica. Si se conserva la medición mejorada de enlaces salientes, utilizar los eventos propios de la tabla para las conversiones de contacto.

Para evitar acceso innecesario a infraestructura, los permisos de Analytics y GTM se asignan en la cuenta empresarial de Google, y los del blog, dentro del proyecto editorial. `virxagro@gmail.com` ya es la cuenta indicada por VIRX. Para una invitación individual adicional se necesita el correo de esa persona.

## Uso del panel editorial

1. En un proyecto dedicado de Sanity bajo la cuenta de VIRX, crear el dataset `production`. En `studio`, configurar `SANITY_STUDIO_PROJECT_ID` y `SANITY_STUDIO_DATASET`, ejecutar `npm ci` y compilar. Vía CLI autenticada importar `studio/contenido.ndjson` al dataset vacío y desplegar Studio.
2. Para enlazar la web, configurar `SANITY_PROJECT_ID` y `SANITY_DATASET` en Vercel. En un dataset privado, agregar `SANITY_READ_TOKEN` como secreto de servidor con permiso de lectura. Primero verificar el proyecto de pruebas y exportar un respaldo.
3. En **Artículos**, editar los existentes o crear otro, guardar como borrador y revisar la pestaña **Vista previa**. Para cambiar una URL, agregar el slug viejo a **URLs anteriores**. Al publicar, el sitio actualiza índice, artículo y sitemap mediante revalidación. La publicación o despublicación puede tardar hasta un ciclo de revalidación y la siguiente visita.
4. En un dataset privado, configurar `SANITY_STUDIO_PRIVATE_DATASET=true`, fijar una fecha futura y publicar el documento. El sitio excluye el artículo hasta esa hora. En un dataset público, reservar el documento como borrador hasta publicarlo. Studio bloquea la publicación con fecha futura mientras la configuración de dataset privado esté desactivada.
5. En **SEO · Portada** y **SEO · Blog**, publicar los títulos y metadescripciones. En la portada también se pueden editar los tres alt de imágenes de contenido principales. Los alt de portada e imágenes del cuerpo se editan desde cada artículo.
6. Los videos del artículo se muestran como enlaces a YouTube. Así la visita al artículo no carga el reproductor. Para sumar una experiencia real en la portada, publicar un artículo con material autorizado y marcar **Mostrar como experiencia en campo**.

El panel puede usar un proyecto separado del producto. Sanity Free ofrece los roles Administrator y Viewer. El rol Editor, los datasets privados y las funciones propias de programación dependen del plan. El sitio no contrata un plan ni crea cargos. Las campañas de Google Ads y Meta Ads quedan pendientes de sus respectivas cuentas. Falta el ID de Meta Pixel y decidir la activación publicitaria.

Studio compiló con una configuración de pruebas y su esquema pasó la validación sin errores. La auditoría final de npm no reportó vulnerabilidades en sus dependencias. La web se probó contra la exportación de los artículos mediante una respuesta editorial simulada. Se comprobó la lectura de títulos y alt, el sitemap y la redirección 308 de un slug anterior. Falta crear o vincular el proyecto Sanity bajo la cuenta de VIRX e importar el contenido allí.

Fuentes de configuración. [Consentimiento de Google](https://developers.google.com/tag-platform/security/guides/consent) · [Vistas de página de GA4](https://developers.google.com/analytics/devguides/collection/ga4/views) · [Planes de Sanity](https://www.sanity.io/pricing)
