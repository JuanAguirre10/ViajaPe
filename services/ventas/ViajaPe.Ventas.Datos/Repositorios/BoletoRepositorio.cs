using Microsoft.EntityFrameworkCore;
using ViajaPe.Ventas.Entidades;

namespace ViajaPe.Ventas.Datos.Repositorios;

public class BoletoRepositorio : IBoletoRepositorio
{
    private readonly VentasContext _context;

    public BoletoRepositorio(VentasContext context) => _context = context;

    public Task<List<Boleto>> OcupadosAsync(int viajeId) =>
        _context.Boletos.AsNoTracking()
            .Where(b => b.ViajeId == viajeId && (b.Estado == EstadosBoleto.Pagado || b.Estado == EstadosBoleto.Reservado))
            .OrderBy(b => b.Asiento)
            .ToListAsync();

    public Task<Dictionary<int, int>> OcupacionAsync(IEnumerable<int> viajeIds)
    {
        var ids = viajeIds.ToList();
        return _context.Boletos
            .Where(b => ids.Contains(b.ViajeId) && (b.Estado == EstadosBoleto.Pagado || b.Estado == EstadosBoleto.Reservado))
            .GroupBy(b => b.ViajeId)
            .ToDictionaryAsync(g => g.Key, g => g.Count());
    }

    public Task<List<Boleto>> DelUsuarioAsync(int usuarioId) =>
        _context.Boletos.AsNoTracking().Include(b => b.Orden)
            .Where(b => b.Orden.UsuarioId == usuarioId && b.Estado != EstadosBoleto.Reservado && b.Estado != EstadosBoleto.Liberado)
            .OrderBy(b => b.Orden.FechaSalida).ThenBy(b => b.Asiento)
            .ToListAsync();

    public Task<List<Boleto>> DelViajeAsync(int viajeId) =>
        _context.Boletos.AsNoTracking().Include(b => b.Orden)
            .Where(b => b.ViajeId == viajeId && b.Estado == EstadosBoleto.Pagado)
            .OrderBy(b => b.Piso).ThenBy(b => b.Asiento)
            .ToListAsync();

    public Task<Boleto?> ObtenerAsync(int id) =>
        _context.Boletos.Include(b => b.Orden).FirstOrDefaultAsync(b => b.Id == id);

    public Task<Boleto?> ObtenerPorCodigoAsync(string codigo) =>
        _context.Boletos.Include(b => b.Orden).FirstOrDefaultAsync(b => b.Codigo == codigo);

    public Task<List<Boleto>> VendidosEntreAsync(DateTime desde, DateTime hasta) =>
        _context.Boletos.AsNoTracking().Include(b => b.Orden)
            .Where(b => b.Orden.FechaPago >= desde && b.Orden.FechaPago < hasta
                && (b.Estado == EstadosBoleto.Pagado || b.Estado == EstadosBoleto.Anulado))
            .ToListAsync();

    public Task GuardarAsync() => _context.SaveChangesAsync();
}
