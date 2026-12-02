using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ViajaPe.Ventas.Entidades.Dtos;
using ViajaPe.Ventas.Negocio.Servicios;

namespace ViajaPe.Ventas.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class BoletosController : ControllerBase
{
    private readonly IBoletoServicio _servicio;

    public BoletosController(IBoletoServicio servicio) => _servicio = servicio;

    [HttpGet("mis-boletos")]
    public async Task<ActionResult<List<BoletoDto>>> MisBoletos() => Ok(await _servicio.MisBoletosAsync(User.Usuario()));

    [HttpGet("{codigo}")]
    public async Task<ActionResult<BoletoDto>> PorCodigo(string codigo) =>
        Ok(await _servicio.ObtenerPorCodigoAsync(codigo, User.Usuario()));

    [Authorize(Roles = "Admin,Vendedor")]
    [HttpGet("manifiesto/{viajeId:int}")]
    public async Task<ActionResult<List<BoletoDto>>> Manifiesto(int viajeId) => Ok(await _servicio.ManifiestoAsync(viajeId));

    [Authorize(Roles = "Admin,Vendedor")]
    [HttpPut("{codigo}/embarque")]
    public async Task<ActionResult<BoletoDto>> Embarcar(string codigo) => Ok(await _servicio.EmbarcarAsync(codigo));

    [HttpPut("{id:int}/anular")]
    public async Task<ActionResult<BoletoDto>> Anular(int id, AnulacionDto dto) =>
        Ok(await _servicio.AnularAsync(id, dto, User.Usuario()));

    [Authorize(Roles = "Admin")]
    [HttpGet("resumen")]
    public async Task<ActionResult<ResumenVentasDto>> Resumen() => Ok(await _servicio.ResumenAsync());
}
