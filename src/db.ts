import 'dotenv/config';
import pg from 'pg';
import { readFile } from 'node:fs/promises';

export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL ?? 'postgresql://localhost:5432/latihan_node',
  connectionTimeoutMillis: 5000,
});
pool.on('error', (error) => console.error('Koneksi PostgreSQL terputus:', error.message));
export async function initDatabase(): Promise<void> {
  await pool.query(await readFile(new URL('../sql/schema.sql', import.meta.url), 'utf8'));
}
