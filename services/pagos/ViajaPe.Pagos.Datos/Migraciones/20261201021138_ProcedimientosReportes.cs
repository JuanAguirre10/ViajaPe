using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ViajaPe.Pagos.Datos.Migraciones
{
    public partial class ProcedimientosReportes : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql(@"
CREATE OR ALTER PROCEDURE pagos.usp_VentasPorDia
    @Desde DATE,
    @Hasta DATE
AS
BEGIN
    SET NOCOUNT ON;
    WITH Dias AS (
        SELECT CAST(@Desde AS DATE) AS Fecha
        UNION ALL
        SELECT DATEADD(DAY, 1, Fecha) FROM Dias WHERE Fecha < @Hasta
    )
    SELECT CAST(d.Fecha AS DATETIME2) AS Fecha,
           COUNT(p.Id) AS Operaciones,
           ISNULL(SUM(p.CantidadBoletos), 0) AS Boletos,
           CAST(ISNULL(SUM(p.Monto), 0) AS DECIMAL(12, 2)) AS Monto
    FROM Dias d
    LEFT JOIN pagos.Pagos p ON CAST(p.Fecha AS DATE) = d.Fecha AND p.Estado = 'Aprobado'
    GROUP BY d.Fecha
    ORDER BY d.Fecha
    OPTION (MAXRECURSION 400);
END");

            migrationBuilder.Sql(@"
CREATE OR ALTER PROCEDURE pagos.usp_VentasPorRuta
    @Desde DATE,
    @Hasta DATE
AS
BEGIN
    SET NOCOUNT ON;
    SELECT p.Ruta,
           COUNT(*) AS Operaciones,
           SUM(p.CantidadBoletos) AS Boletos,
           CAST(SUM(p.Monto) AS DECIMAL(12, 2)) AS Monto
    FROM pagos.Pagos p
    WHERE p.Estado = 'Aprobado'
      AND p.Fecha >= @Desde AND p.Fecha < DATEADD(DAY, 1, @Hasta)
    GROUP BY p.Ruta
    ORDER BY Monto DESC;
END");

            migrationBuilder.Sql(@"
CREATE OR ALTER PROCEDURE pagos.usp_VentasPorMetodo
    @Desde DATE,
    @Hasta DATE
AS
BEGIN
    SET NOCOUNT ON;
    SELECT p.Metodo,
           COUNT(*) AS Operaciones,
           CAST(SUM(p.Monto) AS DECIMAL(12, 2)) AS Monto
    FROM pagos.Pagos p
    WHERE p.Estado = 'Aprobado'
      AND p.Fecha >= @Desde AND p.Fecha < DATEADD(DAY, 1, @Hasta)
    GROUP BY p.Metodo
    ORDER BY Monto DESC;
END");

            migrationBuilder.Sql(@"
CREATE OR ALTER PROCEDURE pagos.usp_ResumenPagos
    @Hoy DATE
AS
BEGIN
    SET NOCOUNT ON;
    DECLARE @InicioMes DATE = DATEFROMPARTS(YEAR(@Hoy), MONTH(@Hoy), 1);
    DECLARE @InicioMesAnterior DATE = DATEADD(MONTH, -1, @InicioMes);

    SELECT
        CAST(ISNULL(SUM(CASE WHEN p.Estado = 'Aprobado' AND CAST(p.Fecha AS DATE) = @Hoy THEN p.Monto END), 0) AS DECIMAL(12, 2)) AS MontoHoy,
        CAST(ISNULL(SUM(CASE WHEN p.Estado = 'Aprobado' AND p.Fecha >= @InicioMes THEN p.Monto END), 0) AS DECIMAL(12, 2)) AS MontoMes,
        CAST(ISNULL(SUM(CASE WHEN p.Estado = 'Aprobado' AND p.Fecha >= @InicioMesAnterior AND p.Fecha < @InicioMes THEN p.Monto END), 0) AS DECIMAL(12, 2)) AS MontoMesAnterior,
        COUNT(CASE WHEN p.Estado = 'Aprobado' AND p.Fecha >= @InicioMes THEN 1 END) AS OperacionesMes,
        CAST(ISNULL(AVG(CASE WHEN p.Estado = 'Aprobado' AND p.Fecha >= @InicioMes THEN p.Monto END), 0) AS DECIMAL(12, 2)) AS TicketPromedio,
        COUNT(CASE WHEN p.Estado = 'Rechazado' AND p.Fecha >= @InicioMes THEN 1 END) AS RechazadosMes
    FROM pagos.Pagos p
    WHERE p.Fecha >= @InicioMesAnterior;
END");
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql("DROP PROCEDURE IF EXISTS pagos.usp_ResumenPagos");
            migrationBuilder.Sql("DROP PROCEDURE IF EXISTS pagos.usp_VentasPorMetodo");
            migrationBuilder.Sql("DROP PROCEDURE IF EXISTS pagos.usp_VentasPorRuta");
            migrationBuilder.Sql("DROP PROCEDURE IF EXISTS pagos.usp_VentasPorDia");
        }
    }
}
