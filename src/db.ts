import { Pool } from "pg";
import { DATABASE_URL } from "./env.js";

if(!DATABASE_URL) {
    throw new Error('DATABASE_URL is not set in the environment variables');
}

export const pool = new Pool({
    connectionString: DATABASE_URL,
})