import fp from "fastify-plugin";
import multipart from "@fastify/multipart";

export const TAMANIO_MAXIMO_BYTES = 2 * 1024 * 1024; //2mb limite en supabase storage

export default fp(async (fastify) => {
  await fastify.register(multipart, {
    limits: {
      fileSize: TAMANIO_MAXIMO_BYTES,
      files: 1,
    },
  });
});