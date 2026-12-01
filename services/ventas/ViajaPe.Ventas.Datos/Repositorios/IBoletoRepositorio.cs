using ViajaPe.Ventas.Entidades;

namespace ViajaPe.Ventas.Datos.Repositorios;

public interface IBoletoRepositorio
{
    Task<List<Boleto>> OcupadosAsync(int viajeId);
    Task<Dictionary<int, int>> OcupacionAsync(IEnumerable<int> viajeIds);
    Task<List<Boleto>> DelUsuarioAsync(int usuarioId);
    Task<List<Boleto>> DelViajeAsync(int viajeId);
    Task<Boleto?> ObtenerAsync(int id);
    Task<Boleto?> ObtenerPorCodigoAsync(string codigo);
    Task<List<Boleto>> VendidosEntreAsync(DateTime desde, DateTime hasta);
    Task GuardarAsync();
}
