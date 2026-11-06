import type { FastifyCorsOptions } from "@fastify/cors";
import cors from "@fastify/cors";
import fp from "fastify-plugin";

// CORS_ORIGINS admite varios origenes separados por coma.
// FRONT_URL queda para armar enlaces (mails), que necesita uno solo.
const origenes = (process.env.CORS_ORIGINS ?? process.env.FRONT_URL ?? "http://localhost:4200")
  .split(",")
  .map((o) => o.trim().replace(/\/$/, ""))
  .filter(Boolean);

export default fp<FastifyCorsOptions>(async (fastify) => {
  await fastify.register(cors, {
    origin: origenes,
    methods: "*",
    credentials: true,
  });
});