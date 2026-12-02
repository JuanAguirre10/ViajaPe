using ViajaPe.Catalogo.Entidades;

namespace ViajaPe.Catalogo.Datos.Repositorios;

public interface IViajeRepositorio
{
    Task<List<Viaje>> ListarAsync(DateOnly? desde, DateOnly? hasta, int? rutaId);
    Task<List<Viaje>> BuscarAsync(string origen, string destino, DateOnly fecha);
    Task<List<Viaje>> SalidasEntreAsync(string origen, string destino, DateOnly desde, DateOnly hasta);
    Task<Viaje?> ObtenerAsync(int id);
    Task<bool> BusOcupadoAsync(int busId, DateTime salida, DateTime llegada, int? excluirId);
    Task AgregarAsync(Viaje viaje);
    Task GuardarAsync();
}
