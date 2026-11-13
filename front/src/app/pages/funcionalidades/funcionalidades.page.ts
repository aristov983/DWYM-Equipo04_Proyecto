import { ChangeDetectionStrategy, Component } from '@angular/core';
import { IonCard, IonCardContent, IonCardHeader, IonCardTitle, IonChip, IonContent, IonIcon, IonItem, IonLabel, IonList, IonCardSubtitle } from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  camera,
  cloudUpload,
  checkmarkCircle,
  constructOutline,
  lockClosed,
  people,
  phonePortrait,
  rocket,
  server,
} from 'ionicons/icons';
import { FooterComponent } from '../../components/footer/footer';

interface Funcionalidad {
  readonly titulo: string;
  readonly detalle: string;
  readonly evidencia: string;
  readonly listo: boolean;
}

interface Bloque {
  readonly icono: string;
  readonly titulo: string;
  readonly bajada: string;
  readonly items: readonly Funcionalidad[];
}

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    FooterComponent,
    IonCard,
    IonCardContent,
    IonCardHeader,
    IonCardTitle,
    IonChip,
    IonContent,
    IonIcon,
    IonItem,
    IonLabel,
    IonList,
    IonCardSubtitle
],
  selector: 'app-funcionalidades',
  styleUrl: './funcionalidades.page.css',
  templateUrl: './funcionalidades.page.html',
})
export class FuncionalidadesPage {
  constructor() {
    addIcons({
      camera,
      checkmarkCircle,
      cloudUpload,
      constructOutline,
      lockClosed,
      people,
      phonePortrait,
      rocket,
      server,
    });
  }

  protected readonly bloques: readonly Bloque[] = [
    {
      icono: 'lock-closed',
      titulo: 'Autenticación y permisos',
      bajada: 'Quién entra, con qué rol y qué puede hacer.',
      items: [
        {
          titulo: 'Login con JWT',
          detalle:
            'El token se firma en la API y viaja en el header Authorization. El front lo guarda y lo adjunta con un interceptor.',
          evidencia: 'POST /auth/login · api/src/plugins/jwt.ts · front/src/app/interceptors',
          listo: true,
        },
        {
          titulo: 'Tres roles con accesos distintos',
          detalle:
            'Socio, entrenador y administrador. El front bloquea las rutas con un guard y la API vuelve a verificar el rol en cada endpoint.',
          evidencia: 'front/src/app/guards/role-guard.ts · hooks checkAdmin en las rutas',
          listo: true,
        },
        {
          titulo: 'Contraseñas hasheadas',
          detalle: 'Nunca se guarda la contraseña en claro: se almacena el hash con bcrypt.',
          evidencia: 'api/src/services/password.ts',
          listo: true,
        },
        {
          titulo: 'Recuperación de contraseña por mail',
          detalle:
            'Se genera un token con vencimiento, se manda un mail con el enlace y desde ahí se define la nueva contraseña.',
          evidencia: '/recuperar-password · /restablecer-password · api/src/services/mail.ts',
          listo: true,
        },
        {
          titulo: 'Refresh tokens',
          detalle: 'Renovar la sesión sin volver a pedir las credenciales.',
          evidencia: 'Pendiente de implementar.',
          listo: false,
        },
      ],
    },
    {
      icono: 'people',
      titulo: 'Gestión del gimnasio',
      bajada: 'Los CRUD completos sobre los que se apoya todo lo demás.',
      items: [
        {
          titulo: 'Socios',
          detalle:
            'Alta, listado con búsqueda y paginación, edición, baja lógica y perfil deportivo con altura y objetivo.',
          evidencia: '/admin/socios · api/src/routes/usuarios',
          listo: true,
        },
        {
          titulo: 'Entrenadores',
          detalle: 'Alta, edición y asignación de socios a cada entrenador.',
          evidencia: '/admin/entrenadores · /entrenador/socios',
          listo: true,
        },
        {
          titulo: 'Membresías y planes',
          detalle: 'Creación de planes, asignación a un socio y control de vigencia.',
          evidencia: '/admin/membresias · api/src/routes/finanzas',
          listo: true,
        },
        {
          titulo: 'Pagos',
          detalle: 'Registro de pagos, administración y vista de cuotas vencidas.',
          evidencia: '/admin/pagos · /admin/pagos/vencidos',
          listo: true,
        },
        {
          titulo: 'Rutinas y ejercicios',
          detalle:
            'El entrenador arma la rutina por día, elige ejercicios del catálogo y la asigna. El socio la ve en su panel.',
          evidencia: '/entrenador/rutinas · /socio/mi-rutina · api/src/routes/rutinas',
          listo: true,
        },
        {
          titulo: 'Métricas del socio',
          detalle:
            'Peso y medidas con historial por fecha. Las puede cargar el socio o su entrenador.',
          evidencia: '/socio/perfil · api/src/routes/metricas',
          listo: true,
        },
        {
          titulo: 'Novedades',
          detalle: 'El administrador publica novedades con imagen y se muestran en el inicio.',
          evidencia: '/admin/novedades · /novedades',
          listo: true,
        },
      ],
    },
    {
      icono: 'server',
      titulo: 'API',
      bajada: 'Fastify con TypeBox: los tipos del código y los del contrato son los mismos.',
      items: [
        {
          titulo: 'Esquemas TypeBox en cada endpoint',
          detalle:
            'Body, params, query y respuestas están tipados y validados, con examples para la documentación.',
          evidencia: 'api/src/schemas',
          listo: true,
        },
        {
          titulo: 'Documentación Swagger',
          detalle: 'Se genera sola a partir de los esquemas y permite probar los endpoints.',
          evidencia: '/docs en la API',
          listo: true,
        },
        {
          titulo: 'Paginación, filtros y ordenamiento',
          detalle:
            'Los listados aceptan page, limit, búsqueda y orden, y devuelven el total para armar el paginador.',
          evidencia: 'GET /usuarios · usuario.repository.ts',
          listo: true,
        },
        {
          titulo: 'Errores centralizados',
          detalle:
            'Errores propios con su código HTTP y un único manejador que arma la respuesta.',
          evidencia: 'api/src/errors · api/src/plugins/error-handler.ts',
          listo: true,
        },
        {
          titulo: 'PostgreSQL con SQL propio',
          detalle:
            'Sin ORM: consultas parametrizadas desde los repositorios, y el esquema versionado en el repo.',
          evidencia: 'api/src/repositories · bd/02_schema.sql',
          listo: true,
        },
      ],
    },
    {
      icono: 'phone-portrait',
      titulo: 'Front',
      bajada: 'Angular con Ionic, pensado primero para el celular.',
      items: [
        {
          titulo: 'Signals y resource()',
          detalle:
            'El estado se maneja con signals y los datos se piden con resource(), que recarga solo cuando cambian sus parámetros.',
          evidencia: 'front/src/app/pages',
          listo: true,
        },
        {
          titulo: 'Carga diferida por rol',
          detalle:
            'Cada zona de la app es un bundle aparte que se descarga recién cuando se entra.',
          evidencia: 'front/src/app/app.routes.ts',
          listo: true,
        },
        {
          titulo: 'Formularios validados',
          detalle:
            'Validación en el campo con el mensaje correspondiente, y la misma regla se vuelve a verificar en la API.',
          evidencia: 'front/src/app/pages/admin · pages/auth',
          listo: true,
        },
        {
          titulo: 'Diseño responsive',
          detalle:
            'El header, las tablas y las tarjetas se reacomodan en pantallas chicas en vez de desbordarse.',
          evidencia: 'front/src/app/app.css · front/src/styles.css',
          listo: true,
        },
        {
          titulo: 'PWA instalable',
          detalle: 'Manifest y service worker para poder instalarla desde el navegador.',
          evidencia: 'Pendiente de implementar.',
          listo: false,
        },
      ],
    },
    {
      icono: 'camera',
      titulo: 'Capacidades del dispositivo',
      bajada: 'Lo que la app usa del hardware de quien la abre.',
      items: [
        {
          titulo: 'Uso de cámara',
          detalle:
            'La foto de perfil se puede sacar en el momento: se pide permiso, se muestra la vista previa, se recorta en cuadrado y se sube.',
          evidencia: 'front/src/app/components/foto-perfil',
          listo: true,
        },
        {
          titulo: 'Subida de imágenes a un bucket',
          detalle:
            'Las fotos de perfil y las imágenes de novedades se guardan en Supabase Storage y se sirven por URL pública.',
          evidencia: 'api/src/services/storage.ts · POST /usuarios/mi-foto',
          listo: true,
        },
        {
          titulo: 'Geolocalización',
          detalle: 'Mostrar la ubicación del gimnasio y la distancia desde donde está el socio.',
          evidencia: 'Pendiente de implementar.',
          listo: false,
        },
      ],
    },
    {
      icono: 'rocket',
      titulo: 'Despliegue',
      bajada: 'Todo publicado y accesible desde internet.',
      items: [
        {
          titulo: 'API en producción',
          detalle: 'Desplegada en Render, con las credenciales en variables de entorno.',
          evidencia: 'Swagger público en /docs',
          listo: true,
        },
        {
          titulo: 'Front en producción',
          detalle: 'Publicado en Cloudflare Workers con dominio propio.',
          evidencia: 'cenova.online',
          listo: true,
        },
        {
          titulo: 'Base de datos administrada',
          detalle: 'PostgreSQL en Supabase, con el mismo esquema que el entorno local en Docker.',
          evidencia: 'bd/ · api/docker-compose.yml',
          listo: true,
        },
        {
          titulo: 'Envío de mails real',
          detalle:
            'Los mails salen por HTTPS desde un dominio propio verificado, con SPF, DKIM y DMARC.',
          evidencia: 'soporte@cenova.online',
          listo: true,
        },
      ],
    },
    {
      icono: 'construct-outline',
      titulo: 'En la próxima iteración',
      bajada: 'Lo que queda planteado y todavía no está en la app.',
      items: [
        {
          titulo: 'Notificaciones en tiempo real',
          detalle:
            'Websockets para avisar al socio cuando el entrenador le cambia la rutina y para el aforo de la sala.',
          evidencia: 'Pendiente de implementar.',
          listo: false,
        },
        {
          titulo: 'Aplicación Android',
          detalle: 'Empaquetar el front con Capacitor y generar el APK.',
          evidencia: 'Pendiente de implementar.',
          listo: false,
        },
        {
          titulo: 'Registro diario de progresos',
          detalle:
            'Que el socio marque cada ejercicio hecho y vea su adherencia a la rutina en el tiempo.',
          evidencia: 'Pendiente de implementar.',
          listo: false,
        },
      ],
    },
  ];
}