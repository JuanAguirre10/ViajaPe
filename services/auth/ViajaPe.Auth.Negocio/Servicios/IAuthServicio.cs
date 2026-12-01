using ViajaPe.Auth.Entidades.Dtos;

namespace ViajaPe.Auth.Negocio.Servicios;

public interface IAuthServicio
{
    Task<TokenDto> RegistrarAsync(RegistroDto dto);
    Task<TokenDto?> LoginAsync(LoginDto dto);
    Task<UsuarioDto> PerfilAsync(int id);
}
