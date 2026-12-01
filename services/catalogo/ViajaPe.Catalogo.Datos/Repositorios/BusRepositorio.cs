using Microsoft.EntityFrameworkCore;
using ViajaPe.Catalogo.Entidades;

namespace ViajaPe.Catalogo.Datos.Repositorios;

public class BusRepositorio : IBusRepositorio
{
    private readonly CatalogoContext _context;

    public BusRepositorio(CatalogoContext context) => _context = context;

    public Task<List<Bus>> ListarAsync(bool incluirInactivos) =>
        _context.Buses.AsNoTracking()
            .Where(b => incluirInactivos || b.Activo)
            .OrderBy(b => b.Placa)
            .ToListAsync();

    public Task<Bus?> ObtenerAsync(int id) => _context.Buses.FirstOrDefaultAsync(b => b.Id == id);

    public Task<bool> ExistePlacaAsync(string placa, int? excluirId) =>
        _context.Buses.AnyAsync(b => b.Placa == placa && b.Id != excluirId);

    public Task<bool> TieneViajesFuturosAsync(int id) =>
        _context.Viajes.AnyAsync(v => v.BusId == id && v.Estado == EstadosViaje.Programado && v.FechaSalida > HoraPeru.Ahora);

    public async Task AgregarAsync(Bus bus) => await _context.Buses.AddAsync(bus);

    public Task GuardarAsync() => _context.SaveChangesAsync();
}
