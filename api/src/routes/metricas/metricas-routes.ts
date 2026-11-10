import {
  Type,
  type FastifyPluginAsyncTypebox,
} from "@fastify/type-provider-typebox";

import {
  MetricaSchema,
  MetricaCreateSchema,
} from "../../schemas/metrica-schemas.ts";
import { metricaRepository } from "../../repositories/metrica.repository.ts";

const metricasRoutes: FastifyPluginAsyncTypebox = async (
  fastify,
  opts,
): Promise<void> => {
  // MI HISTORIAL
  fastify.get(
    "/mis-metricas",
    {
      schema: {
        summary: "Ver mi historial de métricas",
        description:
          "Devuelve las mediciones de peso y altura del socio autenticado, de la más reciente a la más antigua.",
        tags: ["Métricas"],
        querystring: Type.Object({
          limite: Type.Optional(
            Type.Integer({ minimum: 1, maximum: 365, default: 50 }),
          ),
        }),
        response: { 200: Type.Array(MetricaSchema) },
        security: [{ bearerAuth: [] }],
      },
      onRequest: [fastify.authenticate],
    },
    async (request, reply) => {
      const metricas = await metricaRepository.listarPorSocio(
        request.user.id_usuario,
        request.query.limite,
      );

      return reply.status(200).send(metricas);
    },
  );

  // REGISTRAR MI PESO
  fastify.post(
    "/mis-metricas",
    {
      schema: {
        summary: "Registrar mi medición",
        description: "El socio registra su peso y/o altura.",
        tags: ["Métricas"],
        body: MetricaCreateSchema,
        response: { 201: MetricaSchema },
        security: [{ bearerAuth: [] }],
      },
      onRequest: [fastify.authenticate],
    },
    async (request, reply) => {
      // id_entrenador en null la cargo el propio socio
      const metrica = await metricaRepository.registrar(
        request.user.id_usuario,
        null,
        request.body,
      );

      return reply.status(201).send(metrica);
    },
  );

  // HISTORIAL DE UN SOCIO
  fastify.get(
    "/socio/:id_socio",
    {
      schema: {
        summary: "Ver el historial de métricas de un socio",
        description:
          "Para entrenadores y administradores. Devuelve las mediciones del socio indicado.",
        tags: ["Métricas"],
        params: Type.Object({ id_socio: Type.Integer({ minimum: 1 }) }),
        querystring: Type.Object({
          limite: Type.Optional(
            Type.Integer({ minimum: 1, maximum: 365, default: 50 }),
          ),
        }),
        response: { 200: Type.Array(MetricaSchema) },
        security: [{ bearerAuth: [] }],
      },
      onRequest: [fastify.authenticate, fastify.isTrainerOrAdmin],
    },
    async (request, reply) => {
      const metricas = await metricaRepository.listarPorSocio(
        request.params.id_socio,
        request.query.limite,
      );

      return reply.status(200).send(metricas);
    },
  );

  // REGISTRAR LA MEDICION DE UN SOCIO
  fastify.post(
    "/socio/:id_socio",
    {
      schema: {
        summary: "Registrar la medición de un socio",
        description:
          "Para entrenadores y administradores. Si ya hay una medición de esa fecha, se actualiza.",
        tags: ["Métricas"],
        params: Type.Object({ id_socio: Type.Integer({ minimum: 1 }) }),
        body: MetricaCreateSchema,
        response: { 201: MetricaSchema },
        security: [{ bearerAuth: [] }],
      },
      onRequest: [fastify.authenticate, fastify.isTrainerOrAdmin],
    },
    async (request, reply) => {

      const idEntrenador =
        request.user.rol === "entrenador" ? request.user.id_usuario : null; //la base exige que sea id_entrenador con rol de entrenador entonces si lo registra admin va en null sino se rechaza

      const metrica = await metricaRepository.registrar(
        request.params.id_socio,
        idEntrenador,
        request.body,
      );

      return reply.status(201).send(metrica);
    },
  );
};

export default metricasRoutes;
