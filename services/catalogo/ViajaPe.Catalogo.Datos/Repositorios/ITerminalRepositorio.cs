using ViajaPe.Catalogo.Entidades;

namespace ViajaPe.Catalogo.Datos.Repositorios;

public interface ITerminalRepositorio
{
    Task<List<Terminal>> ListarAsync(bool incluirInactivos);
    Task<Terminal?> ObtenerAsync(int id);
    Task<bool> TieneRutasActivasAsync(int id);
    Task AgregarAsync(Terminal terminal);
    Task GuardarAsync();
}
