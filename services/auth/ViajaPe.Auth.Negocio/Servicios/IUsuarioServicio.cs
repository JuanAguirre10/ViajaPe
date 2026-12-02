using ViajaPe.Auth.Entidades.Dtos;

namespace ViajaPe.Auth.Negocio.Servicios;

public interface IUsuarioServicio
{
    Task<List<UsuarioDto>> ListarAsync(string? rol, string? buscar);
    Task<UsuarioDto> ObtenerAsync(int id);
    Task<UsuarioDto> CrearAsync(UsuarioCrearDto dto);
    Task<UsuarioDto> ActualizarAsync(int id, UsuarioActualizarDto dto);
    Task DesactivarAsync(int id, int idActual);
    Task<Dictionary<string, int>> ResumenAsync();
}
