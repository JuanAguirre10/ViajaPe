using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ViajaPe.Ventas.Entidades.Dtos;
using ViajaPe.Ventas.Negocio.Servicios;

namespace ViajaPe.Ventas.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class OrdenesController : ControllerBase
{
    private readonly IOrdenServicio _servicio;

    public OrdenesController(IOrdenServicio servicio) => _servicio = servicio;

    [Authorize]
    [HttpGet]
    public async Task<ActionResult<PaginaOrdenesDto>> Listar([FromQuery] FiltroOrdenesDto filtro) =>
        Ok(await _servicio.ListarAsync(User.Usuario(), filtro));

    [Authorize]
    [HttpGet("{id:int}")]
    public async Task<ActionResult<OrdenDto>> Obtener(int id) => Ok(await _servicio.ObtenerAsync(id, User.Usuario()));

    [Authorize]
    [HttpPost]
    public async Task<ActionResult<OrdenDto>> Crear(OrdenCrearDto dto)
    {
        var orden = await _servicio.CrearAsync(dto, User.Usuario());
        return CreatedAtAction(nameof(Obtener), new { id = orden.Id }, orden);
    }

    [Authorize]
    [HttpPut("{id:int}/pasajeros")]
    public async Task<ActionResult<OrdenDto>> Pasajeros(int id, PasajerosDto dto) =>
        Ok(await _servicio.RegistrarPasajerosAsync(id, dto, User.Usuario()));

    [Authorize]
    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Cancelar(int id)
    {
        await _servicio.CancelarAsync(id, User.Usuario());
        return NoContent();
    }

    [ClaveInterna]
    [ApiExplorerSettings(IgnoreApi = true)]
    [HttpGet("{id:int}/interno")]
    public async Task<ActionResult<OrdenDto>> ObtenerInterno(int id) => Ok(await _servicio.ObtenerAsync(id, null));

    [ClaveInterna]
    [ApiExplorerSettings(IgnoreApi = true)]
    [HttpPut("{id:int}/confirmar")]
    public async Task<ActionResult<OrdenDto>> Confirmar(int id) => Ok(await _servicio.ConfirmarPagoAsync(id));
}
