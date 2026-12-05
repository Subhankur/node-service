import { Pool } from "pg";
import { DATABASE_URL } from "./env.js";

const pool = new Pool({
    connectionString: DATABASE_URL,
})

async function connect() {
    try {
        const res = await pool.query('SELECT COUNT(*) FROM notes');
        console.log(res.rows);
    } catch (error) {
        console.error('Error connecting to the database', error);
        process.exit(1);
    } finally {
        await pool.end();
    }
}

connect();