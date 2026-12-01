using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ViajaPe.Pagos.Datos.Migraciones
{
    /// <inheritdoc />
    public partial class Inicial : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.EnsureSchema(
                name: "pagos");

            migrationBuilder.CreateTable(
                name: "Pagos",
                schema: "pagos",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    OrdenId = table.Column<int>(type: "int", nullable: false),
                    OrdenCodigo = table.Column<string>(type: "nvarchar(12)", maxLength: 12, nullable: false),
                    UsuarioId = table.Column<int>(type: "int", nullable: false),
                    Ruta = table.Column<string>(type: "nvarchar(130)", maxLength: 130, nullable: false),
                    FechaSalida = table.Column<DateTime>(type: "datetime2", nullable: false),
                    CantidadBoletos = table.Column<int>(type: "int", nullable: false),
                    Monto = table.Column<decimal>(type: "decimal(10,2)", nullable: false),
                    Metodo = table.Column<string>(type: "nvarchar(15)", maxLength: 15, nullable: false),
                    Estado = table.Column<string>(type: "nvarchar(12)", maxLength: 12, nullable: false),
                    MotivoRechazo = table.Column<string>(type: "nvarchar(120)", maxLength: 120, nullable: true),
                    NumeroOperacion = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    Detalle = table.Column<string>(type: "nvarchar(60)", maxLength: 60, nullable: false),
                    TipoComprobante = table.Column<string>(type: "nvarchar(10)", maxLength: 10, nullable: true),
                    NumeroComprobante = table.Column<string>(type: "nvarchar(15)", maxLength: 15, nullable: true),
                    Ruc = table.Column<string>(type: "nvarchar(11)", maxLength: 11, nullable: true),
                    RazonSocial = table.Column<string>(type: "nvarchar(150)", maxLength: 150, nullable: true),
                    Canal = table.Column<string>(type: "nvarchar(10)", maxLength: 10, nullable: false),
                    Fecha = table.Column<DateTime>(type: "datetime2", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Pagos", x => x.Id);
                });

            migrationBuilder.CreateIndex(
                name: "IX_Pagos_Fecha",
                schema: "pagos",
                table: "Pagos",
                column: "Fecha");

            migrationBuilder.CreateIndex(
                name: "IX_Pagos_NumeroOperacion",
                schema: "pagos",
                table: "Pagos",
                column: "NumeroOperacion",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Pagos_OrdenId",
                schema: "pagos",
                table: "Pagos",
                column: "OrdenId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "Pagos",
                schema: "pagos");
        }
    }
}
