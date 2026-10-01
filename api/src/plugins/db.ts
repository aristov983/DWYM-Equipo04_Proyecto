import { Pool, type PoolConfig } from "pg";

// No se inserta contenido en PoolConfig dado que usa las variables de entorno (.env) por defecto.
const pgConfig: PoolConfig = {
  //   host: process.env.PGHOST || 'localhost',
  //   port: parseInt(process.env.PGPORT || '5432'),
  //   user: process.env.PGUSER || 'ucu',
  //   password: process.env.PGPASSWORD || 'secretpassword',
  //   database: process.env.PGDATABASE || 'proyecto',
  //   max: 10,
  //   idleTimeoutMillis: 10000,
};

export const myPool = new Pool(pgConfig);
