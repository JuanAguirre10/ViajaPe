using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using AutoMapper;
using Microsoft.IdentityModel.Tokens;
using ViajaPe.Auth.Datos.Repositorios;
using ViajaPe.Auth.Entidades;
using ViajaPe.Auth.Entidades.Dtos;

namespace ViajaPe.Auth.Negocio.Servicios;

public class AuthServicio : IAuthServicio
{
    private readonly IUsuarioRepositorio _repo;
    private readonly IMapper _mapper;
    private readonly JwtOpciones _jwt;

    public AuthServicio(IUsuarioRepositorio repo, IMapper mapper, JwtOpciones jwt)
    {
        _repo = repo;
        _mapper = mapper;
        _jwt = jwt;
    }

    public async Task<TokenDto> RegistrarAsync(RegistroDto dto)
    {
        var correo = dto.Correo.Trim().ToLower();

        if (await _repo.ObtenerPorCorreoAsync(correo) != null)
            throw new ReglaNegocioException("Ya existe una cuenta con ese correo.");

        if (await _repo.ExisteDniAsync(dto.Dni))
            throw new ReglaNegocioException("Ya existe una cuenta con ese DNI.");

        var usuario = _mapper.Map<Usuario>(dto);
        usuario.ClaveHash = BCrypt.Net.BCrypt.HashPassword(dto.Clave);
        usuario.Rol = Roles.Cliente;

        await _repo.AgregarAsync(usuario);
        await _repo.GuardarAsync();

        return GenerarToken(usuario);
    }

    public async Task<TokenDto?> LoginAsync(LoginDto dto)
    {
        var usuario = await _repo.ObtenerPorCorreoAsync(dto.Correo.Trim().ToLower());

        if (usuario == null || !usuario.Activo || !BCrypt.Net.BCrypt.Verify(dto.Clave, usuario.ClaveHash))
            return null;

        return GenerarToken(usuario);
    }

    public async Task<UsuarioDto> PerfilAsync(int id)
    {
        var usuario = await _repo.ObtenerAsync(id)
            ?? throw new NoEncontradoException("El usuario no existe.");
        return _mapper.Map<UsuarioDto>(usuario);
    }

    private TokenDto GenerarToken(Usuario usuario)
    {
        var claims = new[]
        {
            new Claim(JwtRegisteredClaimNames.Sub, usuario.Id.ToString()),
            new Claim(JwtRegisteredClaimNames.Email, usuario.Correo),
            new Claim(JwtRegisteredClaimNames.Name, usuario.Nombres + " " + usuario.Apellidos),
            new Claim("dni", usuario.Dni),
            new Claim(ClaimTypes.Role, usuario.Rol)
        };

        var clave = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_jwt.Clave));
        var expira = DateTime.UtcNow.AddMinutes(_jwt.Minutos);

        var token = new JwtSecurityToken(
            issuer: _jwt.Emisor,
            audience: _jwt.Audiencia,
            claims: claims,
            expires: expira,
            signingCredentials: new SigningCredentials(clave, SecurityAlgorithms.HmacSha256));

        return new TokenDto
        {
            Token = new JwtSecurityTokenHandler().WriteToken(token),
            Expira = expira,
            Usuario = _mapper.Map<UsuarioDto>(usuario)
        };
    }
}
