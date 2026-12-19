import express from "express";
import type { ErrorRequestHandler } from "express";
import { fileURLToPath } from "node:url";
import { pool } from "./db.js";

export const app = express();
app.disable("x-powered-by");
// Flutter web runs on a separate local origin. Production origins are opt-in.
const allowedOrigins = new Set(
  (process.env.CORS_ORIGINS ?? "").split(",").map((origin) => origin.trim()).filter(Boolean),
);
app.use("/api", (req, res, next) => {
  const origin = req.get("Origin");
  const localOrigin = origin && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
  res.vary("Origin");
  if (origin && (localOrigin || allowedOrigins.has(origin))) {
    res.set("Access-Control-Allow-Origin", origin);
    res.set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
    res.set("Access-Control-Allow-Headers", "Content-Type");
    if (req.method === "OPTIONS") {
      res.sendStatus(204);
      return;
    }
  }
  next();
});
app.use(express.json({ limit: "16kb" }));
app.get("/api/health", async (_req, res) => {
  await pool.query("SELECT 1");
  res.json({ status: "ok", database: "connected" });
});
function validId(value: unknown): number | null {
  if (typeof value !== "string" && typeof value !== "number") return null;
  if (!/^\d+$/.test(String(value))) return null;
  const id = Number(value);
  return Number.isInteger(id) && id > 0 && id <= 2147483647 ? id : null;
}
function validate(body: unknown): string | null {
  if (!body || typeof body !== "object" || Array.isArray(body))
    return "Data user tidak valid.";
  const { nama, email, umur, saldo } = body as Record<string, unknown>;
  if (typeof nama !== "string" || !nama.trim()) return "Nama wajib diisi.";
  if (
    typeof email !== "string" ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
  )
    return "Format email tidak valid.";
  if (
    umur !== undefined &&
    umur !== null &&
    (typeof umur !== "number" ||
      !Number.isInteger(umur) ||
      umur < 0 ||
      umur > 2147483647)
  )
    return "Umur harus berupa bilangan bulat positif atau nol.";
  if (
    saldo !== undefined &&
    (typeof saldo !== "number" ||
      !Number.isFinite(saldo) ||
      saldo < 0 ||
      saldo > 3.4028234663852886e38)
  )
    return "Saldo harus berupa angka positif atau nol dalam rentang REAL.";
  return null;
}
app.get("/api/users", async (_req, res) => {
  const result = await pool.query(
    "SELECT id, nama, email, umur, saldo FROM users ORDER BY id",
  );
  res.json(result.rows);
});
app.get("/api/users/:id", async (req, res) => {
  const id = validId(req.params.id);
  if (id === null) {
    res.status(400).json({ message: "ID tidak valid." });
    return;
  }
  const result = await pool.query(
    "SELECT id, nama, email, umur, saldo FROM users WHERE id = $1",
    [id],
  );
  if (!result.rowCount) {
    res.status(404).json({ message: "User tidak ditemukan." });
    return;
  }
  res.json(result.rows[0]);
});
app.post("/api/users", async (req, res) => {
  const error = validate(req.body);
  if (error) {
    res.status(400).json({ message: error });
    return;
  }
  const id = validId(req.body.id);
  if (id === null) {
    res.status(400).json({ message: "ID harus bilangan bulat 1–2147483647." });
    return;
  }
  const { nama, email, umur, saldo } = req.body;
  const result = await pool.query(
    "INSERT INTO users (id, nama, email, umur, saldo) VALUES ($1, $2, $3, $4, $5) RETURNING *",
    [id, nama.trim(), email.trim().toLowerCase(), umur ?? null, saldo ?? 0],
  );
  res.status(201).json(result.rows[0]);
});
app.put("/api/users/:id", async (req, res) => {
  const id = validId(req.params.id);
  if (id === null) {
    res.status(400).json({ message: "ID tidak valid." });
    return;
  }
  const error = validate(req.body);
  if (error) {
    res.status(400).json({ message: error });
    return;
  }
  const { nama, email, umur, saldo } = req.body;
  const result = await pool.query(
    "UPDATE users SET nama=$1, email=$2, umur=$3, saldo=$4 WHERE id=$5 RETURNING *",
    [nama.trim(), email.trim().toLowerCase(), umur ?? null, saldo ?? 0, id],
  );
  if (!result.rowCount) {
    res.status(404).json({ message: "User tidak ditemukan." });
    return;
  }
  res.json(result.rows[0]);
});
app.delete("/api/users/:id", async (req, res) => {
  const id = validId(req.params.id);
  if (id === null) {
    res.status(400).json({ message: "ID tidak valid." });
    return;
  }
  const result = await pool.query(
    "DELETE FROM users WHERE id=$1 RETURNING id",
    [id],
  );
  if (!result.rowCount) {
    res.status(404).json({ message: "User tidak ditemukan." });
    return;
  }
  res.status(204).end();
});
app.use("/api", (_req, res) => {
  res.status(404).json({ message: "Endpoint tidak ditemukan." });
});
app.use(express.static(fileURLToPath(new URL("../public", import.meta.url))));
const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error.code === "23505") {
    res.status(409).json({
      message:
        error.constraint === "users_pkey"
          ? "ID sudah digunakan."
          : "Email sudah digunakan.",
    });
    return;
  }
  if (error.type === "entity.parse.failed") {
    res.status(400).json({ message: "JSON tidak valid." });
    return;
  }
  if (error.type === "entity.too.large") {
    res.status(413).json({ message: "Data terlalu besar." });
    return;
  }
  console.error(error);
  res
    .status(500)
    .json({ message: "Terjadi kesalahan server. Periksa koneksi database." });
};
app.use(errorHandler);

export default app;
