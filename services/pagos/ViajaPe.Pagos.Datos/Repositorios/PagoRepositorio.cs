using Microsoft.EntityFrameworkCore;
using ViajaPe.Pagos.Entidades;
using ViajaPe.Pagos.Entidades.Dtos;

namespace ViajaPe.Pagos.Datos.Repositorios;

public interface IPagoRepositorio
{
    Task<(List<Pago> Items, int Total, int Aprobados, int Rechazados, decimal Monto)> PaginarAsync(int? usuarioId, DateOnly? desde, DateOnly? hasta, string? metodo, string? estado, string? buscar, int pagina, int tamano);
    Task<List<Pago>> DeLaOrdenAsync(int ordenId);
    Task<bool> OrdenPagadaAsync(int ordenId);
    Task<int> ContarComprobantesAsync(string tipo);
    Task AgregarAsync(Pago pago);
    Task GuardarAsync();
    Task<List<VentaDiaDto>> VentasPorDiaAsync(DateOnly desde, DateOnly hasta);
    Task<List<VentaRutaDto>> VentasPorRutaAsync(DateOnly desde, DateOnly hasta);
    Task<List<VentaMetodoDto>> VentasPorMetodoAsync(DateOnly desde, DateOnly hasta);
    Task<ResumenPagosDto> ResumenAsync(DateOnly hoy);
}

public class PagoRepositorio : IPagoRepositorio
{
    private readonly PagosContext _context;

    public PagoRepositorio(PagosContext context) => _context = context;

    public async Task<(List<Pago> Items, int Total, int Aprobados, int Rechazados, decimal Monto)> PaginarAsync(
        int? usuarioId, DateOnly? desde, DateOnly? hasta, string? metodo, string? estado, string? buscar, int pagina, int tamano)
    {
        var consulta = _context.Pagos.AsNoTracking();
        if (usuarioId.HasValue)
            consulta = consulta.Where(p => p.UsuarioId == usuarioId);
        if (desde.HasValue)
            consulta = consulta.Where(p => p.Fecha >= desde.Value.ToDateTime(TimeOnly.MinValue));
        if (hasta.HasValue)
            consulta = consulta.Where(p => p.Fecha < hasta.Value.AddDays(1).ToDateTime(TimeOnly.MinValue));
        if (!string.IsNullOrWhiteSpace(metodo))
            consulta = consulta.Where(p => p.Metodo == metodo);
        if (!string.IsNullOrWhiteSpace(estado))
            consulta = consulta.Where(p => p.Estado == estado);
        if (!string.IsNullOrWhiteSpace(buscar))
        {
            var texto = buscar.Trim();
            consulta = consulta.Where(p => p.NumeroOperacion.Contains(texto) || p.OrdenCodigo.Contains(texto) || p.Ruta.Contains(texto)
                || (p.NumeroComprobante != null && p.NumeroComprobante.Contains(texto)) || (p.Ruc != null && p.Ruc.Contains(texto)));
        }

        var total = await consulta.CountAsync();
        var aprobados = await consulta.CountAsync(p => p.Estado == EstadosPago.Aprobado);
        var monto = await consulta.Where(p => p.Estado == EstadosPago.Aprobado).SumAsync(p => (decimal?)p.Monto) ?? 0;
        var items = await consulta.OrderByDescending(p => p.Fecha).Skip((pagina - 1) * tamano).Take(tamano).ToListAsync();

        return (items, total, aprobados, total - aprobados, monto);
    }

    public Task<List<Pago>> DeLaOrdenAsync(int ordenId) =>
        _context.Pagos.AsNoTracking().Where(p => p.OrdenId == ordenId).OrderByDescending(p => p.Fecha).ToListAsync();

    public Task<bool> OrdenPagadaAsync(int ordenId) =>
        _context.Pagos.AnyAsync(p => p.OrdenId == ordenId && p.Estado == EstadosPago.Aprobado);

    public Task<int> ContarComprobantesAsync(string tipo) =>
        _context.Pagos.CountAsync(p => p.TipoComprobante == tipo && p.Estado == EstadosPago.Aprobado);

    public async Task AgregarAsync(Pago pago) => await _context.Pagos.AddAsync(pago);

    public Task GuardarAsync() => _context.SaveChangesAsync();

    public Task<List<VentaDiaDto>> VentasPorDiaAsync(DateOnly desde, DateOnly hasta) =>
        _context.Database.SqlQuery<VentaDiaDto>($"EXEC pagos.usp_VentasPorDia @Desde = {desde}, @Hasta = {hasta}").ToListAsync();

    public Task<List<VentaRutaDto>> VentasPorRutaAsync(DateOnly desde, DateOnly hasta) =>
        _context.Database.SqlQuery<VentaRutaDto>($"EXEC pagos.usp_VentasPorRuta @Desde = {desde}, @Hasta = {hasta}").ToListAsync();

    public Task<List<VentaMetodoDto>> VentasPorMetodoAsync(DateOnly desde, DateOnly hasta) =>
        _context.Database.SqlQuery<VentaMetodoDto>($"EXEC pagos.usp_VentasPorMetodo @Desde = {desde}, @Hasta = {hasta}").ToListAsync();

    public async Task<ResumenPagosDto> ResumenAsync(DateOnly hoy) =>
        (await _context.Database.SqlQuery<ResumenPagosDto>($"EXEC pagos.usp_ResumenPagos @Hoy = {hoy}").ToListAsync()).Single();
}
