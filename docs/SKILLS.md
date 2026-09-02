# Skills del proyecto

Este documento describe las capacidades funcionales y técnicas del proyecto para facilitar su mantenimiento, extensión y uso con herramientas de IA o equipos de desarrollo.

## 1. Skill principal: gestión de inventario

El sistema permite gestionar un inventario de productos con operaciones CRUD básicas:

- Crear productos
- Consultar productos por lista general
- Consultar por ID o por código
- Buscar por nombre o patrón
- Actualizar información
- Alternar entre activo e inactivo

## 2. Skill de frontend

### Capacidades

- Navegación entre páginas con Angular Router
- Componentes reutilizables para lista, formulario y detalle de producto
- UI construida con Angular Material y Bootstrap
- Interacción con APIs REST
- Manejo de estados visuales (éxito, error, carga, vacío)

### Archivos principales

- `client/src/app/app-routing.module.ts`
- `client/src/app/components/`
- `client/src/app/pages/`

## 3. Skill de backend

### Capacidades

- API REST con Express
- Endpoints para CRUD de productos
- Búsqueda filtrada por nombre
- Conexión a PostgreSQL
- Manejo de respuestas JSON y codes HTTP
- Configuración mediante variables de entorno

### Archivos principales

- `server/src/app.js`
- `server/src/routes/index.routes.js`
- `server/src/controllers/productos.controllers.js`

## 4. Skill de persistencia

### Base de datos

- PostgreSQL como motor principal
- Sequelize como ORM
- Modelos para productos y categorías
- Datos iniciales y esquema definidos en `server/src/database/db.sql`

## 5. Skill de despliegue

### Capacidades

- Automatización con Docker Compose
- Configuración de servicio backend
- Servidor web con Nginx
- Preparación para despliegue local o cloud

### Archivos relevantes

- `docker-compose.yml`
- `nginx/default.conf`
- `server/Dockerfile`
- `client/Dockerfile`

## 6. Skill de seguridad

### Actualmente implementada

- CORS habilitado
- Cookies y JWT para autenticación o sesiones
- Variables de entorno para credenciales y secretos

### Recomendaciones

- Revisar hardcoded secrets y credenciales antes de producción.
- Evitar abrir CORS a dominios no autorizados.
- Usar entorno de despliegue con variables seguras y gestión de secretos.

## 7. Skill de observabilidad y mantenimiento

### Elementos presentes

- Métricas de despliegue en `deployment_frequency.json`
- Scripts de automatización y despliegue en `scripts/` y `scripts-deploy/`
- Registros de estructura y apoyo para deployment

## 8. Resumen operativo

El proyecto combina las siguientes competencias:

- CRUD de inventario
- Frontend Angular
- API REST en Node
- Base de datos relacional with PostgreSQL
- CI/CD y despliegue con contenedores
- Manejo de eventos de UI y API
- Infraestructura orientada al servicio

## 9. Recomendación para IA o colaboradores

Cuando se trabaje en este proyecto, es útil considerar estas capas:

1. Frontend: componentes y rutas.
2. Backend: controladores y endpoints.
3. Modelo: referencias de Sequelize y SQL.
4. Infraestructura: Docker, Nginx y variables de entorno.
5. Mantenimiento: documentación y pruebas.
