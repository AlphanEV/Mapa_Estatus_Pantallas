-- Tabla de ejemplo para SQL Server, reconstruida a partir de historialCaidas.js
CREATE TABLE dbo.Historial_Caidas (
    Id              INT IDENTITY PRIMARY KEY,
    Ubicacion       NVARCHAR(255) NULL,
    IpCliente       VARCHAR(50)   NOT NULL,
    Terminal        VARCHAR(20)   NULL,
    UltimaActividad DATETIME      NULL,
    FechaDeteccion  DATETIME      NOT NULL DEFAULT GETDATE()
);
