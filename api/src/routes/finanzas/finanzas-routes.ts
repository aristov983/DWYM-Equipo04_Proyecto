import {
  Type,
  type FastifyPluginAsyncTypebox,
} from "@fastify/type-provider-typebox";
import {
  PlanCreateSchema,
  PlanResponseSchema,
} from "../../schemas/plan-schemas.ts";
import { planRepository } from "../../repositories/plan.repository.ts";
import {
  PagoCreateSchema,
  PagoResponseSchema,
  MiEstadoCuentaSchema,
} from "../../schemas/pago-schemas.ts";
import { pagoRepository } from "../../repositories/pago.repository.ts";

const finanzasRoutes: FastifyPluginAsyncTypebox = async (
  fastify,
  opts,
): Promise<void> => {
  //Rutas /planes
  fastify.get(
    "/planes",
    {
      schema: {
        summary: "Listar los planes",
        description:
          "Devuelve los planes de membresía.",
        tags: ["Planes"],
        querystring: Type.Object({
          activo: Type.Optional(Type.Boolean()),
        }),
        response: {
          200: Type.Array(PlanResponseSchema),
        },
        security: [{ bearerAuth: [] }],
      },

      onRequest: [fastify.authenticate, fastify.checkAdmin],
    },

    async (request, reply) => {
      const planes = await planRepository.getAll(request.query.activo);

      return reply.status(200).send(planes);
    },
  );

  fastify.post(
    "/planes",
    {
      schema: {
        summary: "Crear un plan",
        description:
          "Permite a un administrador crear un plan de membresía o una opción comercial.",
        tags: ["Planes"],
        body: PlanCreateSchema,
        response: {
          201: PlanResponseSchema,
        },
        security: [{ bearerAuth: [] }],
      },

      onRequest: [fastify.authenticate, fastify.checkAdmin],
    },

    async (request, reply) => {
      const plan = await planRepository.create(request.body);

      return reply.status(201).send(plan);
    },
  );
  fastify.post(
    "/planes/:id_socio",
    {
      schema: {
        summary: "Asociar un plan de pagos a un socio.",
        description:
          "Permite asociar un plan de pagos a un socio según id. Requiere ser administrador.",
        tags: ["Planes"],
        params: Type.Object({
          id_socio: Type.Integer({ description: "ID del socio" }),
        }),
        body: Type.Object({
          id_plan: Type.Integer({ description: "ID del plan a contratar" }),
        }),
        response: {
          201: Type.Object({ message: Type.String() }),
        },
        security: [{ bearerAuth: [] }],
      },
      onRequest: [fastify.authenticate, fastify.checkAdmin],
    },
    async (request, reply) => {
      await planRepository.asociate(
        request.params.id_socio,
        request.body.id_plan,
      );

      return reply
        .status(201)
        .send({ message: "Membresía creada exitosamente" });
    },
  );
  fastify.get(
    "/mis-pagos",
    {
      schema: {
        summary: "Ver mi estado de cuenta",
        description:
          "Devuelve la membresia activa del socio autenticado, su saldo y el historial de pagos.",
        tags: ["Finanzas"],
        response: { 200: MiEstadoCuentaSchema },
        security: [{ bearerAuth: [] }],
      },
      onRequest: [fastify.authenticate],
    },
    async (request, reply) => {
      const estado = await pagoRepository.getMiEstadoDeCuenta(
        request.user.id_usuario,
      );
      return reply.status(200).send(estado);
    },
  );

  fastify.patch(
    "/planes/:id_socio/cancelar",
    {
      schema: {
        summary: "Cancelar la membresía activa de un socio.",
        description:
          "Busca la membresía actualmente activa del socio y cambia su estado a cancelada. Requiere ser administrador.",
        tags: ["Planes"],
        params: Type.Object({
          id_socio: Type.Integer({ description: "ID del socio" }),
        }),
        response: {
          200: Type.Object({ message: Type.String() }),
        },
        security: [{ bearerAuth: [] }],
      },
      onRequest: [fastify.authenticate, fastify.checkAdmin],
    },
    async (request, reply) => {
      await planRepository.cancelarMembresia(request.params.id_socio);

      return reply
        .status(200)
        .send({ message: "Membresía cancelada exitosamente." });
    },
  );

  //Rutas /pagos
  fastify.post(
    "/pagos",
    {
      schema: {
        summary: "Registrar un pago",
        description:
          "Registra un pago realizado por un socio contra una de sus membresías, para mantener el historial financiero al día. Requiere ser administrador.",
        tags: ["Pagos"],
        body: PagoCreateSchema,
        response: {
          201: PagoResponseSchema,
        },
        security: [{ bearerAuth: [] }],
      },

      onRequest: [fastify.authenticate, fastify.checkAdmin],
    },

    async (request, reply) => {
      const pago = await pagoRepository.create(
        request.user.id_usuario,
        request.body,
      );

      return reply.status(201).send(pago);
    },
  );
};

export default finanzasRoutes;
