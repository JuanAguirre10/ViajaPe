using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ViajaPe.Ventas.Datos.Migraciones
{
    /// <inheritdoc />
    public partial class Inicial : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.EnsureSchema(
                name: "ventas");

            migrationBuilder.CreateTable(
                name: "Ordenes",
                schema: "ventas",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Codigo = table.Column<string>(type: "nvarchar(12)", maxLength: 12, nullable: false),
                    UsuarioId = table.Column<int>(type: "int", nullable: false),
                    CompradorNombre = table.Column<string>(type: "nvarchar(120)", maxLength: 120, nullable: false),
                    CompradorCorreo = table.Column<string>(type: "nvarchar(120)", maxLength: 120, nullable: true),
                    CompradorTelefono = table.Column<string>(type: "nvarchar(9)", maxLength: 9, nullable: true),
                    Canal = table.Column<string>(type: "nvarchar(10)", maxLength: 10, nullable: false),
                    ViajeId = table.Column<int>(type: "int", nullable: false),
                    Origen = table.Column<string>(type: "nvarchar(60)", maxLength: 60, nullable: false),
                    TerminalOrigen = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    Destino = table.Column<string>(type: "nvarchar(60)", maxLength: 60, nullable: false),
                    TerminalDestino = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    FechaSalida = table.Column<DateTime>(type: "datetime2", nullable: false),
                    FechaLlegada = table.Column<DateTime>(type: "datetime2", nullable: false),
                    BusPlaca = table.Column<string>(type: "nvarchar(7)", maxLength: 7, nullable: false),
                    Total = table.Column<decimal>(type: "decimal(10,2)", nullable: false),
                    Estado = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    FechaCreacion = table.Column<DateTime>(type: "datetime2", nullable: false),
                    ExpiraEn = table.Column<DateTime>(type: "datetime2", nullable: false),
                    FechaPago = table.Column<DateTime>(type: "datetime2", nullable: true)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Ordenes", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Boletos",
                schema: "ventas",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Codigo = table.Column<string>(type: "nvarchar(12)", maxLength: 12, nullable: false),
                    OrdenId = table.Column<int>(type: "int", nullable: false),
                    ViajeId = table.Column<int>(type: "int", nullable: false),
                    Asiento = table.Column<int>(type: "int", nullable: false),
                    Piso = table.Column<int>(type: "int", nullable: false),
                    Servicio = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: false),
                    Precio = table.Column<decimal>(type: "decimal(10,2)", nullable: false),
                    TipoDocumento = table.Column<string>(type: "nvarchar(10)", maxLength: 10, nullable: true),
                    NumeroDocumento = table.Column<string>(type: "nvarchar(12)", maxLength: 12, nullable: true),
                    Nombres = table.Column<string>(type: "nvarchar(80)", maxLength: 80, nullable: true),
                    Apellidos = table.Column<string>(type: "nvarchar(80)", maxLength: 80, nullable: true),
                    FechaNacimiento = table.Column<DateOnly>(type: "date", nullable: true),
                    Sexo = table.Column<string>(type: "nvarchar(1)", maxLength: 1, nullable: true),
                    Estado = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false),
                    FechaAnulacion = table.Column<DateTime>(type: "datetime2", nullable: true),
                    MotivoAnulacion = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: true),
                    Embarcado = table.Column<bool>(type: "bit", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Boletos", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Boletos_Ordenes_OrdenId",
                        column: x => x.OrdenId,
                        principalSchema: "ventas",
                        principalTable: "Ordenes",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_Boletos_Codigo",
                schema: "ventas",
                table: "Boletos",
                column: "Codigo",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Boletos_OrdenId",
                schema: "ventas",
                table: "Boletos",
                column: "OrdenId");

            migrationBuilder.CreateIndex(
                name: "UX_Boletos_AsientoActivo",
                schema: "ventas",
                table: "Boletos",
                columns: new[] { "ViajeId", "Asiento" },
                unique: true,
                filter: "[Estado] IN ('Reservado', 'Pagado')");

            migrationBuilder.CreateIndex(
                name: "IX_Ordenes_Codigo",
                schema: "ventas",
                table: "Ordenes",
                column: "Codigo",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Ordenes_UsuarioId",
                schema: "ventas",
                table: "Ordenes",
                column: "UsuarioId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "Boletos",
                schema: "ventas");

            migrationBuilder.DropTable(
                name: "Ordenes",
                schema: "ventas");
        }
    }
}
