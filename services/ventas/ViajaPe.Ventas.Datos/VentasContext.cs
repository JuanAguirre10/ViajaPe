using Microsoft.EntityFrameworkCore;
using ViajaPe.Ventas.Entidades;

namespace ViajaPe.Ventas.Datos;

public class VentasContext : DbContext
{
    public VentasContext(DbContextOptions<VentasContext> options) : base(options) { }

    public DbSet<Orden> Ordenes => Set<Orden>();
    public DbSet<Boleto> Boletos => Set<Boleto>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.HasDefaultSchema("ventas");

        modelBuilder.Entity<Orden>(e =>
        {
            e.HasIndex(o => o.Codigo).IsUnique();
            e.HasIndex(o => o.UsuarioId);
        });

        modelBuilder.Entity<Boleto>(e =>
        {
            e.HasIndex(b => b.Codigo).IsUnique();
            e.HasIndex(b => new { b.ViajeId, b.Asiento })
                .IsUnique()
                .HasFilter("[Estado] IN ('Reservado', 'Pagado')")
                .HasDatabaseName("UX_Boletos_AsientoActivo");
            e.HasOne(b => b.Orden).WithMany(o => o.Boletos).HasForeignKey(b => b.OrdenId);
        });
    }
}
