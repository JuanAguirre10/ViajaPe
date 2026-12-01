using ViajaPe.Ventas.Entidades;

namespace ViajaPe.Ventas.Datos.Repositorios;

public interface IOrdenRepositorio
{
    Task<Orden?> ObtenerAsync(int id);
    Task<List<Orden>> ListarAsync(int? usuarioId, DateOnly? desde, DateOnly? hasta, string? estado);
    Task<(List<Orden> Items, int Total, int Pagadas, int Boletos, decimal Monto)> PaginarAsync(int? usuarioId, DateOnly? desde, DateOnly? hasta, string? estado, string? buscar, int pagina, int tamano);
    Task<bool> ExisteCodigoAsync(string codigo);
    Task<int> LiberarVencidasAsync(int? viajeId);
    Task AgregarAsync(Orden orden);
    Task GuardarAsync();
}
