import {
  Type,
  type FastifyPluginAsyncTypebox,
} from "@fastify/type-provider-typebox";
import {
  RutinaCreateSchema,
  EjercicioDelDiaSchema,
  RutinaResumenSchema,
  RutinaDetalleSchema,
  AsignarRutinaSchema,
  AsignacionSchema,
} from "../../schemas/rutina-schemas.ts";
import { rutinaRepository } from "../../repositories/rutina.repository.ts";
import {
  AsignacionNotFound,
  RutinaNotFound, RutinaConAsignaciones,
} from "../../errors/rutinaErrors.ts";

const rutinasRoutes: FastifyPluginAsyncTypebox = async (
  fastify,
  opts,
): Promise<void> => {
  // CREAR PLANTILLA DE RUTINA
  fastify.post(
    "/",
    {
      schema: {
        summary: "Crear plantilla de rutina",
        description:
          "Permite a un entrenador crear una plantilla de rutina diaria o semanal.",
        tags: ["Rutinas"],
        body: RutinaCreateSchema,
        response: {
          201: Type.Object({
            id_rutina: Type.Integer(),
            id_entrenador: Type.Integer(),
            nombre: Type.String(),
            descripcion: Type.Union([Type.String(), Type.Null()]),
            es_plantilla: Type.Boolean(),
            fecha_creacion: Type.String(),
          }),
        },
        security: [{ bearerAuth: [] }],
      },

      onRequest: [fastify.authenticate, fastify.isTrainerOrAdmin],
    },

    async (request, reply) => {
      const rutina = await rutinaRepository.create(
        request.user.id_usuario,
        request.body,
      );

      return reply.status(201).send(rutina);
    },
  );

  // LISTAR MIS PLANTILLAS
  fastify.get(
    "/",
    {
      schema: {
        summary: "Listar mis plantillas de rutina",
        description:
          "Devuelve las plantillas creadas por el entrenador autenticado, con la cantidad de ejercicios, de dias cubiertos y de socios que la tienen asignada.",
        tags: ["Rutinas"],
        response: {
          200: Type.Array(RutinaResumenSchema),
        },
        security: [{ bearerAuth: [] }],
      },

      onRequest: [fastify.authenticate, fastify.isTrainerOrAdmin],
    },

    async (request, reply) => {
      const rutinas = await rutinaRepository.listarPorEntrenador(
        request.user.id_usuario,
      );

      return reply.status(200).send(rutinas);
    },
  );

  // DETALLE DE UNA PLANTILLA
  fastify.get(
    "/:id",
    {
      schema: {
        summary: "Detalle de una plantilla de rutina",
        description:
          "Devuelve la plantilla con todos sus ejercicios, ordenados por dia y posicion. Solo accede el entrenador que la creo.",
        tags: ["Rutinas"],
        params: Type.Object({
          id: Type.Integer({ minimum: 1 }),
        }),
        response: {
          200: RutinaDetalleSchema,
        },
        security: [{ bearerAuth: [] }],
      },

      onRequest: [fastify.authenticate, fastify.isTrainerOrAdmin],
    },

    async (request, reply) => {
      const rutina = await rutinaRepository.obtenerPorId(
        request.params.id,
        request.user.id_usuario,
      );

      if (!rutina) throw new RutinaNotFound();

      return reply.status(200).send(rutina);
    },
  );

  // EDITAR UNA PLANTILLA DE RUTINA
  fastify.put(
    "/:id",
    {
      schema: {
        summary: "Editar una plantilla de rutina",
        description:
          "Reemplaza el nombre, la descripcion y todos los ejercicios de la plantilla. Solo puede hacerlo el entrenador que la creo (o un administrador). Si la rutina esta asignada, los socios ven los cambios.",
        tags: ["Rutinas"],
        params: Type.Object({
          id: Type.Integer({ minimum: 1 }),
        }),
        body: RutinaCreateSchema,
        response: {
          200: Type.Object({
            id_rutina: Type.Integer(),
            id_entrenador: Type.Integer(),
            nombre: Type.String(),
            descripcion: Type.Union([Type.String(), Type.Null()]),
            es_plantilla: Type.Boolean(),
            fecha_creacion: Type.String(),
          }),
        },
        security: [{ bearerAuth: [] }],
      },

      onRequest: [fastify.authenticate, fastify.isTrainerOrAdmin],
    },

    async (request, reply) => {
      const idEntrenador =
        request.user.rol === "entrenador" ? request.user.id_usuario : null;

      const rutina = await rutinaRepository.actualizar(
        request.params.id,
        idEntrenador,
        request.body,
      );

      if (!rutina) throw new RutinaNotFound();

      return reply.status(200).send(rutina);
    },
  );

  //CONSULTAR MI RUTINA DEL DIA
  fastify.get(
    "/mis-rutinas",
    {
      schema: {
        summary: "Consultar los ejercicios del dia",
        description:
          "Devuelve los ejercicios del dia del socio autenticado. Se debe elegir del 1 al 7. (1 = Lunes y 7 = Domingo). Si no se especifica dia se devuelve el actual.  ",
        tags: ["Rutinas"],
        querystring: Type.Object({
          dia_semana: Type.Optional(Type.Integer({ minimum: 1, maximum: 7 })),
        }),
        response: {
          200: Type.Array(EjercicioDelDiaSchema),
        },
        security: [{ bearerAuth: [] }],
      },

      onRequest: [fastify.authenticate],
    },

    async (request, reply) => {
      const ejercicios = await rutinaRepository.obtenerEjerciciosDelDia(
        request.user.id_usuario,
        request.query.dia_semana,
      );

      return reply.status(200).send(ejercicios);
    },
  );

  // ASIGNAR UNA PLANTILLA A UN SOCIO
  fastify.post(
    "/:id/asignar",
    {
      schema: {
        summary: "Asignar una rutina a un socio",
        description:
          "Asigna la plantilla a un socio activo. Desactiva las asignaciones anteriores del socio para que vea una sola rutina vigente.",
        tags: ["Rutinas"],
        params: Type.Object({ id: Type.Integer({ minimum: 1 }) }),
        body: AsignarRutinaSchema,
        response: { 201: AsignacionSchema },
        security: [{ bearerAuth: [] }],
      },

      onRequest: [fastify.authenticate, fastify.isTrainerOrAdmin],
    },

    async (request, reply) => {
      const asignacion = await rutinaRepository.asignar(
        request.params.id,
        request.user.id_usuario,
        request.body,
      );

      if (!asignacion) throw new RutinaNotFound();

      return reply.status(201).send(asignacion);
    },
  );

  // DESVINCULAR UNA RUTINA ASIGNADA
  fastify.delete(
    "/asignaciones/:id_asignacion",
    {
      schema: {
        summary: "Desvincular una rutina asignada",
        description:
          "Desactiva la asignacion del socio y registra la fecha de fin. Solo puede hacerlo el entrenador que la asigno.",
        tags: ["Rutinas"],
        params: Type.Object({ id_asignacion: Type.Integer({ minimum: 1 }) }),
        response: { 200: AsignacionSchema },
        security: [{ bearerAuth: [] }],
      },

      onRequest: [fastify.authenticate, fastify.isTrainerOrAdmin],
    },

    async (request, reply) => {
      const asignacion = await rutinaRepository.desvincular(
        request.params.id_asignacion,
        request.user.id_usuario,
      );

      if (!asignacion) throw new AsignacionNotFound();

      return reply.status(200).send(asignacion);
    },
  );

  // ELIMINAR UNA PLANTILLA DE RUTINA
  fastify.delete(
    "/:id_rutina",
    {
      schema: {
        summary: "Eliminar una plantilla de rutina",
        description:
          "Borra la rutina y sus ejercicios. Solo puede hacerlo el entrenador que la creo, y unicamente si nunca fue asignada a un socio.",
        tags: ["Rutinas"],
        params: Type.Object({ id_rutina: Type.Integer({ minimum: 1 }) }),
        response: { 204: Type.Null() },
        security: [{ bearerAuth: [] }],
      },

      onRequest: [fastify.authenticate, fastify.isTrainerOrAdmin],
    },

    async (request, reply) => {
      const idEntrenador =
        request.user.rol === "entrenador" ? request.user.id_usuario : null;

      const resultado = await rutinaRepository.eliminar(
        request.params.id_rutina,
        idEntrenador,
      );

      if (resultado === "no-existe") throw new RutinaNotFound();
      if (resultado === "tiene-asignaciones") throw new RutinaConAsignaciones();

      return reply.status(204).send(null);
    },
  );
};

export default rutinasRoutes;