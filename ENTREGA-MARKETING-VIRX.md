# Entrega de marketing y edición de VIRX

## Producción

- [Web pública](https://www.virx.com.ar/) y [blog](https://www.virx.com.ar/blog).
- [Panel VIRX Editorial](https://virx-editorial.sanity.studio/). Ingresar con Google como **virxagro@gmail.com**.
- [Analytics, propiedad VIRX](https://analytics.google.com/analytics/web/#/a421617264p571089922/reports/intelligenthome).
- [Tag Manager, versión publicada](https://tagmanager.google.com/?authuser=1#/versions/accounts/6438479110/containers/328198843/versions/2).
- [Search Console](https://search.google.com/search-console?resource_id=sc-domain%3Avirx.com.ar) y [sitemap](https://www.virx.com.ar/sitemap.xml).
- [Meta Events Manager](https://business.facebook.com/events_manager2/list/pixel/1480280406928147).

## Qué cambió

| Área | Antes | Actualización |
| --- | --- | --- |
| Edición | Seis artículos publicados desde el repositorio. | Los seis se importaron a Sanity. El equipo puede gestionar borradores, artículos, categorías, imágenes, URLs, SEO y textos alternativos desde el panel. |
| Medición | GTM recibía señales del sitio tras aceptar analítica. | La versión 2 publica GA4 en **G-NDD0FRNHHW** mediante **GTM-PC5LBR25**. La medición mejorada del flujo se desactivó. Meta usa **1480280406928147** bajo consentimiento de marketing. |
| Privacidad | Selector de analítica y aviso de privacidad. | Opciones independientes de analítica y marketing, elección de solo esenciales y cambio posterior desde el pie. |
| Blog y SEO | Sitemap, robots, metadatos, datos estructurados y enlaces relacionados. | Navegación por categoría, minutos de lectura, fechas de publicación y actualización, enlaces para compartir y SEO editable. Sitemap y URLs se actualizan mediante revalidación. |
| Contacto | WhatsApp y correo. | Se mide la interacción con contactos y cotizaciones. La calculadora distingue uso y cálculo válido. |

## Publicar desde el panel

1. Abrí **Artículos** y elegí un artículo o creá un borrador. Cargá el título, categoría, autor, contenido y metadescripción. Describí la portada y las imágenes del cuerpo.
2. Revisá **Vista previa**. Si ya existe una versión pública, el panel ofrece un enlace para abrirla. Si cambiás una URL, conservá el slug previo en **URLs anteriores** para mantener la redirección.
3. Publicá con **Publicar**. Para retirar un artículo, usá **Despublicar** desde el menú de acciones. El próximo ciclo de revalidación actualiza la web y el sitemap.
4. Para agendar un artículo, elegí **Publicación → Programar borrador** y dejalo como borrador. Podés ver y cancelar la programación desde **Calendario editorial**. El flujo revisa la cola cada 15 minutos y publica la última versión guardada. GitHub puede demorar una ejecución. Si desactiva el flujo por inactividad del repositorio, reactivarlo en [Actions](https://github.com/virxagro/virxweb/actions).
5. Usá **Categorías** para gestionar los nombres. En **SEO · Portada** y **SEO · Blog** podés publicar títulos y metadescripciones. La portada también permite editar el texto alternativo de sus tres imágenes principales.
6. Para incorporar una experiencia a la portada, publicá un artículo con contenido propio y permiso de uso, y marcá **Mostrar como experiencia en campo**. Se pueden sumar fotos de Valentino y Bautista Ottaviano, instalaciones, fabricación y testimonios cuando estén disponibles.

## Eventos

| Plataforma | Evento | Cuándo ocurre |
| --- | --- | --- |
| GA4 | `page_view` | Una vista por navegación de página. En GTM la señal se llama `virx_page_view`. |
| GA4 | `view_item` | El encabezado del pluviómetro entra en pantalla. |
| GA4 | `whatsapp_click`, `email_click`, `contact_click`, `product_click` | Interacción con un canal o destino identificado. |
| GA4 | `quote_request_click`, `cta_click` | Inicio de consulta de precio o clic comercial. |
| GA4 | `calculator_use`, `calculator_complete` | Primer cambio de valor numérico y primer cálculo válido confirmado al salir del campo. |
| GA4 | `article_read` | Al menos 30 segundos con la pestaña visible y 60 % del cuerpo recorrido. |
| GA4 | `scroll_50`, `scroll_90` | Profundidad de scroll por página. |
| Meta | `PageView`, `ViewContent`, `Contact`, `ArticleRead` | Vista, producto, clic comercial a WhatsApp y lectura de artículo. |

Los clics comerciales indican intención. La web deriva a WhatsApp o correo y no genera `generate_lead` ni `Lead`. La medición de una consulta enviada requiere confirmación de recepción. Los eventos propios omiten nombres, teléfonos, correos, mensajes y valores ingresados en la calculadora. Se registran ruta, tipo de página, artículo, categoría y ubicación del botón cuando corresponde.

## Comprobación de métricas

- En [Analytics](https://analytics.google.com/analytics/web/#/a421617264p571089922/reports/intelligenthome), abrir **Informes → En tiempo real**. Para depurar, abrir **Administrar → DebugView** con Tag Assistant asociado a la misma sesión.
- En [Tag Manager](https://tagmanager.google.com/?authuser=1#/container/accounts/6438479110/containers/328198843/workspaces/3), abrir **Vista previa**, indicar la URL pública y aceptar analítica. Buscar `virx_page_view` y revisar etiquetas, activadores y el estado de `analytics_storage`.
- En [Meta Events Manager](https://business.facebook.com/events_manager2/list/pixel/1480280406928147), elegir **Probar eventos**, abrir el sitio desde ese flujo y aceptar marketing. Revisar `PageView` y `ViewContent`. Las pruebas de clic comercial deben usar un entorno que intercepte la telemetría o el canal de pruebas de la plataforma.
- En [Search Console](https://search.google.com/search-console?resource_id=sc-domain%3Avirx.com.ar), revisar **Sitemaps**, **Indexación → Páginas** y **Métricas web principales**. El estado de indexación y los Core Web Vitals de usuarios reales dependen de los datos de Google.

## Verificación efectuada

- TypeScript, ESLint, compilación de Next y despliegue de Studio superados. Pruebas de navegador a 390 y 1440 px cubrieron consentimiento por separado, navegación sin vistas duplicadas, calculadora y lectura del blog.
- Tag Assistant activó una visita y una vista de producto. **DebugView recibió un `page_view` y un `view_item`**. El filtro activo **VIRX DebugView** excluye el tráfico de depuración de los informes normales. Quedaron registradas cinco dimensiones de eventos para artículos y contactos. Los clics de intención se consultan como eventos.
- El SDK de Meta cargó el Pixel correcto y procesó los eventos en el navegador bajo consentimiento. La prueba aislada no observó una solicitud de medición a Meta. El Administrador de eventos pidió iniciar sesión. La verificación pendiente es abrir ese Pixel con una cuenta que tenga acceso, revisar **Probar eventos** y comprobar permisos de tráfico del dominio si sigue sin recibir vistas.
- El calendario respondió con éxito en [GitHub Actions](https://github.com/virxagro/virxweb/actions/runs/50939844687) con la cola vacía. Se comprobó la transacción de publicación con un borrador simulado. También se creó, editó y retiró un borrador temporal autenticado. Su URL respondió 404 y el borrador quedó fuera del API público y del sitemap.
- Las nueve URLs del sitemap público respondieron con título, descripción, H1 único, canonical e imagen Open Graph. Revisión de robots.txt y de una ruta inexistente con HTTP 404. Search Console leyó el sitemap canónico como **Correcto** y descubrió nueve páginas. El resumen de Google mostró seis páginas indexadas y dos sin indexar en su último período procesado. Core Web Vitals figuraba sin datos.
- Comparación HTTP en la misma conexión. La portada pasó de 95.344 a 95.501 bytes y el blog de 49.969 a 53.738 bytes. Estas medidas son de HTML y dependen de la respuesta. Search Console todavía no ofrece una comparación de rendimiento para usuarios reales.

## Mantenimiento y reversión

La web usa Vercel con integración de GitHub y el panel se aloja en Sanity. Los eventos de Google se pueden revertir con **Versiones** en GTM. El código anterior está en el commit `fdf541b` y puede recuperarse desde Vercel mediante la promoción de su despliegue. Sanity conserva su contenido y el historial de cambios está sujeto a su plan. Recuperar la web o el contenedor no revierte cambios editoriales.

[Consentimiento de Google](https://developers.google.com/tag-platform/security/guides/consent) · [Vistas de página de GA4](https://developers.google.com/analytics/devguides/collection/ga4/views) · [Planes de Sanity](https://www.sanity.io/pricing) · [Calendario y límites de GitHub Actions](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#schedule)
