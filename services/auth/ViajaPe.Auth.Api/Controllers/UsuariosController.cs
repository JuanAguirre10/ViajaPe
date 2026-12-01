using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ViajaPe.Auth.Entidades;
using ViajaPe.Auth.Entidades.Dtos;
using ViajaPe.Auth.Negocio.Servicios;

namespace ViajaPe.Auth.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = Roles.Admin)]
public class UsuariosController : ControllerBase
{
    private readonly IUsuarioServicio _servicio;

    public UsuariosController(IUsuarioServicio servicio) => _servicio = servicio;

    [HttpGet]
    public async Task<ActionResult<List<UsuarioDto>>> Listar([FromQuery] string? rol, [FromQuery] string? buscar) =>
        Ok(await _servicio.ListarAsync(rol, buscar));

    [HttpGet("resumen")]
    public async Task<ActionResult<Dictionary<string, int>>> Resumen() => Ok(await _servicio.ResumenAsync());

    [HttpGet("{id:int}")]
    public async Task<ActionResult<UsuarioDto>> Obtener(int id) => Ok(await _servicio.ObtenerAsync(id));

    [HttpPost]
    public async Task<ActionResult<UsuarioDto>> Crear(UsuarioCrearDto dto)
    {
        var usuario = await _servicio.CrearAsync(dto);
        return CreatedAtAction(nameof(Obtener), new { id = usuario.Id }, usuario);
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult<UsuarioDto>> Actualizar(int id, UsuarioActualizarDto dto) =>
        Ok(await _servicio.ActualizarAsync(id, dto));

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Desactivar(int id)
    {
        await _servicio.DesactivarAsync(id, int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!));
        return NoContent();
    }
}
