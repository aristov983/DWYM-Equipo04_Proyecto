import type { FastifyCorsOptions } from "@fastify/cors";
import cors from "@fastify/cors";
import fp from "fastify-plugin";

// FRONT_URL admite varios origenes separados por coma
const origenes = (process.env.FRONT_URL ?? "http://localhost:4200") //saco porq estaba todo harcodeado y ahora si apunta a la variable
  .split(",")
  .map((o) => o.trim().replace(/\/$/, ""))   // saca la barra final
  .filter(Boolean);

export default fp<FastifyCorsOptions>(async (fastify) => {
  await fastify.register(cors, {
    origin: origenes,
    methods: "*",
    credentials: true,
  });
});