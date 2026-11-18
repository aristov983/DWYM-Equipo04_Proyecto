import {
  Type,
  type FastifyPluginAsyncTypebox,
} from "@fastify/type-provider-typebox";
import {
  PlanCreateSchema,
  PlanPatchSchema,
  PlanResponseSchema,
} from "../../schemas/plan-schemas.ts";
import { planRepository } from "../../repositories/plan.repository.ts";
import {
  PagoCreateSchema,
  PagoResponseSchema,
  PagoQuerySchema,
  PagoListadoSchema,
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
        description: "Devuelve los planes de membresía.",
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

  fastify.get(
    "/planes/:id",
    {
      schema: {
        summary: "Obtener datos de una membresia en especifico",
        description: "Devuelve el plan de membresía.",
        tags: ["Planes"],
        params: Type.Object({
          id: Type.Integer({ description: "ID del plan" }),
        }),
        response: {
          200: PlanResponseSchema,
        },
        security: [{ bearerAuth: [] }],
      },

      onRequest: [fastify.authenticate, fastify.checkAdmin],
    },

    async (request, reply) => {
      const plan = await planRepository.getById(request.params.id);

      return reply.status(200).send(plan);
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
    "/planes/:id_plan",
    {
      schema: {
        summary: "Modificar un plan.",
        description:
          "Modificar nombre, descripción, duración y estado de un plan.",
        tags: ["Planes"],
        params: Type.Object({
          id_plan: Type.Integer({ description: "ID del plan" }),
        }),
        body: PlanPatchSchema,
        response: {
          200: Type.Object({ message: Type.String() }),
        },
        security: [{ bearerAuth: [] }],
      },
      onRequest: [fastify.authenticate, fastify.checkAdmin],
    },
    async (request, reply) => {
      await planRepository.update(request.params.id_plan, request.body);

      return reply.status(200).send({ message: "Plan adecuado exitosamente." });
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
  fastify.get(
    "/pagos",
    {
      schema: {
        summary: "Listar pagos",
        description:
          "Devuelve los pagos paginados junto con el socio y el plan de cada uno, la cantidad total y el monto total que cumplen los filtros. Filtros opcionales por id de membresía, id de socio y rango de fecha de pago. Requiere ser administrador.",
        tags: ["Pagos"],
        querystring: PagoQuerySchema,
        response: { 200: PagoListadoSchema },
        security: [{ bearerAuth: [] }],
      },

      onRequest: [fastify.authenticate, fastify.checkAdmin],
    },

    async (request, reply) => {
      const filtros = request.query;

      // Las fechas ISO (YYYY-MM-DD) se pueden comparar como texto.
      if (
        filtros.fecha_desde &&
        filtros.fecha_hasta &&
        filtros.fecha_desde > filtros.fecha_hasta
      ) {
        throw fastify.httpErrors.badRequest(
          "fecha_desde no puede ser posterior a fecha_hasta",
        );
      }

      const listado = await pagoRepository.getAll(filtros);
      return reply.status(200).send(listado);
    },
  );

  fastify.post(
    "/pagos",
    {
      schema: {
        summary: "Registrar un pago",
        description:
          "Registra un pago contra una membresía (id_membresia) o contra el socio (id_socio), en cuyo caso se aplica a su membresía activa. Hay que mandar uno de los dos. El monto no puede superar el saldo pendiente (no se admite saldo a favor): devuelve 400 si lo supera y 409 si la membresía ya está paga. Requiere ser administrador.",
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
      const { id_membresia, id_socio } = request.body;

      // Exactamente uno de los dos: ni ninguno, ni los dos.
      if ((id_membresia === undefined) === (id_socio === undefined)) {
        throw fastify.httpErrors.badRequest(
          "Debe enviar id_membresia o id_socio (uno solo de los dos)",
        );
      }

      const pago = await pagoRepository.create(
        request.user.id_usuario,
        request.body,
      );

      return reply.status(201).send(pago);
    },
  );
};

export default finanzasRoutes;
