import * as path from "node:path";
import AutoLoad, { type AutoloadPluginOptions } from "@fastify/autoload";
import { type FastifyPluginAsync, type FastifyServerOptions } from "fastify";
import { fileURLToPath } from "node:url";
import { registrarFormatoFechaNacimiento } from "./schemas/validators/fecha-nacimiento.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export type AppOptions = {
  // Place your custom options for app below here.
} & Partial<AutoloadPluginOptions> &
  Pick<FastifyServerOptions, "ajv">;

// Pass --options via CLI arguments in command to enable these options.
// (los scripts de package.json usan `fastify start -o` / `fastify dev -o`,
// asi que esto se aplica como opciones reales de la instancia de Fastify,
// no solo como opciones del plugin `app`).
const options: AppOptions = {
  ajv: {
    customOptions: {
      strict: false, // Previene el crash de AJV en el build de producción
    },
    // Ver src/schemas/validators/fecha-nacimiento.ts (issue #33): registra
    // el formato "fecha-nacimiento" para que TypeBox pueda validarlo en el
    // schema en vez de dejarselo a la restriccion CHECK de la base.
    plugins: [registrarFormatoFechaNacimiento],
  },
};

const app: FastifyPluginAsync<AppOptions> = async (
  fastify,
  opts,
): Promise<void> => {
  // Place here your custom code!

  //sin cabecera de cache porque sino hay que refrescar la pagina y no se actualizan los datos
  fastify.addHook("onSend", async (request, reply) => {
    reply.header("cache-control", "no-store");
  });
  // Do not touch the following lines

  // This loads all plugins defined in plugins
  // those should be support plugins that are reused
  // through your application
  // eslint-disable-next-line no-void
  void fastify.register(AutoLoad, {
    dir: path.join(__dirname, "plugins"),
    options: opts,
    forceESM: true,
  });

  // This loads all plugins defined in routes
  // define your routes in one of these
  // eslint-disable-next-line no-void
  void fastify.register(AutoLoad, {
    dir: path.join(__dirname, "routes"),
    options: opts,
    forceESM: true,
  });
};

export default app;
export { app, options };
