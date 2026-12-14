# Historial de caídas de pantallas

Módulo de Node.js que detecta cuándo una pantalla o dispositivo de un mapa de estatus pasa de activo a inactivo, registra cada caída en SQL Server y expone el historial mediante un endpoint. Está pensado para integrarse en el servidor de un mapa de estatus.

> **Versión de muestra.** Es una versión pública del módulo que desarrollé durante mi servicio social. Incluye solo la lógica de historial, sin el mapa ni datos reales. Para usarlo se conecta a tu propia consulta de estado.

## Qué hace

- **Detecta cambios de estado.** Compara el estado actual de cada dispositivo con el anterior y registra solo el paso de activo a inactivo, para no duplicar registros mientras siga caído.
- **Guarda el historial.** Inserta la ubicación, la dirección IP, la terminal y la última actividad del dispositivo en la tabla `Historial_Caidas`, con la fecha de detección.
- **Expone el historial.** Registra un endpoint `GET /api/historial-caidas` con las últimas 200 caídas, de la más reciente a la más antigua.
- **Es independiente.** Recibe el pool de conexión y la función que consulta el estado, así que se adapta a cualquier proyecto.

## Tecnologías

Node.js, Express y SQL Server (`mssql`).

## Cómo usarlo

1. Ejecuta `schema.sql` en tu base de datos.
2. Instala las dependencias: `npm install`.
3. Integra el módulo como se ve en `ejemplo-uso.js`:

```js
const { detectarCambiosEstado, registrarEndpointHistorial } = require("./historialCaidas");

registrarEndpointHistorial(app, conectarDB);                       // expone GET /api/historial-caidas
await detectarCambiosEstado(pool, sql, obtenerEstadoActual);       // llámalo periódicamente
```

La función `obtenerEstadoActual` debe devolver un arreglo como este:

```js
[{ IpCliente: "10.0.0.5", Nombre: "Pantalla sala 1", Terminal: "T1", UltimaActividad: new Date(), Activa: 1 }]
```

Variables de entorno del ejemplo: `DB_SERVER`, `DB_NAME`, `DB_USER` y `DB_PASSWORD`.
