# Imagen de la API de CENOVA (Fastify + TypeScript).

FROM node:22-alpine

WORKDIR /app

# Los manifiestos primero: si no cambian, Docker reutiliza la capa de
# dependencias y el build siguiente es mucho mas rapido.
COPY package.json package-lock.json ./
RUN npm ci

COPY tsconfig.json ./
COPY src ./src
RUN npm run build:ts

ENV NODE_ENV=production

# No correr como root dentro del contenedor.
USER node

EXPOSE 3000

# -o aplica el objeto "options" que exporta app.ts (ahi se registra el
#    formato "fecha-nacimiento" de AJV); sin eso la API no arranca.
# -a 0.0.0.0 es imprescindible: por defecto Fastify escucha solo en
#    localhost y nadie lo alcanzaria desde fuera del contenedor.
CMD ["node", "./node_modules/fastify-cli/cli.js", "start", "-o", "-a", "0.0.0.0", "-p", "3000", "-l", "info", "dist/app.js"]
