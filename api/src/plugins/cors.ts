import type { FastifyCorsOptions } from "@fastify/cors";
import cors from "@fastify/cors";
import fp from "fastify-plugin";

export default fp<FastifyCorsOptions>(async (fastify) => {
  await fastify.register(cors, {
    origin: [
      "http://localhost:4200",
      "https://dwym-equipo04-front.emmanuel-aristov.workers.dev",
      "https://cenova.online",
      "https://www.cenova.online",
    ],
    methods: "*",
    credentials: true,
  });
});
