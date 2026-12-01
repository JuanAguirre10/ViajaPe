using System.Net;
using System.Net.Http.Json;
using ViajaPe.Pagos.Entidades.Dtos;

namespace ViajaPe.Pagos.Negocio;

public interface IVentasCliente
{
    Task<OrdenVentasDto?> ObtenerOrdenAsync(int id);
    Task ConfirmarPagoAsync(int id);
}

public class VentasCliente : IVentasCliente
{
    private record Problema(string? Detail);

    private readonly HttpClient _http;

    public VentasCliente(HttpClient http) => _http = http;

    public async Task<OrdenVentasDto?> ObtenerOrdenAsync(int id)
    {
        var respuesta = await Enviar(() => _http.GetAsync($"api/ordenes/{id}/interno"));
        if (respuesta.StatusCode == HttpStatusCode.NotFound) return null;
        await Verificar(respuesta);
        return await respuesta.Content.ReadFromJsonAsync<OrdenVentasDto>();
    }

    public async Task ConfirmarPagoAsync(int id)
    {
        var respuesta = await Enviar(() => _http.PutAsync($"api/ordenes/{id}/confirmar", null));
        await Verificar(respuesta);
    }

    private static async Task<HttpResponseMessage> Enviar(Func<Task<HttpResponseMessage>> llamada)
    {
        try
        {
            return await llamada();
        }
        catch (HttpRequestException)
        {
            throw new ServicioNoDisponibleException("El servicio de ventas no responde. Intenta nuevamente en unos segundos.");
        }
    }

    private static async Task Verificar(HttpResponseMessage respuesta)
    {
        if (respuesta.IsSuccessStatusCode) return;
        if (respuesta.StatusCode == HttpStatusCode.Conflict)
        {
            var problema = await respuesta.Content.ReadFromJsonAsync<Problema>();
            throw new ReglaNegocioException(problema?.Detail ?? "La orden no se puede pagar.");
        }
        throw new ServicioNoDisponibleException("El servicio de ventas respondió con un error.");
    }
}
