# Documentación de archivos

Este documento describe los archivos más relevantes del proyecto y su propósito principal.

## Raíz del proyecto

- `README.md` – documentación principal del proyecto.
- `docker-compose.yml` – configuración de contenedores para despliegue local.
- `deployment_frequency.json` – archivo de métricas o estado de despliegue.
- `.Readme` – archivo legacy con referencia a una URL de despliegue.
- `package.json` – scripts generales del repositorio y dependencias base.

## Directorio `client/`

- `package.json` – dependencias y scripts del frontend Angular.
- `angular.json` – configuración del proyecto Angular.
- `nginx.conf` – configuración de Nginx para servir la UI.
- `src/` – código fuente del cliente.
  - `app/` – módulos, componentes, rutas y servicios.
  - `assets/` – imágenes y recursos.
  - `environments/` – configuración de entorno del Angular.

### Carpetas relevantes del frontend

- `src/app/components/` – componentes reutilizables como lista, menú, productos y formularios.
- `src/app/pages/` – vistas principales: home, productos, administración, error, logout.
- `src/app/core/` – guards, interceptors o lógica central.
- `src/app/layout/` – layouts visuales para páginas compartidas.
- `src/app/shared/` – utilidades compartidas y módulos reutilizables.

## Directorio `server/`

- `package.json` – dependencias y scripts del servidor.
- `.env` – variables de entorno del backend.
- `Dockerfile` – imagen del backend.
- `start.sh` – scripts de arranque del servicio.
- `src/` – código fuente del API.

### Carpetas relevantes del backend

- `src/app.js` – configuración general de Express y CORS.
- `src/index.js` – arranque principal de la aplicación.
- `src/config/variables.config.js` – carga y exportación de variables de entorno.
- `src/database/database.js` – conexión a PostgreSQL con Sequelize.
- `src/database/db.sql` – esquema y datos de prueba para PostgreSQL.
- `src/models/` – modelos ORM de `productos` y `categorias`.
- `src/controllers/` – lógica de negocio de CRUD y búsquedas.
- `src/routes/` – rutas de la API REST.

## Estructura de archivos clave

```text
server/src/
├── app.js
├── index.js
├── config/
│   └── variables.config.js
├── controllers/
│   └── productos.controllers.js
├── database/
│   ├── database.js
│   └── db.sql
├── models/
│   ├── categoria.js
│   └── productos.js
├── routes/
│   ├── index.routes.js
│   └── seguridad.routes.js
└── server.js
```

## Archivos de despliegue

- `nginx/default.conf` – configuración del reverse proxy para servicio web.
- `scripts/` – utilidades para despliegue o automatización.
- `scripts-deploy/` – archivos específicos para deployment.

## Convención recomendada

Para mantener el proyecto organizado, se recomienda:

- Mantener el backend bajo `server/src` y el frontend bajo `client/src`.
- Documentar cambios importantes en `README.md` y en los documentos dedicados de `docs/`.
- Evitar mezclar lógica de negocio con configuraciones de entorno.
- Usar los archivos de configuración como único punto para parámetros de despliegue.
