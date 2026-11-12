import {
  Type,
  type FastifyPluginAsyncTypebox,
} from "@fastify/type-provider-typebox";
import {
  NovedadAdminSchema,
  NovedadCreateSchema,
  NovedadDeleteResponseSchema,
  NovedadParamsSchema,
  NovedadPatchSchema,
  NovedadPublicSchema,
} from "../../schemas/novedad-schemas.ts";
import { novedadRepository } from "../../repositories/novedad.repository.ts";
import {
  subirImagenDeNovedad,
  TIPOS_PERMITIDOS,
} from "../../services/storage.ts";
import {
  ArchivoFaltante,
  ArchivoDemasiadoGrande,
  ArchivoInvalido,
} from "../../errors/archivoErrors.ts";

const novedadesRoutes: FastifyPluginAsyncTypebox = async (
  fastify,
  opts,
): Promise<void> => {
  fastify.get(
    "/",
    {
      schema: {
        summary: "Obtener novedades",
        description: "Obtener novedades publicadas, no requiere autenticación.",
        tags: ["Novedades"],
        response: { 200: Type.Array(NovedadPublicSchema) },
      },
    },
    async (request, reply) => {
      const novedades = await novedadRepository.getActivas();

      reply.status(200).send(novedades);
    },
  );
  fastify.get(
    "/todas",
    {
      schema: {
        summary: "Obtener todas las novedades (Admin)",
        description:
          "Obtener absolutamente todas las novedades, incluidos borradores. Requiere rol Admin.",
        tags: ["Novedades"],
        response: { 200: Type.Array(NovedadAdminSchema) },
        security: [{ bearerAuth: [] }],
      },
      onRequest: [fastify.authenticate, fastify.checkAdmin],
    },
    async (request, reply) => {
      const novedades = await novedadRepository.getTodas();

      reply.status(200).send(novedades);
    },
  );
  fastify.post(
    "/",
    {
      schema: {
        summary: "Crear novedad (Admin)",
        description:
          "Crea una nueva novedad registrando la fecha actual y el autor autenticado. Requiere rol Admin.",
        tags: ["Novedades"],
        body: NovedadCreateSchema,
        response: { 201: NovedadAdminSchema },
        security: [{ bearerAuth: [] }],
      },
      onRequest: [fastify.authenticate, fastify.checkAdmin],
    },
    async (request, reply) => {
      const idAutor = request.user.id_usuario;

      const nuevaNovedad = await novedadRepository.create(
        request.body,
        idAutor,
      );

      reply.status(201).send(nuevaNovedad);
    },
  );

  //SUBIR LA IMAGEN DE UNA NOVEDAD
  fastify.post(
    "/imagen",
    {
      schema: {
        summary: "Subir la imagen de una novedad",
        description:
          "Guarda la imagen en el bucket de novedades y devuelve su URL pública, para usarla como imagen_url al crear o editar.",
        tags: ["Novedades"],
        consumes: ["multipart/form-data"],
        body: Type.Object({
          file: Type.String({
            format: "binary",
            description: "La imagen a subir.",
          }),
        }),
        response: {
          200: Type.Object({ imagen_url: Type.String() }),
        },
        security: [{ bearerAuth: [] }],
      },

      validatorCompiler: () => () => true,

      onRequest: [fastify.authenticate, fastify.checkAdmin],
    },
    async (request, reply) => {
      const archivo = await request.file();

      if (!archivo) throw new ArchivoFaltante();

      if (!TIPOS_PERMITIDOS.includes(archivo.mimetype)) {
        throw new ArchivoInvalido();
      }

      const contenido = await archivo.toBuffer();

      if (archivo.file.truncated) throw new ArchivoDemasiadoGrande();

      const imagenUrl = await subirImagenDeNovedad(contenido, archivo.mimetype);

      return reply.status(200).send({ imagen_url: imagenUrl });
    },
  );

  fastify.get(
    "/:id",
    {
      schema: {
        summary: "Ver una novedad publicada",
        description:
          "Devuelve una novedad por su id. Solo las publicadas: los borradores " +
          "no son accesibles desde esta ruta.",
        tags: ["Novedades"],
        params: NovedadParamsSchema,
        response: { 200: NovedadPublicSchema },
      },
    },
    async (request, reply) => {
      const novedad = await novedadRepository.getPublicadaPorId(
        request.params.id,
      );

      if (!novedad) {
        throw fastify.httpErrors.notFound("Novedad no encontrada");
      }

      return reply.status(200).send(novedad);
    },
  );
  fastify.patch(
    "/:id",
    {
      schema: {
        summary: "Actualizar novedad (Admin)",
        description:
          "Permite modificar título, contenido y/o visibilidad (publicada) de una novedad existente.",
        tags: ["Novedades"],
        params: NovedadParamsSchema,
        body: NovedadPatchSchema,
        response: {
          200: NovedadAdminSchema,
          404: Type.Object({ message: Type.String() }),
        },
        security: [{ bearerAuth: [] }],
      },
      onRequest: [fastify.authenticate, fastify.checkAdmin],
    },
    async (request, reply) => {
      const { id } = request.params;
      const novedadActualizada = await novedadRepository.update(
        id,
        request.body,
      );

      if (!novedadActualizada) {
        return reply.status(404).send({ message: "Novedad no encontrada" });
      }

      reply.status(200).send(novedadActualizada);
    },
  );

  fastify.delete(
    "/:id",
    {
      schema: {
        summary: "Eliminar novedad (Admin)",
        description:
          "Elimina permanentemente una novedad por su ID. Requiere rol Admin.",
        tags: ["Novedades"],
        params: NovedadParamsSchema,
        response: {
          200: NovedadDeleteResponseSchema,
          404: Type.Object({ message: Type.String() }),
        },
        security: [{ bearerAuth: [] }],
      },
      onRequest: [fastify.authenticate, fastify.checkAdmin],
    },
    async (request, reply) => {
      const { id } = request.params;
      const eliminada = await novedadRepository.delete(id);

      if (!eliminada) {
        return reply.status(404).send({ message: "Novedad no encontrada" });
      }

      reply.status(200).send({
        message: "Novedad eliminada correctamente",
        id_novedad: id,
      });
    },
  );
};

export default novedadesRoutes;
