using ViajaPe.Auth.Entidades;

namespace ViajaPe.Auth.Datos.Repositorios;

public interface IUsuarioRepositorio
{
    Task<List<Usuario>> ListarAsync(string? rol, string? buscar);
    Task<Usuario?> ObtenerAsync(int id);
    Task<Usuario?> ObtenerPorCorreoAsync(string correo);
    Task<bool> ExisteDniAsync(string dni);
    Task<Dictionary<string, int>> ContarPorRolAsync();
    Task AgregarAsync(Usuario usuario);
    Task GuardarAsync();
}
