# Mapa de navegación — CENOVA

Todas las rutas del front (Angular + Ionic), agrupadas por quién puede entrar.
La protección se aplica en dos capas: el front bloquea la navegación con guards
y la API vuelve a verificar el rol en cada endpoint, así que esquivar el guard
del navegador no da acceso a los datos.

| Guard | Archivo | Qué hace |
|---|---|---|
| `guestGuard` | `guards/guest-guard.ts` | Solo deja entrar a quien **no** tiene sesión (si ya estás logueada, `/login` te redirige a tu panel). |
| `authenticatedGuard` | `guards/authenticated-guard.ts` | Exige sesión iniciada, sin importar el rol. |
| `roleGuard(...roles)` | `guards/role-guard.ts` | Exige sesión **y** uno de los roles indicados. Se aplica con `canActivateChild`, o sea que cubre toda la rama. |

Las zonas `/admin`, `/entrenador` y `/socio` se cargan con `loadChildren`, así
que el código de cada panel se descarga recién cuando alguien entra. Un socio
nunca llega a bajar el bundle del administrador.

---

## Zona pública

No requiere sesión. Es lo que ve cualquier visitante.

```mermaid
flowchart TD
  INICIO["/inicio<br/>Inicio"]

  INICIO --> NOV["/novedades"]
  NOV --> NOVID["/novedades/:id"]
  INICIO --> NOS["/nosotros"]
  INICIO --> MAR["/marca"]
  INICIO --> FUN["/funcionalidades"]
  INICIO --> LOGIN["/login<br/>guestGuard"]

  LOGIN --> REC["/recuperar-password"]
  REC -->|enlace por mail| RES["/restablecer-password"]
  RES --> LOGIN

  LOGIN -->|administrador| APANEL["/admin"]
  LOGIN -->|entrenador| EPANEL["/entrenador"]
  LOGIN -->|socio| SPANEL["/socio"]
```

Una ruta desconocida cae en `**` y redirige a `/inicio`.

El par `/recuperar-password` → `/restablecer-password` no es una navegación
normal: la primera pide el mail, y a la segunda se llega desde el enlace con
token que llega al correo.

## Con sesión iniciada, cualquier rol

```mermaid
flowchart LR
  CUENTA["/mi-cuenta<br/>authenticatedGuard"] --> CAMBIAR["/cambiar-password<br/>authenticatedGuard"]
```

`/mi-cuenta` es donde se cambia la foto de perfil (con cámara o archivo).

## Administrador

`roleGuard('administrador')`

```mermaid
flowchart TD
  LOGIN["/login"]
  APANEL["/admin<br/>Panel del administrador"]

  LOGIN -->|rol administrador| APANEL

  APANEL --> ASOC["/admin/socios"]
  APANEL --> AENT["/admin/entrenadores"]
  APANEL --> AMEM["/admin/membresias"]
  APANEL --> APAG["/admin/pagos"]
  APANEL --> ANOV["/admin/novedades"]

  ASOC --> ASOCN["/admin/socios/nuevo"]
  ASOC --> ASOCD["/admin/socios/:id"]

  AENT --> AENTC["/admin/entrenadores/crear"]
  AENT --> AENTD["/admin/entrenadores/:id"]

  AMEM --> AMEMC["/admin/membresias/crear"]
  AMEM --> AMEMA["/admin/membresias/asignar"]
  AMEM --> AMEME["/admin/membresias/:id/editar"]

  APAG --> APAGR["/admin/pagos/registrar"]
  APAG --> APAGA["/admin/pagos/administrar"]
  APAG --> APAGV["/admin/pagos/vencidos"]

  ANOV --> ANOVC["/admin/novedades/crear"]
  ANOV --> ANOVE["/admin/novedades/:id/editar"]
```

## Entrenador

`roleGuard('entrenador', 'administrador')` — el administrador también entra,
para poder revisar el trabajo de los entrenadores.

```mermaid
flowchart TD
  LOGIN["/login"]
  EPANEL["/entrenador<br/>Panel del entrenador"]

  LOGIN -->|rol entrenador| EPANEL

  EPANEL --> ERUT["/entrenador/rutinas"]
  EPANEL --> ESOC["/entrenador/socios<br/>Mis socios"]

  ERUT --> ERUTN["/entrenador/rutinas/nueva"]
  ERUT --> ERUTD["/entrenador/rutinas/:id<br/>Detalle de la rutina"]

  ERUTD --> ERUTE["/entrenador/rutinas/:id/editar"]
  ERUTD --> ERUTA["/entrenador/rutinas/asignar"]

  ESOC --> ESOCD["/entrenador/socios/:id"]
```

Desde el detalle de una rutina se llega a asignarla a un socio y a eliminarla.
La eliminación se rechaza con un 409 si la rutina ya fue asignada alguna vez,
para no romper el historial.

## Socio

`roleGuard('socio', 'administrador')`

```mermaid
flowchart TD
  LOGIN["/login"]
  SPANEL["/socio<br/>Panel del socio"]

  LOGIN -->|rol socio| SPANEL

  SPANEL --> SPER["/socio/perfil<br/>Mi perfil deportivo"]
  SPANEL --> SRUT["/socio/mi-rutina"]
  SPANEL --> SPAG["/socio/pagos<br/>Mi estado de cuenta"]

  SPER --> SPERE["/socio/perfil/editar"]
```

En `/socio/perfil` el socio ve y carga sus métricas (peso y medidas) con
historial por fecha. En `/socio/mi-rutina` ve la rutina que le asignó su
entrenador, día por día.

---

## Navegación permanente

Además de estos recorridos, hay dos elementos fijos:

- **El header** (`app.html`) muestra el logo, que lleva al panel del rol
  logueado o a `/inicio` si no hay sesión, y el acceso a `/mi-cuenta`.
- **El footer** (`components/footer`) aparece en las páginas públicas y lleva a
  `/nosotros`, `/marca` y `/funcionalidades`.
- **La barra de tabs inferior** aparece con sesión iniciada y da acceso directo
  a Inicio, Novedades, el panel del rol y Mi cuenta.