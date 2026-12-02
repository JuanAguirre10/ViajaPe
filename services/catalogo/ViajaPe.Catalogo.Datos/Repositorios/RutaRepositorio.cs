using Microsoft.EntityFrameworkCore;
using ViajaPe.Catalogo.Entidades;

namespace ViajaPe.Catalogo.Datos.Repositorios;

public class RutaRepositorio : IRutaRepositorio
{
    private readonly CatalogoContext _context;

    public RutaRepositorio(CatalogoContext context) => _context = context;

    public Task<List<Ruta>> ListarAsync(bool incluirInactivos) =>
        _context.Rutas.AsNoTracking()
            .Include(r => r.Origen)
            .Include(r => r.Destino)
            .Where(r => incluirInactivos || r.Activo)
            .OrderBy(r => r.Origen.Ciudad).ThenBy(r => r.Destino.Ciudad)
            .ToListAsync();

    public Task<Ruta?> ObtenerAsync(int id) =>
        _context.Rutas.Include(r => r.Origen).Include(r => r.Destino).FirstOrDefaultAsync(r => r.Id == id);

    public Task<bool> ExisteAsync(int origenId, int destinoId, int? excluirId) =>
        _context.Rutas.AnyAsync(r => r.OrigenId == origenId && r.DestinoId == destinoId && r.Id != excluirId);

    public Task<Dictionary<int, decimal>> PreciosDesdeAsync() =>
        _context.Viajes
            .Where(v => v.Estado == EstadosViaje.Programado && v.FechaSalida > HoraPeru.Ahora)
            .GroupBy(v => v.RutaId)
            .Select(g => new { g.Key, Precio = g.Min(v => v.PrecioPiso2 > 0 && v.PrecioPiso2 < v.PrecioPiso1 ? v.PrecioPiso2 : v.PrecioPiso1) })
            .ToDictionaryAsync(x => x.Key, x => x.Precio);

    public async Task AgregarAsync(Ruta ruta) => await _context.Rutas.AddAsync(ruta);

    public Task GuardarAsync() => _context.SaveChangesAsync();
}
