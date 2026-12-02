using ViajaPe.Catalogo.Entidades;

namespace ViajaPe.Catalogo.Datos.Repositorios;

public interface IBusRepositorio
{
    Task<List<Bus>> ListarAsync(bool incluirInactivos);
    Task<Bus?> ObtenerAsync(int id);
    Task<bool> ExistePlacaAsync(string placa, int? excluirId);
    Task<bool> TieneViajesFuturosAsync(int id);
    Task AgregarAsync(Bus bus);
    Task GuardarAsync();
}
