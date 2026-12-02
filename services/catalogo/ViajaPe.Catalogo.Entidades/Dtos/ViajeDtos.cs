using System.ComponentModel.DataAnnotations;

namespace ViajaPe.Catalogo.Entidades.Dtos;

public class ViajeDto
{
    public int Id { get; set; }
    public int RutaId { get; set; }
    public TerminalDto Origen { get; set; } = null!;
    public TerminalDto Destino { get; set; } = null!;
    public int DistanciaKm { get; set; }
    public BusDto Bus { get; set; } = null!;
    public DateTime FechaSalida { get; set; }
    public DateTime FechaLlegada { get; set; }
    public int DuracionMinutos { get; set; }
    public string DuracionTexto { get; set; } = null!;
    public decimal PrecioPiso1 { get; set; }
    public decimal PrecioPiso2 { get; set; }
    public decimal PrecioDesde { get; set; }
    public string Estado { get; set; } = null!;
}

public class ViajeGuardarDto
{
    [Range(1, int.MaxValue, ErrorMessage = "Selecciona la ruta.")]
    public int RutaId { get; set; }

    [Range(1, int.MaxValue, ErrorMessage = "Selecciona el bus.")]
    public int BusId { get; set; }

    [Required(ErrorMessage = "La fecha de salida es obligatoria.")]
    public DateTime FechaSalida { get; set; }

    [Range(10, 1000, ErrorMessage = "El precio del primer piso debe estar entre S/ 10 y S/ 1000.")]
    public decimal PrecioPiso1 { get; set; }

    [Range(0, 1000, ErrorMessage = "El precio del segundo piso debe estar entre S/ 0 y S/ 1000.")]
    public decimal PrecioPiso2 { get; set; }
}

public class BusquedaDto
{
    [Required(ErrorMessage = "Indica la ciudad de origen.")]
    public string Origen { get; set; } = null!;

    [Required(ErrorMessage = "Indica la ciudad de destino.")]
    public string Destino { get; set; } = null!;

    [Required(ErrorMessage = "Indica la fecha de viaje.")]
    public DateOnly Fecha { get; set; }
}

public class FechaPrecioDto
{
    public DateOnly Fecha { get; set; }
    public decimal? PrecioDesde { get; set; }
    public int Salidas { get; set; }
}
