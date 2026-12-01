using ViajaPe.Pagos.Datos.Repositorios;
using ViajaPe.Pagos.Entidades;
using ViajaPe.Pagos.Entidades.Dtos;

namespace ViajaPe.Pagos.Negocio.Servicios;

public interface IReporteServicio
{
    Task<List<VentaDiaDto>> VentasPorDiaAsync(DateOnly? desde, DateOnly? hasta);
    Task<List<VentaRutaDto>> VentasPorRutaAsync(DateOnly? desde, DateOnly? hasta);
    Task<List<VentaMetodoDto>> VentasPorMetodoAsync(DateOnly? desde, DateOnly? hasta);
    Task<ResumenPagosDto> ResumenAsync();
}

public class ReporteServicio : IReporteServicio
{
    private readonly IPagoRepositorio _repo;

    public ReporteServicio(IPagoRepositorio repo) => _repo = repo;

    public Task<List<VentaDiaDto>> VentasPorDiaAsync(DateOnly? desde, DateOnly? hasta)
    {
        var (inicio, fin) = Rango(desde, hasta);
        return _repo.VentasPorDiaAsync(inicio, fin);
    }

    public Task<List<VentaRutaDto>> VentasPorRutaAsync(DateOnly? desde, DateOnly? hasta)
    {
        var (inicio, fin) = Rango(desde, hasta);
        return _repo.VentasPorRutaAsync(inicio, fin);
    }

    public Task<List<VentaMetodoDto>> VentasPorMetodoAsync(DateOnly? desde, DateOnly? hasta)
    {
        var (inicio, fin) = Rango(desde, hasta);
        return _repo.VentasPorMetodoAsync(inicio, fin);
    }

    public Task<ResumenPagosDto> ResumenAsync() => _repo.ResumenAsync(HoraPeru.Hoy);

    private static (DateOnly, DateOnly) Rango(DateOnly? desde, DateOnly? hasta)
    {
        var fin = hasta ?? HoraPeru.Hoy;
        var inicio = desde ?? fin.AddDays(-29);
        if (inicio > fin)
            throw new ReglaNegocioException("La fecha inicial no puede ser mayor que la final.");
        if (fin.DayNumber - inicio.DayNumber > 366)
            throw new ReglaNegocioException("El rango máximo del reporte es de un año.");
        return (inicio, fin);
    }
}
