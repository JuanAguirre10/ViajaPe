using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ViajaPe.Catalogo.Entidades.Dtos;
using ViajaPe.Catalogo.Negocio.Servicios;

namespace ViajaPe.Catalogo.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin,Vendedor")]
public class BusesController : ControllerBase
{
    private readonly IBusServicio _servicio;

    public BusesController(IBusServicio servicio) => _servicio = servicio;

    [HttpGet]
    public async Task<ActionResult<List<BusDto>>> Listar([FromQuery] bool todos = false) =>
        Ok(await _servicio.ListarAsync(todos));

    [HttpGet("{id:int}")]
    public async Task<ActionResult<BusDto>> Obtener(int id) => Ok(await _servicio.ObtenerAsync(id));

    [Authorize(Roles = "Admin")]
    [HttpPost]
    public async Task<ActionResult<BusDto>> Crear(BusGuardarDto dto)
    {
        var bus = await _servicio.CrearAsync(dto);
        return CreatedAtAction(nameof(Obtener), new { id = bus.Id }, bus);
    }

    [Authorize(Roles = "Admin")]
    [HttpPut("{id:int}")]
    public async Task<ActionResult<BusDto>> Actualizar(int id, BusGuardarDto dto) =>
        Ok(await _servicio.ActualizarAsync(id, dto));

    [Authorize(Roles = "Admin")]
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Desactivar(int id)
    {
        await _servicio.DesactivarAsync(id);
        return NoContent();
    }
}
