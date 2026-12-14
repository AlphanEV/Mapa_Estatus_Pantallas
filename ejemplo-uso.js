// Ejemplo de integración del módulo historialCaidas.js en un servidor Express con SQL Server (mssql).
// Variables de entorno necesarias: DB_SERVER, DB_NAME, DB_USER, DB_PASSWORD (ver README).
const express = require("express");
const sql = require("mssql");
const { detectarCambiosEstado, registrarEndpointHistorial } = require("./historialCaidas");

const app = express();
const config = {
  server: process.env.DB_SERVER || "localhost",
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  options: { trustServerCertificate: true },
};

const conectarDB = () => sql.connect(config);

// Aquí va la consulta propia de tu sistema. Debe devolver:
// [{ IpCliente, Nombre, Terminal, UltimaActividad, Activa (0 o 1) }, ...]
async function obtenerEstadoActual() {
  return [];
}

registrarEndpointHistorial(app, conectarDB);

// Revisa el estado de las pantallas cada minuto y registra las que pasan de activas a inactivas.
setInterval(async () => {
  const pool = await conectarDB();
  await detectarCambiosEstado(pool, sql, obtenerEstadoActual);
}, 60 * 1000);

app.listen(3000, () => console.log("Servidor de ejemplo en http://localhost:3000"));
