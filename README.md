# 🏋️‍♂️ Plataforma de Gestión Deportiva Integral

![Status](https://img.shields.io/badge/Estado-MVP%20en%20Desarrollo-orange)
![Universidad](https://img.shields.io/badge/Universidad-UCU%20Campus%20Salto-blue)
![Curso](https://img.shields.io/badge/Curso-Desarrollo%20Web%20y%20Mobile-success)

> **Proyecto de Desarrollo Web y Mobile**  
> **Universidad Católica del Uruguay (Campus Salto)**  
> **Docente:** Jorge Melnik

## 👥 Equipo de Desarrollo

- **Emmanuel Aristov**
- **Nicolás Díaz**
- **Candela Carbone**

---

## 📖 Resumen del Proyecto

Esta plataforma web y mobile está diseñada para centralizar y optimizar la gestión de centros deportivos. El sistema unifica la administración de socios, el control de membresías y pagos, y el seguimiento detallado de entrenamientos en un único entorno.

Actualmente, los gimnasios suelen depender de herramientas fragmentadas (planillas de cálculo, chats personales, apps de terceros). Esto genera ineficiencias en el personal y dificulta el seguimiento de la evolución de los clientes. Nuestro proyecto soluciona dicha problemática integrando todas las áreas operativas y deportivas de forma intuitiva.

---

## 🎯 Propuesta de Solución y Perfiles

El sistema se divide en tres perfiles principales de usuario, cada uno con funcionalidades específicas:

1. 🛡️ **Administrador / Gestor:** Responsable del área administrativa. Gestiona el alta y baja de socios y entrenadores, administra planes de membresía, controla la morosidad, registra pagos y emite comunicados y novedades generales del centro.
2. ⏱️ **Entrenador:** Encargado de la gestión deportiva. Registra métricas físicas (peso, altura, observaciones médicas), diseña plantillas de rutinas y asigna entrenamientos personalizados a cada socio, visualizando las estadísticas de su evolución.
3. 🏃 **Socio / Cliente:** Accede a un panel de autogestión donde puede consultar el estado de su membresía, vencimientos, historial de pagos, novedades del gimnasio y llevar el seguimiento de las rutinas diarias asignadas.

---

## 📊 Planificación y Priorización (MoSCoW)

Para la definición del Producto Mínimo Viable (MVP) de esta entrega, hemos utilizado la técnica de priorización **MoSCoW** (Must, Should, Could, Won't). Esto asegura que el software entregue el máximo valor operativo desde el primer día, enfocándonos en el núcleo del sistema: la gestión administrativa básica y la asignación de rutinas.

A continuación, se presenta la distribución visual de las prioridades del proyecto:

Api:

![Gráfico de Priorización MoSCoW](api/docs/moscow_graph.png)

Frontend:

![Gráfico de Priorización MoSCoW Frontend](api/docs/moscow_graph_front.png)

_Nota: Funcionalidades como la creación de rutinas por parte del propio socio (HU25) o el cronómetro integrado (HU26) se clasificaron explícitamente como "Won't Have" para esta iteración, con el fin de acotar y asegurar el alcance fundamental requerido._

---

## 📚 Historias de Usuario

Las funcionalidades completas del sistema, desglosadas y categorizadas desde la perspectiva de cada usuario, se encuentran detalladas en la documentación adjunta:

👉 **[Ver Documentación de Historias de Usuario](https://github.com/aristov983/DWYM-Equipo04_Proyecto/blob/main/api/docs/Entrega%201%20-%20Idea%20General.pdf)**

---

## 🛠️ Tecnologías y Arquitectura

- **Frontend Web:** Angular [Por definirse]
- **Frontend Mobile:** Angular / Ionic [Por definirse]
- **Backend (API):** Node.js
- **Base de Datos:** SQL Server / PostgreSQL

---

## ⚙️ Requisitos Previos e Instalación

El backend y el frontend se instalan y ejecutan por separado desde sus carpetas. La base de datos usa Docker Compose.

1. **Requisitos:**
   - [Node.js](https://nodejs.org/) 22 o superior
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

   PostgreSQL queda disponible en `localhost:5433`. Los scripts de esquema y seed compartidos están en `bd/`.

4. **Iniciar el backend**, desde una terminal:

   ```bash
   cd api
   npm ci
   npm run dev
   ```

5. **Iniciar el frontend**, desde otra terminal:

   ```bash
   cd front
   npm ci
   npm start
   ```

   Cada aplicación mantiene sus dependencias y comandos en su propia carpeta. No ejecutes `npm install` en la raíz.

Para importar el catálogo de ejercicios, desde la raíz y con las dependencias de `api/` instaladas:

```bash
node --env-file-if-exists=api/.env bd/04_load_exercises.mjs --file api/exercises-dataset/data/exercises.json
```
## 🔑 Usuarios de prueba

Los siguientes usuarios se crean al ejecutar `bd/03_seed.sql`. Todos comparten
la misma contraseña:

**Contraseña: `Gimnasio2026!`**

| Rol | Email | Nombre |
|---|---|---|
| Administrador | `admin@gimnasio.uy` | Laura Melnik |
| Entrenador | `emmanuel@gimnasio.uy` | Emmanuel Aristov |
| Entrenador | `nicolas@gimnasio.uy` | Nicolas Diaz |
| Socio | `candela@mail.com` | Candela Carbone |
| Socio | `martin.perez@mail.com` | Martin Perez |

El seed carga además otros cinco socios activos y un socio dado de baja
(`joaquin.mendez@mail.com`, estado `inactivo`) para probar el filtro de
estado y la baja lógica.

Las contraseñas se guardan hasheadas con bcrypt en la tabla
`usuarios_credenciales`, usando `crypt()` de la extensión `pgcrypto`.

---

_Proyecto desarrollado con fines académicos para la Universidad Católica del Uruguay._
