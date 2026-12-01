using System.Security.Claims;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;
using ViajaPe.Ventas.Negocio;

namespace ViajaPe.Ventas.Api;

public static class Seguridad
{
    public static UsuarioActual Usuario(this ClaimsPrincipal user) => new(
        int.Parse(user.FindFirstValue(ClaimTypes.NameIdentifier)!),
        user.FindFirstValue("name") ?? user.FindFirstValue(ClaimTypes.Name) ?? "",
        user.FindFirstValue(ClaimTypes.Email) ?? "",
        user.FindFirstValue(ClaimTypes.Role) ?? "Cliente");
}

public class ClaveInternaAttribute : Attribute, IAuthorizationFilter
{
    public void OnAuthorization(AuthorizationFilterContext context)
    {
        var esperada = context.HttpContext.RequestServices.GetRequiredService<IConfiguration>()["ClaveInterna"];
        var recibida = context.HttpContext.Request.Headers["X-Clave-Interna"].ToString();
        if (string.IsNullOrEmpty(esperada) || recibida != esperada)
            context.Result = new UnauthorizedObjectResult(new ProblemDetails { Status = 401, Title = "Solo para uso interno entre servicios" });
    }
}
