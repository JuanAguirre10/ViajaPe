using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace ViajaPe.Catalogo.Datos.Migraciones
{
    /// <inheritdoc />
    public partial class Inicial : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.EnsureSchema(
                name: "catalogo");

            migrationBuilder.CreateTable(
                name: "Buses",
                schema: "catalogo",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Placa = table.Column<string>(type: "nvarchar(7)", maxLength: 7, nullable: false),
                    Marca = table.Column<string>(type: "nvarchar(40)", maxLength: 40, nullable: false),
                    Modelo = table.Column<string>(type: "nvarchar(60)", maxLength: 60, nullable: false),
                    Pisos = table.Column<int>(type: "int", nullable: false),
                    AsientosPiso1 = table.Column<int>(type: "int", nullable: false),
                    AsientosPiso2 = table.Column<int>(type: "int", nullable: false),
                    ServicioPiso1 = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: false),
                    ServicioPiso2 = table.Column<string>(type: "nvarchar(30)", maxLength: 30, nullable: true),
                    Activo = table.Column<bool>(type: "bit", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Buses", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Terminales",
                schema: "catalogo",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    Nombre = table.Column<string>(type: "nvarchar(100)", maxLength: 100, nullable: false),
                    Ciudad = table.Column<string>(type: "nvarchar(60)", maxLength: 60, nullable: false),
                    Departamento = table.Column<string>(type: "nvarchar(60)", maxLength: 60, nullable: false),
                    Direccion = table.Column<string>(type: "nvarchar(200)", maxLength: 200, nullable: false),
                    Latitud = table.Column<decimal>(type: "decimal(9,6)", nullable: false),
                    Longitud = table.Column<decimal>(type: "decimal(9,6)", nullable: false),
                    Activo = table.Column<bool>(type: "bit", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Terminales", x => x.Id);
                });

            migrationBuilder.CreateTable(
                name: "Rutas",
                schema: "catalogo",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    OrigenId = table.Column<int>(type: "int", nullable: false),
                    DestinoId = table.Column<int>(type: "int", nullable: false),
                    DistanciaKm = table.Column<int>(type: "int", nullable: false),
                    DuracionMinutos = table.Column<int>(type: "int", nullable: false),
                    Geometria = table.Column<string>(type: "nvarchar(max)", nullable: true),
                    Activo = table.Column<bool>(type: "bit", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Rutas", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Rutas_Terminales_DestinoId",
                        column: x => x.DestinoId,
                        principalSchema: "catalogo",
                        principalTable: "Terminales",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_Rutas_Terminales_OrigenId",
                        column: x => x.OrigenId,
                        principalSchema: "catalogo",
                        principalTable: "Terminales",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateTable(
                name: "Viajes",
                schema: "catalogo",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("SqlServer:Identity", "1, 1"),
                    RutaId = table.Column<int>(type: "int", nullable: false),
                    BusId = table.Column<int>(type: "int", nullable: false),
                    FechaSalida = table.Column<DateTime>(type: "datetime2", nullable: false),
                    FechaLlegada = table.Column<DateTime>(type: "datetime2", nullable: false),
                    PrecioPiso1 = table.Column<decimal>(type: "decimal(10,2)", nullable: false),
                    PrecioPiso2 = table.Column<decimal>(type: "decimal(10,2)", nullable: false),
                    Estado = table.Column<string>(type: "nvarchar(20)", maxLength: 20, nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Viajes", x => x.Id);
                    table.ForeignKey(
                        name: "FK_Viajes_Buses_BusId",
                        column: x => x.BusId,
                        principalSchema: "catalogo",
                        principalTable: "Buses",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                    table.ForeignKey(
                        name: "FK_Viajes_Rutas_RutaId",
                        column: x => x.RutaId,
                        principalSchema: "catalogo",
                        principalTable: "Rutas",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Restrict);
                });

            migrationBuilder.CreateIndex(
                name: "IX_Buses_Placa",
                schema: "catalogo",
                table: "Buses",
                column: "Placa",
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Rutas_DestinoId",
                schema: "catalogo",
                table: "Rutas",
                column: "DestinoId");

            migrationBuilder.CreateIndex(
                name: "IX_Rutas_OrigenId_DestinoId",
                schema: "catalogo",
                table: "Rutas",
                columns: new[] { "OrigenId", "DestinoId" },
                unique: true);

            migrationBuilder.CreateIndex(
                name: "IX_Viajes_BusId",
                schema: "catalogo",
                table: "Viajes",
                column: "BusId");

            migrationBuilder.CreateIndex(
                name: "IX_Viajes_FechaSalida",
                schema: "catalogo",
                table: "Viajes",
                column: "FechaSalida");

            migrationBuilder.CreateIndex(
                name: "IX_Viajes_RutaId",
                schema: "catalogo",
                table: "Viajes",
                column: "RutaId");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "Viajes",
                schema: "catalogo");

            migrationBuilder.DropTable(
                name: "Buses",
                schema: "catalogo");

            migrationBuilder.DropTable(
                name: "Rutas",
                schema: "catalogo");

            migrationBuilder.DropTable(
                name: "Terminales",
                schema: "catalogo");
        }
    }
}
