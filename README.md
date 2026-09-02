# CRUD Angular

Aplicación full-stack para gestión de inventario y productos con frontend en Angular y backend en Node.js + Express + PostgreSQL.

## Descripción general

Este proyecto permite:

- Listar productos de inventario.
- Crear, editar y eliminar productos.
- Buscar productos por nombre o código.
- Cambiar el estado de un producto entre activo e inactivo.
- Exponer una API REST documentada por rutas y endpoints.
- Servir la capa frontend y backend con una estructura preparada para despliegue local o en contenedores.

## Stack tecnológico

- Frontend: Angular 17
- Styling: Bootstrap + Angular Material
- Backend: Node.js + Express
- Base de datos: PostgreSQL
- ORM: Sequelize
- Seguridad: JWT y cookies
- Deployment: Docker, Docker Compose y Nginx
- Testing: Jest para API y Karma/Jasmine para frontend

## Estructura principal del repositorio

```text
crud-angular/
├── .github/
├── .qodo/
├── client/
│   ├── src/
│   ├── angular.json
│   ├── package.json
│   ├── Dockerfile
│   └── nginx.conf
├── docs/
│   ├── ARCHIVOS.md
│   ├── ESTRUCTURA_DEL_PROYECTO.md
│   └── SKILLS.md
├── nginx/
├── scripts/
├── scripts-deploy/
├── server/
│   ├── src/
│   ├── .env
│   ├── Dockerfile
│   ├── package.json
│   └── start.sh
├── .Readme
├── docker-compose.yml
├── deployment_frequency.json
├── package-lock.json
├── package.json
└── README.md
```

## Requisitos

- Node.js 18+
- npm o yarn
- PostgreSQL
- Docker y Docker Compose (opcional)

## Configuración del entorno

### Backend

1. Ingresa a `server/`.
2. Crea o ajusta el archivo `.env` con las variables de conexión a PostgreSQL.
3. Asegúrate de definir:

```env
DB_USER=tu_usuario
DB_SERVER=localhost
DB_PASSWORD=tu_password
DB_NAME=db_store
DB_PORT=5432
JWT_SECRET=tu_secret
JWT_EXPIRES_IN=7d
```

### Frontend

1. Entra a `client/`.
2. Instala dependencias:

```bash
npm install
```

## Ejecutar el proyecto

### Backend local

```bash
cd server
npm install
npm run dev
```

El servidor corre por defecto en el puerto `8000`.

### Frontend local

```bash
cd client
npm install
npm start
```

La aplicación Angular se ejecuta normalmente en `http://localhost:4200`.

### Con Docker

Desde la raíz del proyecto:

```bash
docker compose up --build
```

## APIs principales

El backend expone la ruta base:

```text
/apiv4
```

Endpoints principales:

- `GET /apiv4/info` – información del servicio y configuración de despliegue.
- `GET /apiv4/productos` – obtiene todos los productos.
- `GET /apiv4/productos/:id` – obtiene un producto por ID.
- `GET /apiv4/productos/item/:codigo` – obtiene un producto por código.
- `GET /apiv4/filtrado/:data` – búsqueda por nombre.
- `POST /apiv4/productos` – crea un producto.
- `PUT /apiv4/productos/:id` – actualiza un producto.
- `DELETE /apiv4/productos/:id` – cambia el estado activo/inactivo.

## Modelo de datos

La base de datos contempla, entre otros, los modelos:

- `productos`
- `categorias`

El esquema principal está definido en `server/src/models/` y el SQL de estructura en `server/src/database/db.sql`.

## Documentación adicional

- [docs/ESTRUCTURA_DEL_PROYECTO.md](docs/ESTRUCTURA_DEL_PROYECTO.md)
- [docs/ARCHIVOS.md](docs/ARCHIVOS.md)
- [docs/SKILLS.md](docs/SKILLS.md)

## Notas

- El proyecto se encuentra en una etapa de evolución, con componentes de configuración y despliegue preparados para entornos locales y cloud.
- Hay una referencia legacy en `.Readme` y rutas config que pueden ajustarse según el entorno de despliegue.
- Se recomienda revisar los archivos de configuración de entorno antes de un despliegue productivo.
