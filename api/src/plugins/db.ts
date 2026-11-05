import { Pool, type PoolConfig } from "pg";

const pgConfig: PoolConfig = {
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false,
  },
};

export const myPool = new Pool(pgConfig);
