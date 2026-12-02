using Microsoft.EntityFrameworkCore;
using ViajaPe.Ventas.Entidades;

namespace ViajaPe.Ventas.Datos.Repositorios;

public class OrdenRepositorio : IOrdenRepositorio
{
    private readonly VentasContext _context;

    public OrdenRepositorio(VentasContext context) => _context = context;

    public Task<Orden?> ObtenerAsync(int id) =>
        _context.Ordenes.Include(o => o.Boletos).FirstOrDefaultAsync(o => o.Id == id);

    public Task<List<Orden>> ListarAsync(int? usuarioId, DateOnly? desde, DateOnly? hasta, string? estado)
    {
        var consulta = _context.Ordenes.AsNoTracking().Include(o => o.Boletos).AsQueryable();

        if (usuarioId.HasValue)
            consulta = consulta.Where(o => o.UsuarioId == usuarioId);
        if (desde.HasValue)
            consulta = consulta.Where(o => o.FechaCreacion >= desde.Value.ToDateTime(TimeOnly.MinValue));
        if (hasta.HasValue)
            consulta = consulta.Where(o => o.FechaCreacion < hasta.Value.AddDays(1).ToDateTime(TimeOnly.MinValue));
        if (!string.IsNullOrWhiteSpace(estado))
            consulta = consulta.Where(o => o.Estado == estado);

        return consulta.OrderByDescending(o => o.FechaCreacion).Take(300).ToListAsync();
    }

    public async Task<(List<Orden> Items, int Total, int Pagadas, int Boletos, decimal Monto)> PaginarAsync(
        int? usuarioId, DateOnly? desde, DateOnly? hasta, string? estado, string? buscar, int pagina, int tamano)
    {
        var consulta = _context.Ordenes.AsNoTracking();

        if (usuarioId.HasValue)
            consulta = consulta.Where(o => o.UsuarioId == usuarioId);
        if (desde.HasValue)
            consulta = consulta.Where(o => o.FechaCreacion >= desde.Value.ToDateTime(TimeOnly.MinValue));
        if (hasta.HasValue)
            consulta = consulta.Where(o => o.FechaCreacion < hasta.Value.AddDays(1).ToDateTime(TimeOnly.MinValue));
        if (!string.IsNullOrWhiteSpace(estado))
            consulta = consulta.Where(o => o.Estado == estado);
        if (!string.IsNullOrWhiteSpace(buscar))
        {
            var texto = buscar.Trim();
            consulta = consulta.Where(o => o.Codigo.Contains(texto) || o.CompradorNombre.Contains(texto)
                || (o.CompradorCorreo != null && o.CompradorCorreo.Contains(texto))
                || o.Origen.Contains(texto) || o.Destino.Contains(texto)
                || o.Boletos.Any(b => b.Codigo.Contains(texto) || (b.NumeroDocumento != null && b.NumeroDocumento.Contains(texto))));
        }

        var total = await consulta.CountAsync();
        var pagadas = consulta.Where(o => o.Estado == EstadosOrden.Pagada);
        var cantidadPagadas = await pagadas.CountAsync();
        var monto = await pagadas.SumAsync(o => (decimal?)o.Total) ?? 0;
        var boletos = await pagadas.SelectMany(o => o.Boletos).CountAsync(b => b.Estado == EstadosBoleto.Pagado);

        var items = await consulta.Include(o => o.Boletos)
            .OrderByDescending(o => o.FechaCreacion)
            .Skip((pagina - 1) * tamano).Take(tamano)
            .ToListAsync();

        return (items, total, cantidadPagadas, boletos, monto);
    }

    public async Task<bool> ExisteCodigoAsync(string codigo) =>
        await _context.Ordenes.AnyAsync(o => o.Codigo == codigo) || await _context.Boletos.AnyAsync(b => b.Codigo == codigo);

    public async Task<int> LiberarVencidasAsync(int? viajeId)
    {
        var ahora = HoraPeru.Ahora;

        var boletos = await _context.Boletos
            .Where(b => b.Estado == EstadosBoleto.Reservado && b.Orden.ExpiraEn < ahora
                && b.Orden.Estado == EstadosOrden.PendientePago && (viajeId == null || b.ViajeId == viajeId))
            .ExecuteUpdateAsync(s => s.SetProperty(b => b.Estado, EstadosBoleto.Liberado));

        await _context.Ordenes
            .Where(o => o.Estado == EstadosOrden.PendientePago && o.ExpiraEn < ahora && (viajeId == null || o.ViajeId == viajeId))
            .ExecuteUpdateAsync(s => s.SetProperty(o => o.Estado, EstadosOrden.Expirada));

        return boletos;
    }

    public async Task AgregarAsync(Orden orden) => await _context.Ordenes.AddAsync(orden);

    public Task GuardarAsync() => _context.SaveChangesAsync();
}
