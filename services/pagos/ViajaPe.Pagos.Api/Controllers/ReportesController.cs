using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ViajaPe.Pagos.Entidades.Dtos;
using ViajaPe.Pagos.Negocio.Servicios;

namespace ViajaPe.Pagos.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin")]
public class ReportesController : ControllerBase
{
    private readonly IReporteServicio _servicio;

    public ReportesController(IReporteServicio servicio) => _servicio = servicio;

    [HttpGet("resumen")]
    public async Task<ActionResult<ResumenPagosDto>> Resumen() => Ok(await _servicio.ResumenAsync());

    [HttpGet("ventas-por-dia")]
    public async Task<ActionResult<List<VentaDiaDto>>> PorDia([FromQuery] DateOnly? desde, [FromQuery] DateOnly? hasta) =>
        Ok(await _servicio.VentasPorDiaAsync(desde, hasta));

    [HttpGet("ventas-por-ruta")]
    public async Task<ActionResult<List<VentaRutaDto>>> PorRuta([FromQuery] DateOnly? desde, [FromQuery] DateOnly? hasta) =>
        Ok(await _servicio.VentasPorRutaAsync(desde, hasta));

    [HttpGet("ventas-por-metodo")]
    public async Task<ActionResult<List<VentaMetodoDto>>> PorMetodo([FromQuery] DateOnly? desde, [FromQuery] DateOnly? hasta) =>
        Ok(await _servicio.VentasPorMetodoAsync(desde, hasta));
}
