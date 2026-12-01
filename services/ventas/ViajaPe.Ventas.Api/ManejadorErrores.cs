using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Mvc;
using ViajaPe.Ventas.Negocio;

namespace ViajaPe.Ventas.Api;

public class ManejadorErrores : IExceptionHandler
{
    public async ValueTask<bool> TryHandleAsync(HttpContext context, Exception exception, CancellationToken ct)
    {
        var (estado, titulo) = exception switch
        {
            NoEncontradoException => (StatusCodes.Status404NotFound, "No encontrado"),
            ReglaNegocioException => (StatusCodes.Status409Conflict, "Operación no permitida"),
            AccesoDenegadoException => (StatusCodes.Status403Forbidden, "Acceso denegado"),
            ServicioNoDisponibleException => (StatusCodes.Status503ServiceUnavailable, "Servicio no disponible"),
            _ => (StatusCodes.Status500InternalServerError, "Error interno")
        };

        context.Response.StatusCode = estado;
        await context.Response.WriteAsJsonAsync(new ProblemDetails
        {
            Status = estado,
            Title = titulo,
            Detail = estado == StatusCodes.Status500InternalServerError ? "Ocurrió un error inesperado." : exception.Message
        }, ct);
        return true;
    }
}
