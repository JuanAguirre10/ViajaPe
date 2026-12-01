using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ViajaPe.Catalogo.Entidades.Dtos;
using ViajaPe.Catalogo.Negocio.Servicios;

namespace ViajaPe.Catalogo.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class RutasController : ControllerBase
{
    private readonly IRutaServicio _servicio;

    public RutasController(IRutaServicio servicio) => _servicio = servicio;

    [HttpGet]
    public async Task<ActionResult<List<RutaDto>>> Listar([FromQuery] bool todos = false) =>
        Ok(await _servicio.ListarAsync(todos));

    [HttpGet("{id:int}")]
    public async Task<ActionResult<RutaDto>> Obtener(int id) => Ok(await _servicio.ObtenerAsync(id));

    [HttpGet("{id:int}/mapa")]
    public async Task<ActionResult<RutaMapaDto>> Mapa(int id) => Ok(await _servicio.MapaAsync(id));

    [Authorize(Roles = "Admin")]
    [HttpPost]
    public async Task<ActionResult<RutaDto>> Crear(RutaGuardarDto dto)
    {
        var ruta = await _servicio.CrearAsync(dto);
        return CreatedAtAction(nameof(Obtener), new { id = ruta.Id }, ruta);
    }

    [Authorize(Roles = "Admin")]
    [HttpPut("{id:int}")]
    public async Task<ActionResult<RutaDto>> Actualizar(int id, RutaGuardarDto dto) =>
        Ok(await _servicio.ActualizarAsync(id, dto));

    [Authorize(Roles = "Admin")]
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Desactivar(int id)
    {
        await _servicio.DesactivarAsync(id);
        return NoContent();
    }
}
