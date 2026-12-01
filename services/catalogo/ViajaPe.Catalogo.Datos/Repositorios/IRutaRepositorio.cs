using ViajaPe.Catalogo.Entidades;

namespace ViajaPe.Catalogo.Datos.Repositorios;

public interface IRutaRepositorio
{
    Task<List<Ruta>> ListarAsync(bool incluirInactivos);
    Task<Ruta?> ObtenerAsync(int id);
    Task<bool> ExisteAsync(int origenId, int destinoId, int? excluirId);
    Task<Dictionary<int, decimal>> PreciosDesdeAsync();
    Task AgregarAsync(Ruta ruta);
    Task GuardarAsync();
}
