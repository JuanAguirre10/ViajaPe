using Microsoft.AspNetCore.Mvc;
using ViajaPe.Ventas.Entidades.Dtos;
using ViajaPe.Ventas.Negocio.Servicios;

namespace ViajaPe.Ventas.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AsientosController : ControllerBase
{
    private readonly IBoletoServicio _servicio;

    public AsientosController(IBoletoServicio servicio) => _servicio = servicio;

    [HttpGet("{viajeId:int}")]
    public async Task<ActionResult<List<AsientoOcupadoDto>>> Ocupados(int viajeId) =>
        Ok(await _servicio.AsientosOcupadosAsync(viajeId));

    [HttpGet("ocupacion")]
    public async Task<ActionResult<List<OcupacionDto>>> Ocupacion([FromQuery] string ids)
    {
        var lista = ids.Split(',', StringSplitOptions.RemoveEmptyEntries)
            .Select(x => int.TryParse(x, out var id) ? id : 0)
            .Where(id => id > 0).Distinct().Take(100).ToList();
        return Ok(await _servicio.OcupacionAsync(lista));
    }
}
