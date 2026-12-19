import { app } from './app.js';
import { initDatabase, pool } from './db.js';
try {
  await initDatabase();
  const port = Number(process.env.PORT ?? 3100);
  const host = process.env.HOST ?? '127.0.0.1';
  const server = app.listen(port, host, () => console.log(`User CRUD berjalan di http://${host}:${port}`));
  server.on('error', (error) => { console.error(error); void pool.end(); process.exitCode = 1; });
  const shutdown = () => { server.close(() => { void pool.end(); }); };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
} catch (error) {
  console.error('Gagal memulai. Pastikan database tersedia dan DATABASE_URL benar.', error);
  await pool.end();
  process.exitCode = 1;
}
