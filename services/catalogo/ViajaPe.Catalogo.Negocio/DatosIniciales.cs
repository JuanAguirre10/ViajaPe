using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using ViajaPe.Catalogo.Datos;
using ViajaPe.Catalogo.Entidades;

namespace ViajaPe.Catalogo.Negocio;

public static class DatosIniciales
{
    private record TerminalSemilla(string Codigo, string Nombre, string Ciudad, string Departamento, string Direccion, decimal Latitud, decimal Longitud);
    private record RutaSemilla(string Origen, string Destino, List<decimal[]> Geometria, int DistanciaKm, int DuracionMinutos,
        List<string> Horarios, decimal PrecioEconomico, decimal PrecioCama, decimal PrecioVip);
    private record Semilla(List<TerminalSemilla> Terminales, List<RutaSemilla> Rutas);

    public static async Task CargarAsync(CatalogoContext context)
    {
        if (await context.Terminales.AnyAsync()) return;

        var semilla = LeerSemilla();

        var terminales = semilla.Terminales.ToDictionary(t => t.Codigo, t => new Terminal
        {
            Nombre = t.Nombre,
            Ciudad = t.Ciudad,
            Departamento = t.Departamento,
            Direccion = t.Direccion,
            Latitud = t.Latitud,
            Longitud = t.Longitud
        });
        context.Terminales.AddRange(terminales.Values);

        var buses = CrearFlota();
        context.Buses.AddRange(buses);

        var rutas = semilla.Rutas.Select(r => (Datos: r, Ruta: new Ruta
        {
            Origen = terminales[r.Origen],
            Destino = terminales[r.Destino],
            DistanciaKm = r.DistanciaKm,
            DuracionMinutos = r.DuracionMinutos,
            Geometria = JsonSerializer.Serialize(r.Geometria)
        })).ToList();
        context.Rutas.AddRange(rutas.Select(r => r.Ruta));

        var hoy = HoraPeru.Hoy;
        var dobles = buses.Where(b => b.Pisos == 2).ToList();
        var simples = buses.Where(b => b.Pisos == 1).ToList();
        var indice = 0;

        for (var dia = 0; dia <= 21; dia++)
        {
            foreach (var (datos, ruta) in rutas)
            {
                foreach (var hora in datos.Horarios)
                {
                    var salida = hoy.AddDays(dia).ToDateTime(TimeOnly.Parse(hora));
                    var corta = datos.DuracionMinutos <= 240;
                    var bus = corta && indice % 3 == 0 ? simples[indice % simples.Count] : dobles[indice % dobles.Count];
                    indice++;

                    var (piso1, piso2) = bus.ServicioPiso1 switch
                    {
                        "VIP 180°" => (datos.PrecioVip, datos.PrecioCama),
                        "Cama 160°" when bus.Pisos == 2 => (datos.PrecioCama, datos.PrecioEconomico),
                        "Cama 160°" => (datos.PrecioCama, 0m),
                        _ => (datos.PrecioEconomico, 0m)
                    };

                    var nocturno = salida.Hour >= 19 || salida.Hour < 5;
                    var finDeSemana = salida.DayOfWeek is DayOfWeek.Friday or DayOfWeek.Saturday or DayOfWeek.Sunday;
                    var factor = (nocturno ? 1.05m : 1m) * (finDeSemana ? 1.1m : 1m);

                    context.Viajes.Add(new Viaje
                    {
                        Ruta = ruta,
                        Bus = bus,
                        FechaSalida = salida,
                        FechaLlegada = salida.AddMinutes(datos.DuracionMinutos),
                        PrecioPiso1 = Redondear(piso1 * factor),
                        PrecioPiso2 = Redondear(piso2 * factor)
                    });
                }
            }
        }

        await context.SaveChangesAsync();
    }

    private static decimal Redondear(decimal precio) => precio == 0 ? 0 : Math.Ceiling(precio / 5) * 5;

    private static List<Bus> CrearFlota()
    {
        var flota = new List<Bus>();
        string[] placasDobles = ["BXF-701", "BXF-702", "BXF-703", "BXF-704", "BXF-705", "BXF-706", "CDA-811", "CDA-812", "CDA-813", "CDA-814", "CDA-815", "CDA-816"];
        for (var i = 0; i < placasDobles.Length; i++)
        {
            flota.Add(i < 6
                ? new Bus { Placa = placasDobles[i], Marca = "Marcopolo", Modelo = "Paradiso G8 1800 DD", Pisos = 2, AsientosPiso1 = 12, AsientosPiso2 = 42, ServicioPiso1 = "VIP 180°", ServicioPiso2 = "Cama 160°" }
                : new Bus { Placa = placasDobles[i], Marca = "Modasa", Modelo = "Zeus 5", Pisos = 2, AsientosPiso1 = 12, AsientosPiso2 = 42, ServicioPiso1 = "Cama 160°", ServicioPiso2 = "Semicama 140°" });
        }
        flota.Add(new Bus { Placa = "EGT-321", Marca = "Irizar", Modelo = "i6S", Pisos = 1, AsientosPiso1 = 30, ServicioPiso1 = "Cama 160°" });
        flota.Add(new Bus { Placa = "EGT-322", Marca = "Irizar", Modelo = "i6S", Pisos = 1, AsientosPiso1 = 30, ServicioPiso1 = "Cama 160°" });
        flota.Add(new Bus { Placa = "EGT-410", Marca = "Irizar", Modelo = "i8", Pisos = 1, AsientosPiso1 = 40, ServicioPiso1 = "Semicama 140°" });
        flota.Add(new Bus { Placa = "EGT-411", Marca = "Irizar", Modelo = "i8", Pisos = 1, AsientosPiso1 = 40, ServicioPiso1 = "Semicama 140°" });
        return flota;
    }

    private static Semilla LeerSemilla()
    {
        using var stream = typeof(DatosIniciales).Assembly.GetManifestResourceStream("ViajaPe.Catalogo.Negocio.Semilla.catalogo.json")!;
        return JsonSerializer.Deserialize<Semilla>(stream, new JsonSerializerOptions { PropertyNameCaseInsensitive = true })!;
    }
}
