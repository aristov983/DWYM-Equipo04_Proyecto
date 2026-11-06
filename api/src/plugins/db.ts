import { Pool, type PoolConfig } from "pg";

const url = process.env.DATABASE_URL;

//postgres local no habla ssl pero supabase lo exige asi q queda condicional
const esLocal = !!url && /localhost|127\.0\.0\.1/.test(url);

const pgConfig: PoolConfig = url
  ? {
      connectionString: url,
      ...(esLocal ? {} : { ssl: { rejectUnauthorized: false } }),
    }
  : {};

export const myPool = new Pool(pgConfig);