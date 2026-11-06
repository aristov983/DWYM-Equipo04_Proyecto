import fp from "fastify-plugin";
import swagger from "@fastify/swagger";
import swaggerui from "@fastify/swagger-ui";

export default fp(async function (fastify) {
  // 1. Registramos el generador de la especificación
  await fastify.register(swagger, {
    mode: "dynamic",
    openapi: {
      openapi: "3.0.0",
      info: {
        title: "CENOVA API",
        description:
          "Plataforma de gestión deportiva: usuarios, membresías, pagos, rutinas y novedades.",
        version: "0.1.0",
      },
      servers: [
        {
          url: process.env.API_URL ?? "http://localhost:3000",
          description: process.env.API_URL ? "Producción" : "Desarrollo",
        },
      ],
      components: {
        securitySchemes: {
          bearerAuth: {
            type: "http",
            scheme: "bearer",
            bearerFormat: "JWT",
          },
        },
      },
    },
  });

  // 2. Registramos la interfaz UI
  await fastify.register(swaggerui, {
    routePrefix: "/docs",
    uiConfig: {
      docExpansion: "none",
      deepLinking: false,
    },
  });
});
