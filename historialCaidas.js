// historialCaidas.js
// Módulo autocontenido: detección de caídas + endpoint de historial.
// Requiere que le pases el pool de conexión ya abierto del proyecto destino.

const NOMBRE_TABLA = "Historial_Caidas";
const MINUTOS_INACTIVIDAD = 5;

let estadoAnterior = {}; // { ip: true/false }

/**
 * Revisa el estado actual de los dispositivos y registra en la tabla
 * cuando alguno pasa de activo a inactivo.
 *
 * @param {object} pool - Pool de conexión SQL ya conectado (mssql)
 * @param {object} sql - Módulo `mssql` (para los tipos .VarChar, .DateTime, etc.)
 * @param {function} obtenerEstadoActual - Función async que regresa un arreglo de objetos:
 *    [{ IpCliente, Nombre, Terminal, UltimaActividad, Activa (0 o 1) }, ...]
 *    AQUÍ ES DONDE CONECTAS LA QUERY PROPIA DEL PROYECTO DESTINO.
 */
async function detectarCambiosEstado(pool, sql, obtenerEstadoActual) {
  try {
    const dispositivos = await obtenerEstadoActual();

    for (const d of dispositivos) {
      const ip = d.IpCliente;
      const activaAhora = d.Activa === 1;
      const activaAntes = estadoAnterior[ip];

      if (activaAhora === false && activaAntes !== false) {
        try {
          await pool.request()
            .input("Ubicacion", sql.NVarChar(255), d.Nombre?.trim() ?? null)
            .input("IpCliente", sql.VarChar(50), ip)
            .input("Terminal", sql.VarChar(20), d.Terminal ?? null)
            .input("UltimaActividad", sql.DateTime, d.UltimaActividad ?? null)
            .query(`
              INSERT INTO dbo.${NOMBRE_TABLA}
                (Ubicacion, IpCliente, Terminal, UltimaActividad)
              VALUES (@Ubicacion, @IpCliente, @Terminal, @UltimaActividad)
            `);
        } catch (dbErr) {
          console.error("Error al guardar historial en DB:", dbErr);
        }
      }

      estadoAnterior[ip] = activaAhora;
    }
  } catch (err) {
    console.error("Error al detectar cambios de estado:", err);
  }
}

/**
 * Registra el endpoint GET que expone el historial guardado en la tabla.
 * @param {object} app - Instancia de Express
 * @param {function} conectarDB - Función async que regresa el pool conectado
 * @param {string} ruta - Ruta del endpoint, por defecto "/api/historial-caidas"
 */
function registrarEndpointHistorial(app, conectarDB, ruta = "/api/historial-caidas") {
  app.get(ruta, async (req, res) => {
    try {
      const pool = await conectarDB();
      const resultado = await pool.request().query(`
        SELECT TOP 200
          Ubicacion       AS nombre,
          IpCliente       AS ip,
          Terminal        AS terminal,
          FechaDeteccion  AS fechaDeteccion
        FROM dbo.${NOMBRE_TABLA}
        ORDER BY FechaDeteccion DESC
      `);
      res.json(resultado.recordset);
    } catch (err) {
      console.error("Error al consultar historial:", err);
      res.status(500).json({ error: "Error al consultar el historial" });
    }
  });
}

module.exports = { detectarCambiosEstado, registrarEndpointHistorial };