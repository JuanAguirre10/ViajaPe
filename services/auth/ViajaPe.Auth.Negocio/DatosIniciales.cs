using Microsoft.EntityFrameworkCore;
using ViajaPe.Auth.Datos;
using ViajaPe.Auth.Entidades;

namespace ViajaPe.Auth.Negocio;

public static class DatosIniciales
{
    public static async Task CargarAsync(AuthContext context)
    {
        if (await context.Usuarios.AnyAsync()) return;

        context.Usuarios.AddRange(
            Crear("Juan", "Aguirre", "70000001", "admin@viajape.pe", "987000001", "Admin2026*", Roles.Admin),
            Crear("Lucía", "Mendoza Rojas", "70000002", "ventas.lima@viajape.pe", "987000002", "Vendedor2026*", Roles.Vendedor),
            Crear("Carlos", "Quispe Huamán", "70000003", "ventas.arequipa@viajape.pe", "987000003", "Vendedor2026*", Roles.Vendedor),
            Crear("María", "Fernández Soto", "45879632", "maria.fernandez@gmail.com", "954123789", "Cliente2026*", Roles.Cliente),
            Crear("José", "Ramírez Torres", "46985214", "jose.ramirez@gmail.com", "965874123", "Cliente2026*", Roles.Cliente),
            Crear("Ana", "Castillo Vega", "72145896", "ana.castillo@hotmail.com", "978451236", "Cliente2026*", Roles.Cliente));

        await context.SaveChangesAsync();
    }

    private static Usuario Crear(string nombres, string apellidos, string dni, string correo, string telefono, string clave, string rol) => new()
    {
        Nombres = nombres,
        Apellidos = apellidos,
        Dni = dni,
        Correo = correo,
        Telefono = telefono,
        ClaveHash = BCrypt.Net.BCrypt.HashPassword(clave),
        Rol = rol
    };
}
