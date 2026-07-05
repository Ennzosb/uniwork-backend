# UniWork — Web App

Plataforma de empleo orientada exclusivamente a estudiantes universitarios y terciarios de Argentina. Conecta estudiantes con empresas que buscan talento joven, ofreciendo dos circuitos diferenciados: **Empleos Flexibles** (compatibles con la vida académica, no necesariamente ligados a la carrera) y **Pasantías y Carrera** (primer empleo relacionado con el área de estudio). Incluye paneles diferenciados por rol: Estudiante, Empresa y Administrador.

Este README documenta el **backend** (API REST) y su contraparte, el **frontend web** (repositorio independiente). La app mobile vive en un tercer repositorio (ver su propio README).

## Arquitectura técnica

```
Cliente Web (React + Vite)  ──┐
                               ├──►  API REST (Node.js + Express)  ──►  PostgreSQL
Cliente Mobile (React Native)─┘         (Sequelize ORM)
```

- **Backend**: organizado por capas — `routes` (definición de endpoints) → `controllers` (lógica de negocio) → `models` (Sequelize) → `middlewares` (auth, validación, manejo de errores). Autenticación propia con JWT, control de acceso por rol.
- **Frontend**: React con Vite, `react-router-dom` para ruteo, `axios` para consumo de la API, CSS Modules para estilos por componente/página. Estructura por capas: `pages`, `components`, `context` (estado global de auth), `services` (cliente HTTP).
- Backend y frontend corren como procesos independientes (puertos distintos), comunicándose vía HTTP.

## Librerías principales

**Backend**
| Librería | Uso |
|---|---|
| `express` | Framework del servidor HTTP / API REST |
| `sequelize` + `pg` | ORM y driver de PostgreSQL |
| `jsonwebtoken` | Generación y verificación de tokens de sesión (JWT) |
| `bcryptjs` | Hashing de contraseñas |
| `joi` | Validación de datos de entrada |
| `helmet` | Cabeceras HTTP de seguridad |
| `cors` | Control de orígenes permitidos |
| `express-rate-limit` | Límite de solicitudes por IP (anti fuerza bruta / abuso) |
| `multer` | Manejo de archivos subidos (CV, logos) |
| `file-type` | Validación del tipo real de archivo (no solo por extensión) |

**Frontend**
| Librería | Uso |
|---|---|
| `react` / `react-dom` | Librería de UI |
| `react-router-dom` | Ruteo entre páginas |
| `axios` | Cliente HTTP hacia la API |
| `vite` | Bundler y servidor de desarrollo |

## Requisitos previos

- Node.js (v18 o superior recomendado)
- PostgreSQL instalado y corriendo localmente
- Una base de datos vacía creada (por ejemplo `uniwork`)

Este README se encuentra dentro del repositorio de **backend**. El repositorio de **frontend** es independiente; se asume que ambos se clonan como carpetas hermanas (por ejemplo, `backend/` y `frontend/` dentro de una misma carpeta contenedora).

## Instalación

Backend (parado en la raíz de este repositorio):
```bash
npm install
```

Frontend (parado en la raíz del repositorio de frontend):
```bash
npm install
```

## Variables de entorno

Este backend requiere un archivo `.env` en su raíz. Usar `.env.example` como base:

```bash
cp .env.example .env
```

| Variable | Descripción |
|---|---|
| `PORT` | Puerto donde corre la API (por defecto 3000) |
| `DB_HOST` | Host de PostgreSQL |
| `DB_PORT` | Puerto de PostgreSQL |
| `DB_NAME` | Nombre de la base de datos |
| `DB_USER` | Usuario de PostgreSQL |
| `DB_PASSWORD` | Contraseña de PostgreSQL |
| `JWT_SECRET` | Clave secreta para firmar los tokens de sesión (usar una cadena larga y aleatoria) |
| `ALLOWED_ORIGINS` | Orígenes permitidos por CORS, separados por coma |

El frontend no requiere variables de entorno propias: la URL de la API está definida en `frontend/src/services/api.js`.

## Cómo correr el proyecto en local

> 💡 **Tip:** si preferís levantar backend y frontend con un solo comando en vez de dos terminales, hay un `package.json` en la raíz del proyecto (fuera de este repositorio) con un script `npm run dev` que usa `concurrently` para correr ambos a la vez. Es opcional; los pasos de abajo cubren el método manual, que funciona igual.

1. Crear la base de datos en PostgreSQL (vacía, sin tablas):
   ```sql
   CREATE DATABASE uniwork;
   ```
2. Restaurar el dump con datos de prueba (ver sección "Datos de prueba" más abajo):
   ```bash
   psql -U postgres -d uniwork -f db/uniwork_dump.sql
   ```
3. Completar el `.env` (en la raíz de este repositorio) con los datos de conexión.
4. Levantar el backend (parado en la raíz de este repositorio):
   ```bash
   npm run dev
   ```
   La API queda disponible en `http://localhost:3000`.
5. En otra terminal, parado en la raíz del repositorio de frontend, levantar el frontend:
   ```bash
   npm run dev
   ```
   La app queda disponible en `http://localhost:5173`.

## Datos de prueba

El repositorio incluye un dump de la base de datos con datos de prueba ya cargados (usuarios, empresas verificadas y ofertas), en `db/uniwork_dump.sql`.

Para restaurarlo, después de crear la base de datos vacía (paso 1 de la sección anterior) y antes de levantar el backend:

```bash
psql -U postgres -d uniwork -f db/uniwork_dump.sql
```

Con esto la base queda poblada y se pueden usar las siguientes credenciales para probar cada rol:

| Rol | Email | Contraseña |
|---|---|---|
| Administrador | `admin@uniwork.com` | `Admin1234!` |
| Estudiante | `estudiante@test.com` | `Estudiante1234!` |
| Empresa | `rrhh@deposito-logisticaba.com` | `Empresa1234!` |

También se puede registrar un nuevo usuario (estudiante o empresa) desde la propia interfaz.

## Roles del sistema

- **Estudiante**: gestiona su perfil y CV, busca y filtra ofertas, se postula y sigue el estado de sus postulaciones.
- **Empresa**: gestiona su perfil, publica y administra ofertas, revisa candidatos, busca perfiles de estudiantes. Requiere verificación por un administrador antes de poder publicar.
- **Administrador**: gestiona usuarios, verifica empresas, modera ofertas y resuelve reportes.
