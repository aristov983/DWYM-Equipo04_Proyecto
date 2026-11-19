<div align="center">

# 🏋️ CENOVA

### Plataforma de Gestión Deportiva Integral

**Socios, membresías, pagos y entrenamientos, en un solo lugar.**

![Estado](https://img.shields.io/badge/Estado-MVP%20completado-brightgreen)
![Universidad](https://img.shields.io/badge/Universidad-UCU%20Campus%20Salto-blue)
![Curso](https://img.shields.io/badge/Curso-Desarrollo%20Web%20y%20Mobile-success)
![Angular](https://img.shields.io/badge/Angular-22-DD0031?logo=angular&logoColor=white)
![Ionic](https://img.shields.io/badge/Ionic-9-3880FF?logo=ionic&logoColor=white)
![Fastify](https://img.shields.io/badge/Fastify-5-000000?logo=fastify&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white)
![PWA](https://img.shields.io/badge/PWA-instalable-5A0FC8)

🌐 [**Demo en vivo**](https://cenova.online) &nbsp;·&nbsp;
🎬 [Video](#-presentación-del-proyecto) &nbsp;·&nbsp;
📘 [Manual de usuario](docs/CENOVA%20-%20Manual%20de%20usuario.pdf) &nbsp;·&nbsp;
📚 [Documentación](#-documentación) &nbsp;·&nbsp;
🔌 [Swagger de la API](https://dwym-equipo04-proyecto.onrender.com/docs)

</div>

> **Proyecto de Desarrollo Web y Mobile**
> **Universidad Católica del Uruguay (Campus Salto)**
> **Docente:** Jorge Melnik

## 👥 Equipo de Desarrollo

- **Emmanuel Aristov**
- **Nicolás Díaz**
- **Candela Carbone**

---

## 🎬 Presentación del proyecto

| | |
|---|---|
| 🎬 **Video de presentación** | [Entrevista a Paola](PEGAR_LINK_DEL_VIDEO) |
| 🎤 **Presentación de la defensa** | [Ver presentación](PEGAR_LINK_DE_LA_PRESENTACION) |
| 📘 **Manual de usuario** | [CENOVA - Manual de usuario.pdf](docs/CENOVA%20-%20Manual%20de%20usuario.pdf) |

---

## 📖 Resumen del Proyecto

CENOVA es una plataforma web y mobile que centraliza la gestión de un centro deportivo. Unifica en un único entorno la administración de socios, el control de membresías y pagos, y el seguimiento de los entrenamientos.

Hoy muchos gimnasios dependen de herramientas fragmentadas: planillas de cálculo, chats personales y apps de terceros. Eso genera trabajo duplicado para el personal y dificulta seguir la evolución de cada cliente. CENOVA resuelve el problema integrando todas las áreas operativas y deportivas en una sola aplicación, con una experiencia pensada para cada tipo de usuario.

Se puede usar desde el navegador, instalar como **PWA** o abrir como **aplicación Android** (Capacitor).

---

## ✅ Estado del proyecto: MVP completado

Todas las historias de usuario priorizadas como **Must Have** están implementadas y desplegadas, junto con varias de las **Should Have** y **Could Have**. La priorización completa está en [Planificación y priorización](#-planificación-y-priorización-moscow).

| Componente | Estado | Dónde está |
|---|---|---|
| Aplicación web (Angular + Ionic) | ✅ En producción | [cenova.online](https://cenova.online) |
| API REST (Fastify) | ✅ En producción | [Swagger](https://dwym-equipo04-proyecto.onrender.com/docs) |
| Base de datos (PostgreSQL) | ✅ Administrada en Supabase | [`bd/`](bd) |
| PWA instalable | ✅ | `front/ngsw-config.json` y `front/public/manifest.webmanifest` |
| App Android / iOS | ✅ Proyecto Capacitor | `front/android` y `front/ios` |

---

## 🎯 Perfiles y funcionalidades

El sistema tiene tres perfiles, cada uno con su panel y sus permisos (el front bloquea la navegación con *guards* y la API vuelve a verificar el rol en cada endpoint).

### 🛡️ Administrador
- **Socios y entrenadores:** alta, edición y baja lógica, con búsqueda, filtros, orden y paginación hechos en el servidor.
- **Planes y membresías:** crea y edita planes, y se los asigna a los socios con fecha de vencimiento.
- **Pagos:** registra pagos con método y comentarios, los consulta con filtros y detecta a los **socios morosos**.
- **Novedades:** publica avisos y promociones, con imagen.

### ⏱️ Entrenador
- **Rutinas:** crea plantillas por día con ejercicios del catálogo, las edita y las elimina (si nunca se asignaron).
- **Asignación:** asigna una rutina a un socio y puede desvincularla.
- **Mis socios:** consulta el perfil deportivo y la rutina vigente de cada uno.
- **Métricas:** registra peso, altura y observaciones de sus socios.

### 🏃 Socio
- **Mi rutina:** ve los ejercicios de cada día, con la animación de cómo se hacen.
- **Mi perfil:** consulta sus métricas con historial por fecha.
- **Mis pagos:** ve el estado de su membresía, el vencimiento, el saldo y su historial de pagos.
- **Mi cuenta:** foto de perfil con la **cámara**, datos de contacto, cambio de contraseña y baja de la cuenta.

### 🌐 Público
- Inicio con las novedades del gimnasio y su **ubicación** (geolocalización), más las páginas *Nosotros*, *Marca* y *Funcionalidades*.
- Login y **recuperación de contraseña por mail**.

> El recorrido completo de pantallas está en el [**mapa de navegación**](docs/mapa-navegación.md).

---

## 🧱 Tecnologías y arquitectura

```mermaid
flowchart LR
  U["Usuario<br/>Navegador · PWA · App Android"]
  F["Front<br/>Angular 22 + Ionic 9<br/>Cloudflare"]
  A["API REST<br/>Fastify 5 + TypeBox<br/>Render"]
  D[("PostgreSQL<br/>Supabase")]
  S["Supabase Storage<br/>fotos y novedades"]
  M["Servidor SMTP<br/>mails de recuperación"]

  U --> F --> A
  A --> D
  A --> S
  A --> M
```

| Capa | Tecnologías |
|---|---|
| **Front** | Angular 22 (componentes *standalone*, signals, `resource()`, carga diferida por rol), Ionic 9, PWA con `@angular/service-worker`, Capacitor 8 para Android e iOS |
| **API** | Node.js 22, Fastify 5, TypeBox (validación y serialización), `@fastify/jwt`, Swagger UI, `pg` con SQL propio, nodemailer, `@fastify/multipart` |
| **Base de datos** | PostgreSQL 16: 14 tablas, 3 vistas y 4 tipos ENUM ([diagrama](docs/diagrama-bd.md)) |
| **Servicios externos** | Supabase (PostgreSQL y Storage para imágenes), SMTP para los mails |
| **Despliegue** | Front en Cloudflare, API en Render (`api/Dockerfile`) |

### Estructura del repositorio

```text
.
├── api/        API REST (Fastify): routes, schemas, repositories, services, plugins y errors
├── front/      Aplicación Angular + Ionic (y los proyectos Android / iOS de Capacitor)
├── bd/         Scripts de PostgreSQL: esquema, datos de prueba e importador de ejercicios
├── docs/       Documentación del proyecto (historias, diagramas, mapa de navegación, manual)
└── .github/    Workflow que regenera el gráfico MoSCoW con cada cambio en los issues
```

---

## 📊 Planificación y priorización (MoSCoW)

Para definir el Producto Mínimo Viable usamos la técnica **MoSCoW** (Must, Should, Could, Won't), enfocándonos primero en el núcleo del sistema: la gestión administrativa básica y la asignación de rutinas.

El gráfico se actualiza solo: un [workflow de GitHub Actions](.github/workflows/update_graph.yml) lo regenera cada vez que se crea, cierra o etiqueta un issue. Las historias en verde (✔) ya están terminadas.

![Gráfico de Priorización MoSCoW](docs/moscow_graph.png)

_Funcionalidades como la creación de rutinas por parte del propio socio (HU25), el cronómetro integrado (HU26) o los gráficos de evolución (HU27) se clasificaron explícitamente como "Won't Have" para esta iteración, con el fin de acotar y asegurar el alcance fundamental._

---

## 📚 Documentación

| Documento | Descripción |
|---|---|
| 📘 [**Manual de usuario**](docs/CENOVA%20-%20Manual%20de%20usuario.pdf) | Guía paso a paso de cada perfil |
| 📝 [**Historias de usuario**](docs/Entrega%201%20-%20IdeaGeneral.pdf) | Documento de la Entrega 1, con la idea general y la priorización MoSCoW. Las historias vigentes y su estado están en los [issues del repositorio](https://github.com/aristov983/DWYM-Equipo04_Proyecto/issues) |
| 🗄️ [**Diagrama de base de datos**](docs/diagrama-bd.md) | Modelo físico actual (diagrama ER), tablas, vistas y reglas de integridad. El diseño inicial de la Entrega 2 está en el [modelo lógico](docs/Entrega%202%20-%20modeloL%C3%B3gico.png) y el [modelo físico](docs/Entrega%202%20-%20modeloF%C3%ADsico.jpg) |
| 🧭 [**Mapa de navegación**](docs/mapa-navegación.md) | Todas las rutas del front agrupadas por rol, con los *guards* que las protegen. La versión de la Entrega 5 está en [este diagrama](docs/Entrega%205%20-%20diagrama.png) |
| 🔌 **Documentación de la API** | [Swagger UI](https://dwym-equipo04-proyecto.onrender.com/docs) con todos los endpoints, sus esquemas y ejemplos (en local: `http://localhost:3000/docs`) |
| 🌐 **Página de funcionalidades** | [cenova.online/funcionalidades](https://cenova.online/funcionalidades): resumen de lo implementado, con la evidencia de cada punto |

### 🤝 Evidencia del trabajo en equipo

- **[Issues](https://github.com/aristov983/DWYM-Equipo04_Proyecto/issues):** una historia de usuario por issue, con etiquetas de prioridad (MoSCoW), tipo y área.
- **[Hitos](https://github.com/aristov983/DWYM-Equipo04_Proyecto/milestones):** agrupan los issues por entrega.
- **[Pull requests](https://github.com/aristov983/DWYM-Equipo04_Proyecto/pulls?q=is%3Apr):** el trabajo se integra con revisión.
- **[Historial de commits](https://github.com/aristov983/DWYM-Equipo04_Proyecto/commits/main)** y **[contribuciones](https://github.com/aristov983/DWYM-Equipo04_Proyecto/graphs/contributors)** de cada integrante.

---

## ✔️ Requisitos de la cátedra

| Requisito | Estado | Evidencia |
|---|---|---|
| **Front** | | |
| Estilos CSS propios | ✅ | `front/src/styles.css` (tokens, paneles, atajos) y un CSS por componente |
| Componentes propios | ✅ | `front/src/app/components` (formularios reutilizables, `foto-perfil`, `ubicacion`, `error-carga`, footer…) |
| Signals | ✅ | `signal()`, `computed()` y `resource()` en las páginas |
| Sintaxis moderna de Angular | ✅ | `@if`, `@for`, `@let`, `input()`, `output()`, `inject()` |
| Lazy loading | ✅ | `loadChildren` por rol en `app.routes.ts` |
| Filtrado y paginación en el servidor | ✅ | Listados de socios, entrenadores y pagos |
| Manejo de errores y vacíos | ✅ | Componente `error-carga` con reintento, estados vacíos y avisos |
| Separación de responsabilidades y composición | ✅ | `pages`, `components`, `services`, `models`, `guards`, `interceptors` |
| Autorización | ✅ | `guestGuard`, `authenticatedGuard` y `roleGuard`, más el interceptor del token |
| Uso de cámara | ✅ | `components/foto-perfil` |
| Uso de localización | ✅ | `components/ubicacion` (página de inicio) |
| **API** | | |
| RESTful | 🟡 | Recursos y verbos REST, salvo `POST /finanzas/planes/:id_socio` y `PATCH …/cancelar`, que se van a renombrar |
| Separación de responsabilidades | ✅ | `routes`, `schemas`, `repositories`, `services`, `plugins`, `errors` |
| Validación y serialización | ✅ | Esquemas TypeBox en cuerpo, parámetros, consulta y respuesta |
| Datos de prueba | ✅ | `bd/03_seed.sql` y el importador de 1324 ejercicios |
| Examples en schemas | ✅ | `api/src/schemas` |
| Autorización | ✅ | JWT y rol verificado en cada endpoint |
| Documentación Swagger | ✅ | `/docs` |
| Errores centralizados y mensajes propios | ✅ | `plugins/error-handler.ts` y `api/src/errors` |
| Uso de servicios externos | 🟡 | Supabase Storage y SMTP. No consume APIs públicas de datos |
| **Proyecto** | | |
| Alcance | ✅ | MVP completo (todas las historias *Must Have*) |
| PWA | ✅ | `ngsw-config.json` y `manifest.webmanifest` |
| App Android | ✅ | `front/android` (Capacitor) |
| Web pública | ✅ | Inicio, novedades, nosotros, marca y funcionalidades |
| Autenticación con JWT | ✅ | `POST /auth/login` y `plugins/jwt.ts` |
| Refresh tokens | ⏳ | Próxima iteración |
| WebSockets | ⏳ | Próxima iteración |
| **Documentación** | | |
| README, historias de usuario, diagrama de BD, evidencias y mapa de navegación | ✅ | Ver [Documentación](#-documentación) |

### Próximos pasos

- **Refresh tokens** para renovar la sesión sin pedir credenciales.
- **Notificaciones en tiempo real** con WebSockets.
- **Registro diario de progresos** del socio (peso y repeticiones por serie). La tabla y las vistas ya existen en la base.

---

## ⚙️ Requisitos Previos e Instalación

El backend y el frontend se instalan y ejecutan por separado desde sus carpetas. La base de datos local usa Docker Compose.

1. **Requisitos:**
   - [Node.js](https://nodejs.org/) **22.22.3 o superior** (lo exige Angular 22)
   - Docker con Docker Compose

2. **Clonar el repositorio:**

   ```bash
   git clone https://github.com/aristov983/DWYM-Equipo04_Proyecto
   cd DWYM-Equipo04_Proyecto
   ```

3. **Preparar e iniciar PostgreSQL:**

   ```bash
   cp api/.env.example api/.env
   docker compose -f api/docker-compose.yml up -d db
   ```

   PostgreSQL queda disponible en `localhost:5433`, con el esquema y los datos de prueba de `bd/` ya cargados.
   Para usar la base local, poné en `api/.env`:

   ```env
   DATABASE_URL=postgres://postgres:1234@localhost:5433/gimnasio_db
   ```

4. **Iniciar el backend**, desde una terminal:

   ```bash
   cd api
   npm ci
   npm run dev
   ```

   La API queda en `http://localhost:3000` y su documentación en `http://localhost:3000/docs`.

5. **Iniciar el frontend**, desde otra terminal:

   ```bash
   cd front
   npm ci
   npm start
   ```

   La aplicación queda en `http://localhost:4200`. Cada carpeta mantiene sus dependencias y comandos: no ejecutes `npm install` en la raíz.

### Variables de entorno (`api/.env`)

| Variable | Para qué sirve | ¿Obligatoria? |
|---|---|---|
| `DATABASE_URL` | Conexión a PostgreSQL | Sí |
| `FASTIFY_SECRET` | Secreto con el que se firman los JWT | Sí |
| `FRONT_URL` | URL del front, para armar el enlace del mail de recuperación | Sí |
| `CORS_ORIGINS` | Orígenes permitidos por CORS | Sí |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | Envío real de mails | No: sin esto se usa [Ethereal](https://ethereal.email/), que no entrega nada |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_BUCKET`, `SUPABASE_BUCKET_NOVEDADES` | Subida de fotos de perfil e imágenes de novedades | Solo para esas funciones |

### Catálogo de ejercicios

El seed trae unos pocos ejercicios de prueba. Para cargar el catálogo completo (con los GIF de cada ejercicio), desde la raíz y con las dependencias de `api/` instaladas:

```bash
# Descarga el catálogo y lo importa
node --env-file=api/.env bd/04_load_exercises.mjs --url

# O desde una copia local del dataset
node --env-file=api/.env bd/04_load_exercises.mjs --file api/exercises-dataset/data/exercises.json
```

Para probar el importador sin escribir en la base, agregá `--dry-run`.

### Aplicación Android

El proyecto de Capacitor está en `front/android` (el id de la app es `online.cenova.app`). Para abrirlo en Android Studio:

```bash
cd front
npm run build
npx cap sync android
npx cap open android
```

---

## 🔑 Usuarios de prueba

Los siguientes usuarios se crean al ejecutar `bd/03_seed.sql`. Todos comparten la misma contraseña:

**Contraseña: `Gimnasio2026!`**

| Rol | Email | Nombre |
|---|---|---|
| Administrador | `admin@gimnasio.uy` | Laura Melnik |
| Entrenador | `emmanuel@gimnasio.uy` | Emmanuel Aristov |
| Entrenador | `nicolas@gimnasio.uy` | Nicolas Diaz |
| Socio | `candela@mail.com` | Candela Carbone |
| Socio | `martin.perez@mail.com` | Martin Perez |

El seed carga además otros cinco socios activos y un socio dado de baja (`joaquin.mendez@mail.com`, estado `inactivo`) para probar el filtro de estado y la baja lógica.

Las contraseñas se guardan hasheadas con bcrypt en la tabla `usuarios_credenciales`, usando `crypt()` de la extensión `pgcrypto`.

## 📧 Recuperación de contraseña

El flujo de "olvidé mi contraseña" usa tokens de un solo uso que se envían por mail.

### Cómo se envía el mail

- **Con SMTP configurado** (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER` y `SMTP_PASS` en `api/.env`), el mail llega a la casilla real. Así funciona en producción, con el remitente `soporte@cenova.online`.
- **Sin SMTP** (desarrollo), se usa [Ethereal](https://ethereal.email/): nodemailer crea una cuenta descartable al iniciar la aplicación, el mail no se entrega a nadie y la URL donde se puede leer queda impresa en la consola de la API.

### Cómo probarlo

1. Levantar la base, la API y el frontend (ver la sección de instalación).
2. Entrar a `http://localhost:4200/login` y hacer clic en **¿Olvidaste tu contraseña?**
3. Ingresar `candela@mail.com` y enviar.
4. En la consola de la API aparece una línea como:

   ```text
   Mail de recuperación: https://ethereal.email/message/aBcD1234...
   ```

5. Abrir esa URL en el navegador: se ve el mail con el enlace de recuperación.
6. Hacer clic en el enlace del mail. Lleva a `/restablecer-password?token=...`
7. Ingresar la contraseña nueva dos veces y confirmar.
8. Iniciar sesión con la contraseña nueva.

---

<div align="center">

_Proyecto desarrollado con fines académicos para la Universidad Católica del Uruguay._

</div>
