using Microsoft.EntityFrameworkCore;
using ViajaPe.Auth.Entidades;

namespace ViajaPe.Auth.Datos;

public class AuthContext : DbContext
{
    public AuthContext(DbContextOptions<AuthContext> options) : base(options) { }

    public DbSet<Usuario> Usuarios => Set<Usuario>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.HasDefaultSchema("auth");
        modelBuilder.Entity<Usuario>().HasIndex(u => u.Correo).IsUnique();
        modelBuilder.Entity<Usuario>().HasIndex(u => u.Dni).IsUnique();
    }
}
