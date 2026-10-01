import {
  Type,
  type FastifyPluginAsyncTypebox,
} from "@fastify/type-provider-typebox";

import {
  RutinaCreateSchema,
  EjercicioDelDiaSchema,
} from "../../schemas/rutina-schemas.ts";
import { rutinaRepository } from "../../repositories/rutina.repository.ts";

const rutinasRoutes: FastifyPluginAsyncTypebox = async (
  fastify,
  opts,
): Promise<void> => {
  // CREAR PLANTILLA DE RUTINA
  fastify.post(
    "/rutinas",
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

  //CONSULTAR MI RUTINA DEL DIA
  fastify.get(
    "/rutinas/mis-rutinas",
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
};

export default rutinasRoutes;
