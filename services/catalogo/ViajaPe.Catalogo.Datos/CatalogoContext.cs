using Microsoft.EntityFrameworkCore;
using ViajaPe.Catalogo.Entidades;

namespace ViajaPe.Catalogo.Datos;

public class CatalogoContext : DbContext
{
    public CatalogoContext(DbContextOptions<CatalogoContext> options) : base(options) { }

    public DbSet<Terminal> Terminales => Set<Terminal>();
    public DbSet<Bus> Buses => Set<Bus>();
    public DbSet<Ruta> Rutas => Set<Ruta>();
    public DbSet<Viaje> Viajes => Set<Viaje>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.HasDefaultSchema("catalogo");

        modelBuilder.Entity<Bus>().HasIndex(b => b.Placa).IsUnique();

        modelBuilder.Entity<Ruta>(e =>
        {
            e.HasOne(r => r.Origen).WithMany().HasForeignKey(r => r.OrigenId).OnDelete(DeleteBehavior.Restrict);
            e.HasOne(r => r.Destino).WithMany().HasForeignKey(r => r.DestinoId).OnDelete(DeleteBehavior.Restrict);
            e.HasIndex(r => new { r.OrigenId, r.DestinoId }).IsUnique();
        });

        modelBuilder.Entity<Viaje>(e =>
        {
            e.HasOne(v => v.Ruta).WithMany(r => r.Viajes).HasForeignKey(v => v.RutaId).OnDelete(DeleteBehavior.Restrict);
            e.HasOne(v => v.Bus).WithMany().HasForeignKey(v => v.BusId).OnDelete(DeleteBehavior.Restrict);
            e.HasIndex(v => v.FechaSalida);
        });
    }
}
