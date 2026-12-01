using System.Net;
using System.Net.Http.Json;
using ViajaPe.Ventas.Entidades.Dtos;

namespace ViajaPe.Ventas.Negocio;

public interface ICatalogoCliente
{
    Task<ViajeCatalogoDto?> ObtenerViajeAsync(int id);
}

public class CatalogoCliente : ICatalogoCliente
{
    private readonly HttpClient _http;

    public CatalogoCliente(HttpClient http) => _http = http;

    public async Task<ViajeCatalogoDto?> ObtenerViajeAsync(int id)
    {
        try
        {
            var respuesta = await _http.GetAsync($"api/viajes/{id}");
            if (respuesta.StatusCode == HttpStatusCode.NotFound) return null;
            respuesta.EnsureSuccessStatusCode();
            return await respuesta.Content.ReadFromJsonAsync<ViajeCatalogoDto>();
        }
        catch (HttpRequestException)
        {
            throw new ServicioNoDisponibleException("El servicio de catálogo no responde. Intenta nuevamente en unos segundos.");
        }
    }
}
