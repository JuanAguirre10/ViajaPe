using Microsoft.EntityFrameworkCore;
using ViajaPe.Catalogo.Entidades;

namespace ViajaPe.Catalogo.Datos.Repositorios;

public class ViajeRepositorio : IViajeRepositorio
{
    private readonly CatalogoContext _context;

    public ViajeRepositorio(CatalogoContext context) => _context = context;

    private IQueryable<Viaje> ConDetalle() =>
        _context.Viajes.AsNoTracking()
            .Include(v => v.Ruta).ThenInclude(r => r.Origen)
            .Include(v => v.Ruta).ThenInclude(r => r.Destino)
            .Include(v => v.Bus);

    public Task<List<Viaje>> ListarAsync(DateOnly? desde, DateOnly? hasta, int? rutaId)
    {
        var consulta = ConDetalle();

        if (desde.HasValue)
            consulta = consulta.Where(v => v.FechaSalida >= desde.Value.ToDateTime(TimeOnly.MinValue));
        if (hasta.HasValue)
            consulta = consulta.Where(v => v.FechaSalida < hasta.Value.AddDays(1).ToDateTime(TimeOnly.MinValue));
        if (rutaId.HasValue)
            consulta = consulta.Where(v => v.RutaId == rutaId);

        return consulta.OrderBy(v => v.FechaSalida).ToListAsync();
    }

    public Task<List<Viaje>> BuscarAsync(string origen, string destino, DateOnly fecha)
    {
        var inicio = fecha.ToDateTime(TimeOnly.MinValue);
        var fin = inicio.AddDays(1);
        var desde = inicio < HoraPeru.Ahora ? HoraPeru.Ahora : inicio;

        return ConDetalle()
            .Where(v => v.Estado == EstadosViaje.Programado && v.Ruta.Activo
                && v.Ruta.Origen.Ciudad == origen && v.Ruta.Destino.Ciudad == destino
                && v.FechaSalida >= desde && v.FechaSalida < fin)
            .OrderBy(v => v.FechaSalida)
            .ToListAsync();
    }

    public Task<List<Viaje>> SalidasEntreAsync(string origen, string destino, DateOnly desde, DateOnly hasta)
    {
        var inicio = desde.ToDateTime(TimeOnly.MinValue);
        var fin = hasta.AddDays(1).ToDateTime(TimeOnly.MinValue);

        return _context.Viajes.AsNoTracking()
            .Where(v => v.Estado == EstadosViaje.Programado && v.Ruta.Activo
                && v.Ruta.Origen.Ciudad == origen && v.Ruta.Destino.Ciudad == destino
                && v.FechaSalida >= inicio && v.FechaSalida < fin && v.FechaSalida > HoraPeru.Ahora)
            .ToListAsync();
    }

    public Task<Viaje?> ObtenerAsync(int id) =>
        _context.Viajes
            .Include(v => v.Ruta).ThenInclude(r => r.Origen)
            .Include(v => v.Ruta).ThenInclude(r => r.Destino)
            .Include(v => v.Bus)
            .FirstOrDefaultAsync(v => v.Id == id);

    public Task<bool> BusOcupadoAsync(int busId, DateTime salida, DateTime llegada, int? excluirId) =>
        _context.Viajes.AnyAsync(v => v.BusId == busId && v.Id != excluirId
            && v.Estado == EstadosViaje.Programado
            && v.FechaSalida < llegada.AddHours(2) && salida < v.FechaLlegada.AddHours(2));

    public async Task AgregarAsync(Viaje viaje) => await _context.Viajes.AddAsync(viaje);

    public Task GuardarAsync() => _context.SaveChangesAsync();
}
