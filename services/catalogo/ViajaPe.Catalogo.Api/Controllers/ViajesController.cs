using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ViajaPe.Catalogo.Entidades.Dtos;
using ViajaPe.Catalogo.Negocio.Servicios;

namespace ViajaPe.Catalogo.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ViajesController : ControllerBase
{
    private readonly IViajeServicio _servicio;

    public ViajesController(IViajeServicio servicio) => _servicio = servicio;

    [HttpGet("buscar")]
    public async Task<ActionResult<List<ViajeDto>>> Buscar([FromQuery] BusquedaDto dto) =>
        Ok(await _servicio.BuscarAsync(dto));

    [HttpGet("calendario")]
    public async Task<ActionResult<List<FechaPrecioDto>>> Calendario([FromQuery] BusquedaDto dto) =>
        Ok(await _servicio.CalendarioAsync(dto));

    [HttpGet("{id:int}")]
    public async Task<ActionResult<ViajeDto>> Obtener(int id) => Ok(await _servicio.ObtenerAsync(id));

    [Authorize(Roles = "Admin,Vendedor")]
    [HttpGet]
    public async Task<ActionResult<List<ViajeDto>>> Listar([FromQuery] DateOnly? desde, [FromQuery] DateOnly? hasta, [FromQuery] int? rutaId) =>
        Ok(await _servicio.ListarAsync(desde, hasta, rutaId));

    [Authorize(Roles = "Admin")]
    [HttpPost]
    public async Task<ActionResult<ViajeDto>> Crear(ViajeGuardarDto dto)
    {
        var viaje = await _servicio.CrearAsync(dto);
        return CreatedAtAction(nameof(Obtener), new { id = viaje.Id }, viaje);
    }

    [Authorize(Roles = "Admin")]
    [HttpPut("{id:int}")]
    public async Task<ActionResult<ViajeDto>> Actualizar(int id, ViajeGuardarDto dto) =>
        Ok(await _servicio.ActualizarAsync(id, dto));

    [Authorize(Roles = "Admin")]
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Cancelar(int id)
    {
        await _servicio.CancelarAsync(id);
        return NoContent();
    }
}
