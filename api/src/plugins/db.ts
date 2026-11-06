import { Pool, type PoolConfig } from "pg";

const pgConfig: PoolConfig = process.env.DATABASE_URL
  ? {
      connectionString: process.env.DATABASE_URL,
      // supabase exije TSL
      ssl: { rejectUnauthorized: false },
    }
  : {};

export const myPool = new Pool(pgConfig);