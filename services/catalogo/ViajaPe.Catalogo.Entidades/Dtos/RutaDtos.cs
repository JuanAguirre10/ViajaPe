using System.ComponentModel.DataAnnotations;

namespace ViajaPe.Catalogo.Entidades.Dtos;

public class RutaDto
{
    public int Id { get; set; }
    public TerminalDto Origen { get; set; } = null!;
    public TerminalDto Destino { get; set; } = null!;
    public int DistanciaKm { get; set; }
    public int DuracionMinutos { get; set; }
    public string DuracionTexto { get; set; } = null!;
    public decimal? PrecioDesde { get; set; }
    public bool Activo { get; set; }
}

public class RutaGuardarDto
{
    [Range(1, int.MaxValue, ErrorMessage = "Selecciona el terminal de origen.")]
    public int OrigenId { get; set; }

    [Range(1, int.MaxValue, ErrorMessage = "Selecciona el terminal de destino.")]
    public int DestinoId { get; set; }

    [Range(10, 3000, ErrorMessage = "La distancia debe estar entre 10 y 3000 km.")]
    public int DistanciaKm { get; set; }

    [Range(30, 2880, ErrorMessage = "La duración debe estar entre 30 minutos y 48 horas.")]
    public int DuracionMinutos { get; set; }
}

public class RutaMapaDto
{
    public int Id { get; set; }
    public TerminalDto Origen { get; set; } = null!;
    public TerminalDto Destino { get; set; } = null!;
    public int DistanciaKm { get; set; }
    public string DuracionTexto { get; set; } = null!;
    public List<decimal[]> Coordenadas { get; set; } = new();
}
