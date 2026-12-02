using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ViajaPe.Auth.Entidades.Dtos;
using ViajaPe.Auth.Negocio.Servicios;

namespace ViajaPe.Auth.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly IAuthServicio _auth;

    public AuthController(IAuthServicio auth) => _auth = auth;

    [HttpPost("registro")]
    public async Task<ActionResult<TokenDto>> Registro(RegistroDto dto)
    {
        var token = await _auth.RegistrarAsync(dto);
        return StatusCode(StatusCodes.Status201Created, token);
    }

    [HttpPost("login")]
    public async Task<ActionResult<TokenDto>> Login(LoginDto dto)
    {
        var token = await _auth.LoginAsync(dto);
        if (token == null)
            return Unauthorized(new ProblemDetails { Status = 401, Title = "Credenciales inválidas", Detail = "Correo o contraseña incorrectos." });
        return Ok(token);
    }

    [Authorize]
    [HttpGet("perfil")]
    public async Task<ActionResult<UsuarioDto>> Perfil()
    {
        var id = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        return Ok(await _auth.PerfilAsync(id));
    }
}
