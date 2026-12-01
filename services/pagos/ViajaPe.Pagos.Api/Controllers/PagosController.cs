using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using ViajaPe.Pagos.Entidades.Dtos;
using ViajaPe.Pagos.Negocio.Servicios;

namespace ViajaPe.Pagos.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class PagosController : ControllerBase
{
    private readonly IPagoServicio _servicio;

    public PagosController(IPagoServicio servicio) => _servicio = servicio;

    [HttpPost]
    public async Task<ActionResult<PagoDto>> Pagar(PagoCrearDto dto)
    {
        var pago = await _servicio.PagarAsync(dto, User.Usuario());
        return pago.Estado == "Aprobado"
            ? StatusCode(StatusCodes.Status201Created, pago)
            : UnprocessableEntity(pago);
    }

    [HttpGet]
    public async Task<ActionResult<PaginaPagosDto>> Listar([FromQuery] FiltroPagosDto filtro) =>
        Ok(await _servicio.ListarAsync(User.Usuario(), filtro));

    [HttpGet("orden/{ordenId:int}")]
    public async Task<ActionResult<List<PagoDto>>> DeLaOrden(int ordenId) =>
        Ok(await _servicio.DeLaOrdenAsync(ordenId, User.Usuario()));
}
