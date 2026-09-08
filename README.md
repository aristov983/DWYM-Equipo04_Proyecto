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

![Gráfico de Priorización MoSCoW](docs/moscow_graph.png)

*Nota: Funcionalidades como la creación de rutinas por parte del propio socio (HU25) o el cronómetro integrado (HU26) se clasificaron explícitamente como "Won't Have" para esta iteración, con el fin de acotar y asegurar el alcance fundamental requerido.*

---

## 📚 Historias de Usuario

Las funcionalidades completas del sistema, desglosadas y categorizadas desde la perspectiva de cada usuario, se encuentran detalladas en la documentación adjunta:

👉 **[Ver Documentación de Historias de Usuario](https://github.com/aristov983/DWYM-Equipo04_Proyecto/blob/main/docs/Entrega%201%20-%20Idea%20General.pdf)**

---

## 🛠️ Tecnologías y Arquitectura
- **Frontend Web:** Angular [Por definirse]
- **Frontend Mobile:** Angular / Ionic [Por definirse]
- **Backend (API):** Node.js
- **Base de Datos:** SQL Server / PostgreSQL

---

## ⚙️ Requisitos Previos e Instalación

Para levantar este proyecto en un entorno local, asegúrate de cumplir con los siguientes requisitos:

1. **Dependencias Base:**
   - [Node.js](https://nodejs.org/) (v18 o superior)
   - PosgreSQL (Posible cambió en posteriores entregas).

2. **Clonar el repositorio:**
   ```bash
   git clone https://github.com/aristov983/DWYM-Equipo04_Proyecto
   cd DWYM-Equipo04_Proyecto
   ```

3. **Configuración de Variables de Entorno:**
   - Modificar el archivo `.env` en la raíz asignando los datos de su base de datos.
   - Levantar la base de datos utilizando los scripts brindado en la carpeta en raíz bd
   - En caso de no levantar el paso 04 modificar la linea 44 de 04_load_exercises.mjs con la url correspondiente a tu postgre

4. **Despliegue Local [No funcional hasta 3era entrega]:**
   ```bash
   npm install
   npm run dev
   ```

---
*Proyecto desarrollado con fines académicos para la Universidad Católica del Uruguay.*
