using Microsoft.EntityFrameworkCore;
using ViajaPe.Pagos.Entidades;

namespace ViajaPe.Pagos.Datos;

public class PagosContext : DbContext
{
    public PagosContext(DbContextOptions<PagosContext> options) : base(options) { }

    public DbSet<Pago> Pagos => Set<Pago>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.HasDefaultSchema("pagos");
        modelBuilder.Entity<Pago>(e =>
        {
            e.HasIndex(p => p.OrdenId);
            e.HasIndex(p => p.Fecha);
            e.HasIndex(p => p.NumeroOperacion).IsUnique();
        });
    }
}
