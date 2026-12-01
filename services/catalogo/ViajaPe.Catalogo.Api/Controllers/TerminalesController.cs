using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ViajaPe.Catalogo.Entidades.Dtos;
using ViajaPe.Catalogo.Negocio.Servicios;

namespace ViajaPe.Catalogo.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class TerminalesController : ControllerBase
{
    private readonly ITerminalServicio _servicio;

    public TerminalesController(ITerminalServicio servicio) => _servicio = servicio;

    [HttpGet]
    public async Task<ActionResult<List<TerminalDto>>> Listar([FromQuery] bool todos = false) =>
        Ok(await _servicio.ListarAsync(todos));

    [HttpGet("ciudades")]
    public async Task<ActionResult<List<CiudadDto>>> Ciudades() => Ok(await _servicio.CiudadesAsync());

    [HttpGet("{id:int}")]
    public async Task<ActionResult<TerminalDto>> Obtener(int id) => Ok(await _servicio.ObtenerAsync(id));

    [Authorize(Roles = "Admin")]
    [HttpPost]
    public async Task<ActionResult<TerminalDto>> Crear(TerminalGuardarDto dto)
    {
        var terminal = await _servicio.CrearAsync(dto);
        return CreatedAtAction(nameof(Obtener), new { id = terminal.Id }, terminal);
    }

    [Authorize(Roles = "Admin")]
    [HttpPut("{id:int}")]
    public async Task<ActionResult<TerminalDto>> Actualizar(int id, TerminalGuardarDto dto) =>
        Ok(await _servicio.ActualizarAsync(id, dto));

    [Authorize(Roles = "Admin")]
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Desactivar(int id)
    {
        await _servicio.DesactivarAsync(id);
        return NoContent();
    }
}
