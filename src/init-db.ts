import { initDatabase, pool } from './db.js';
try {
  await initDatabase();
  console.log('Tabel users siap.');
} catch (error) {
  console.error('Gagal menyiapkan database:', error);
  process.exitCode = 1;
} finally {
  await pool.end();
}
