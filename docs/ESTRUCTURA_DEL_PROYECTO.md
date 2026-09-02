# Estructura del proyecto

Este proyecto está organizado en dos grandes capas: frontend y backend, conectadas por una API REST.

## 1. Capa frontend (`client/`)

La parte visual está construida con Angular y está orientada a la gestión de productos e inventario.

### Responsabilidades principales

- Presentación de tablas, formularios y vistas.
- Navegación entre pantallas.
- Consumir endpoints del backend.
- Validación y manejo de formularios.
- Interacción con componentes reutilizables.

### Estructura típica

```text
client/src/app/
├── components/
│   ├── lista-productos/
│   ├── agregar-producto/
│   ├── modificar-producto/
│   ├── menu/
│   └── carousel/
├── pages/
│   ├── home/
│   ├── productos/
│   ├── descripcion/
│   ├── admin/
│   ├── logout/
│   ├── failed/
│   ├── denied/
│   └── cas-err/
├── core/
├── layout/
├── shared/
├── utils/
├── app-routing.module.ts
├── app.module.ts
├── app.component.ts
├── app.component.html
└── app.component.css
```

## 2. Capa backend (`server/`)

El motor del servicio se basa en Express para la API y Sequelize para acceso a PostgreSQL.

### Responsabilidades principales

- Exponer endpoints REST.
- Procesar lógica de CRUD para productos.
- Validar parámetros entrantes.
- Conectarse a la base de datos.
- Responder con JSON estandarizado.

### Flujo de trabajo

```text
Request HTTP
   ↓
routes/index.routes.js
   ↓
controllers/productos.controllers.js
   ↓
models/productos.js
   ↓
PostgreSQL (Sequelize)
   ↓
Response JSON
```

## 3. Base de datos

La capa de persistencia usa PostgreSQL con Sequelize.

### Entidades principales

- `productos`: almacena información del inventario.
- `categorias`: agrupa productos por categoría.

### Archivos relevantes

- `server/src/database/database.js` – configuración de conexión.
- `server/src/database/db.sql` – estructura y datos de ejemplo.
- `server/src/models/*.js` – modelos de ORM.

## 4. Rutas principales

El router base del backend se define en `server/src/routes/index.routes.js`.

### Convenciones actuales

- Base: `/apiv4`
- Módulo de productos: `/apiv4/productos`
- Búsquedas: `/apiv4/filtrado/:data`
- Información del servicio: `/apiv4/info`

## 5. Configuración de despliegue

El proyecto contempla despliegue con:

- Docker Compose
- Nginx
- backend Node.js
- frontend Angular

Esto permite separar la UI, la API y las capas de infraestructura de manera ordenada.

## 6. Patrones del proyecto

### Separación de responsabilidades

- Frontend: experiencia de usuario e interacción.
- Backend: lógica de negocio y persistencia.
- Base de datos: almacenamiento central.
- Configuración: variables de entorno y contenedores.

### Recomendación de mantenimiento

- Mantener servicios desacoplados.
- Centralizar variables de entorno.
- Documentar cambios de API.
- Revisar la capa de seguridad antes de producción.
