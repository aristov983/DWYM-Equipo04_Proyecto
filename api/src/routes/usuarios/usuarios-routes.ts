import {
  Type,
  type FastifyPluginAsyncTypebox,
} from "@fastify/type-provider-typebox";
import {
  SocioGetSchema,
  SocioPatchSchema,
  SocioCreateSchema,
  SocioBajaSchema,
  EntrenadorCreateSchema,
  EntrenadorResponseSchema,
  EntrenadorBajaSchema,
  SocioEstadoSchema,
  SocioDatosPatchSchema,
  SocioDatosSchema,
  UsuarioListadoSchema,
  UsuarioQuerySchema,
  MisDatosSchema,
  EntrenadorPatchSchema,
  SocioDelEntrenadorSchema,
  FotoPerfilSchema,
} from "../../schemas/usuario-schemas.ts";
import { usuarioRepository } from "../../repositories/usuario.repository.ts";
import {
  subirImagenDePerfil,
  TIPOS_PERMITIDOS,
} from "../../services/storage.ts";
import {
  ArchivoFaltante,
  ArchivoInvalido,
  ArchivoDemasiadoGrande,
} from "../../errors/archivoErrors.ts";

const usuariosRoutes: FastifyPluginAsyncTypebox = async (
  fastify,
  opts,
): Promise<void> => {
  //Rutas usuarios/socios

  fastify.get(
    "/",
    {
      schema: {
        summary: "Listar usuarios",
        description:
          "Devuelve usuarios paginados y la cantidad total que cumple los filtros. Filtros opcionales por nombre, apellido, rol, estado, rango de fecha de nacimiento y rango de fecha de alta. Admite orden por columna. Requiere ser administrador.",
        tags: ["Usuarios"],
        querystring: UsuarioQuerySchema,
        response: { 200: UsuarioListadoSchema },
        security: [{ bearerAuth: [] }],
      },
      onRequest: [fastify.authenticate, fastify.checkAdmin],
    },
    async (request, reply) => {
      const filtros = request.query as Parameters<
        typeof usuarioRepository.getAll
      >[0];

      // Las fechas ISO (YYYY-MM-DD) se pueden comparar como texto.
      if (
        filtros.fecha_nacimiento_desde &&
        filtros.fecha_nacimiento_hasta &&
        filtros.fecha_nacimiento_desde > filtros.fecha_nacimiento_hasta
      ) {
        throw fastify.httpErrors.badRequest(
          "fecha_nacimiento_desde no puede ser posterior a fecha_nacimiento_hasta",
        );
      }

      if (
        filtros.fecha_alta_desde &&
        filtros.fecha_alta_hasta &&
        filtros.fecha_alta_desde > filtros.fecha_alta_hasta
      ) {
        throw fastify.httpErrors.badRequest(
          "fecha_alta_desde no puede ser posterior a fecha_alta_hasta",
        );
      }

      const listado = await usuarioRepository.getAll(filtros);
      return reply.status(200).send(listado);
    },
  );

  //VER DATOS DE UN SOCIO
  fastify.get(
    "/socios/:id_socio",
    {
      schema: {
        summary: "Ver los datos de un socio",
        description:
          "Visualiza los datos de un socio. Requiere ser entrenador o administrador.",
        tags: ["Usuarios"],
        params: Type.Object({ id_socio: Type.String() }),
        response: { 200: SocioGetSchema },
        security: [{ bearerAuth: [] }],
      },
      onRequest: [fastify.authenticate, fastify.isTrainerOrAdmin],
    },
    async (request, reply) => {
      const datosUsuario = await usuarioRepository.getById(
        request.params.id_socio,
      );

      return reply.status(200).send(datosUsuario);
    },
  );

  //FILTRO SOCIOS POR ESTADO
  fastify.get(
    "/socios",
    {
      schema: {
        summary: "Filtrar socios por estado",
        description:
          "Permite a un administrador consultar socios filtrados por su situación de cuenta.",
        tags: ["Usuarios"],

        querystring: Type.Object({
          estado: Type.String({
            enum: ["al_dia", "moroso"],
          }),
        }),

        response: {
          200: Type.Array(SocioEstadoSchema),
        },

        security: [{ bearerAuth: [] }],
      },

      onRequest: [fastify.authenticate, fastify.checkAdmin],
    },

    async (request, reply) => {
      let situacion: "Al dia" | "Moroso";

      if (request.query.estado === "al_dia") {
        situacion = "Al dia";
      } else {
        situacion = "Moroso";
      }

      const socios = await usuarioRepository.getSociosBySituacion(situacion);

      return reply.status(200).send(socios);
    },
  );

  //ALTA A SOCIO
  fastify.post(
    "/socios",
    {
      schema: {
        summary: "Dar de alta un socio",
        description: "Permite a un administrador registrar un nuevo socio.",
        tags: ["Usuarios"],
        body: SocioCreateSchema,
        response: {
          201: SocioGetSchema,
        },
        security: [{ bearerAuth: [] }],
      },
      onRequest: [fastify.authenticate, fastify.checkAdmin],
    },
    async (request, reply) => {
      const socio = await usuarioRepository.createSocio(request.body);

      return reply.status(201).send(socio);
    },
  );

  //MODIFICAR DATOS DE UN SOCIO
  fastify.patch(
    "/socios/:id_socio",
    {
      schema: {
        summary: "Modificar datos de un socio",
        description:
          "Modifica los datos solamente de usuarios con rol socio, todas las propiedades del body son opcionales. Requiere ser administrador",
        tags: ["Usuarios"],
        body: SocioPatchSchema,
        params: Type.Object({ id_socio: Type.String() }),
        response: { 200: SocioPatchSchema },
        security: [{ bearerAuth: [] }],
      },
      onRequest: [fastify.authenticate, fastify.checkAdmin],
    },
    async (request, reply) => {
      const usuarioActualizado = await usuarioRepository.update(
        request.params.id_socio,
        request.body,
      );

      return reply.status(200).send(usuarioActualizado);
    },
  );

  //MODIFICAR MIS DATOS DE CONTACTO
  fastify.patch(
    "/mis-datos",
    {
      schema: {
        summary: "Actualizar mis datos de contacto",
        description:
          "Permite al usuario autenticado actualizar sus propios datos de contacto (nombre, apellido, email, telefono) sin depender del administrador. Todas las propiedades del body son opcionales.",
        tags: ["Usuarios"],
        body: SocioDatosPatchSchema,
        response: { 200: MisDatosSchema },
        security: [{ bearerAuth: [] }],
      },
      onRequest: [fastify.authenticate],
    },
    async (request, reply) => {
      const datos = await usuarioRepository.updateMisDatos(
        request.user.id_usuario,
        request.body,
      );

      return reply.status(200).send(datos);
    },
  );

  //BAJA A SOCIO
  fastify.delete(
    "/socios/:id_socio",
    {
      schema: {
        summary: "Dar de baja a un socio",
        description:
          "Da de baja a un usuario con rol socio: le retira el acceso al sistema y cancela su membresia activa para detener los cobros futuros. El historial del socio no se borra. Requiere ser administrador.",
        tags: ["Usuarios"],
        params: Type.Object({ id_socio: Type.String() }),
        response: { 200: SocioBajaSchema },
        security: [{ bearerAuth: [] }],
      },
      onRequest: [fastify.authenticate, fastify.checkAdmin],
    },
    async (request, reply) => {
      const socioDadoDeBaja = await usuarioRepository.darDeBajaSocio(
        request.params.id_socio,
      );

      return reply.status(200).send(socioDadoDeBaja);
    },
  );

  //Rutas usuarios/entrenadores

  //VER UN ENTRENADOR
  fastify.get(
    "/entrenadores/:id_entrenador",
    {
      schema: {
        summary: "Ver un entrenador",
        description:
          "Devuelve los datos de un entrenador. Requiere ser administrador.",
        tags: ["Usuarios"],
        params: Type.Object({
          id_entrenador: Type.Integer({ minimum: 1 }),
        }),
        response: { 200: EntrenadorResponseSchema },
        security: [{ bearerAuth: [] }],
      },
      onRequest: [fastify.authenticate, fastify.checkAdmin],
    },
    async (request, reply) => {
      const usuario = await usuarioRepository.getUsuarioById(
        request.params.id_entrenador,
      );

      if (usuario.rol !== "entrenador") {
        throw fastify.httpErrors.notFound("Entrenador no encontrado");
      }

      return reply.status(200).send({ ...usuario, rol: "entrenador" });
    },
  );

  //ALTA A UN ENTRENADOR
  fastify.post(
    "/entrenadores",
    {
      schema: {
        summary: "Dar de alta un entrenador",
        description:
          "Permite a un administrador registrar un nuevo entrenador y habilitar su acceso al sistema.",
        tags: ["Usuarios"],
        body: EntrenadorCreateSchema,
        response: {
          201: EntrenadorResponseSchema,
        },
        security: [{ bearerAuth: [] }],
      },

      onRequest: [fastify.authenticate, fastify.checkAdmin],
    },

    async (request, reply) => {
      const entrenador = await usuarioRepository.createEntrenador(request.body);

      return reply.status(201).send(entrenador);
    },
  );

  fastify.patch(
    "/entrenadores/:id_entrenador",
    {
      schema: {
        summary: "Modificar datos de un entrenador",
        tags: ["Usuarios"],
        params: Type.Object({ id_entrenador: Type.String() }),
        body: EntrenadorPatchSchema,
        response: { 200: MisDatosSchema },
        security: [{ bearerAuth: [] }],
      },
      onRequest: [fastify.authenticate, fastify.checkAdmin],
    },
    async (request, reply) => {
      const e = await usuarioRepository.updateEntrenador(
        request.params.id_entrenador,
        request.body,
      );
      return reply.status(200).send(e);
    },
  );

  //BAJA A UN ENTRENADOR
  fastify.delete(
    "/entrenadores/:id_entrenador",
    {
      schema: {
        summary: "Dar de baja a un entrenador",
        description:
          "Da de baja a un entrenador, revocando su acceso al sistema. El historial del entrenador no se borra. Requiere ser administrador.",
        tags: ["Usuarios"],
        params: Type.Object({
          id_entrenador: Type.String(),
        }),
        response: {
          200: EntrenadorBajaSchema,
        },
        security: [{ bearerAuth: [] }],
      },
      onRequest: [fastify.authenticate, fastify.checkAdmin],
    },
    async (request, reply) => {
      const entrenadorDadoDeBaja = await usuarioRepository.darDeBajaEntrenador(
        request.params.id_entrenador,
      );

      return reply.status(200).send(entrenadorDadoDeBaja);
    },
  );

  fastify.delete(
    "/mis-datos",
    {
      schema: {
        summary: "Eliminar mi cuenta",
        description:
          "El usuario autenticado se da de baja y se anonimizan sus datos personales (Ley N° 18331). Se conserva el historial sin datos identificatorios.",
        tags: ["Usuarios"],
        response: { 204: Type.Null() },
        security: [{ bearerAuth: [] }],
      },
      onRequest: [fastify.authenticate],
    },
    async (request, reply) => {
      await usuarioRepository.anonimizarUsuario(request.user.id_usuario);
      return reply.status(204).send(null);
    },
  );

  //SUBIR MI FOTO DE PERFIL
  fastify.post(
    "/mi-foto",
    {
      schema: {
        summary: "Subir mi foto de perfil",
        description:
          "Recibe una imagen JPEG, PNG o WebP de hasta 2 MB, la guarda en el bucket de Supabase Storage y devuelve su URL pública.",
        tags: ["Usuarios"],
        consumes: ["multipart/form-data"],
        body: Type.Object({
          file: Type.String({
            format: "binary",
            description: "La imagen a subir"
          })
        }),
        response: { 200: FotoPerfilSchema },
        security: [{ bearerAuth: [] }],
      },
      validatorCompiler: () => () => true,
      onRequest: [fastify.authenticate],
    },
    async (request, reply) => {
      const archivo = await request.file();

      if (!archivo) throw new ArchivoFaltante();

      if (!TIPOS_PERMITIDOS.includes(archivo.mimetype)) {
        throw new ArchivoInvalido();
      }

      const contenido = await archivo.toBuffer();

      if (archivo.file.truncated) throw new ArchivoDemasiadoGrande();

      const fotoUrl = await subirImagenDePerfil(
        request.user.id_usuario,
        contenido,
        archivo.mimetype,
      );

      await usuarioRepository.actualizarFoto(request.user.id_usuario, fotoUrl);

      return reply.status(200).send({ foto_url: fotoUrl });
    },
  );

  //SOCIOS PARA EL PANEL DEL ENTRENADOR
  fastify.get(
    "/entrenador/socios",
    {
      schema: {
        summary: "Socios visibles para el entrenador",
        description:
          "Devuelve los socios activos del gimnasio con la rutina que les asigno el entrenador autenticado. Con solo_mios=true se limita a los que ya tienen una asignacion suya activa.",
        tags: ["Usuarios"],
        querystring: Type.Object({
          solo_mios: Type.Optional(Type.Boolean({ default: false })),
        }),
        response: {
          200: Type.Array(SocioDelEntrenadorSchema),
        },
        security: [{ bearerAuth: [] }],
      },

      onRequest: [fastify.authenticate, fastify.isTrainerOrAdmin],
    },

    async (request, reply) => {
      const socios = await usuarioRepository.getSociosParaEntrenador(
        request.user.id_usuario,
        request.query.solo_mios ?? false,
      );

      return reply.status(200).send(socios);
    },
  );
};

export default usuariosRoutes;
