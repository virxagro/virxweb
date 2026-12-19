# VIRX Editorial

Sanity Studio se despliega de forma separada a la web y usa el acceso de miembros del proyecto. Usá `virxagro@gmail.com` para administrar el proyecto de VIRX.

Para instalar las dependencias de Studio, usá Node.js 24.15 o una versión compatible más reciente.

## Preparar el proyecto

1. Crear el proyecto y un dataset vacío. Configurar `SANITY_STUDIO_PROJECT_ID` y `SANITY_STUDIO_DATASET` en `studio/.env.local`. Usar `SANITY_STUDIO_PRIVATE_DATASET=true` únicamente con un dataset privado.
2. Desde `studio`, ejecutar `npm ci` e iniciar sesión con `npx sanity login`. Importar los seis artículos con `npx sanity dataset import contenido.ndjson production`, usando el nombre real de tu dataset.
3. Ejecutar `npm run dev` y verificar los artículos en Studio. Usar **Vista previa** para ver texto, imágenes y fragmento SEO. Después, ejecutar `npm run deploy`.
4. En el proyecto web de Vercel, configurar `SANITY_PROJECT_ID`, `SANITY_DATASET` y, para un dataset privado, una variable secreta `SANITY_READ_TOKEN` con acceso de lectura. Probar primero en un entorno de prueba. La web consulta únicamente la perspectiva publicada.

El archivo de importación preserva las URLs y el texto de los artículos actuales. Para regenerarlo desde el repositorio, ejecutar `node studio/export-content.mjs` desde la raíz. Usar esta exportación únicamente para una inicialización o migración revisada.

Los pasos de publicación, SEO, programación y redirecciones están en [Entrega de marketing de VIRX](../ENTREGA-MARKETING-VIRX.md).
