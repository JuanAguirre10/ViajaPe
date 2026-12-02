using System.ComponentModel.DataAnnotations;

namespace ViajaPe.Ventas.Entidades.Dtos;

public class AsientoElegidoDto
{
    [Range(1, 120, ErrorMessage = "El número de asiento no es válido.")]
    public int Asiento { get; set; }

    [Range(1, 2, ErrorMessage = "El piso debe ser 1 o 2.")]
    public int Piso { get; set; }
}

public class OrdenCrearDto
{
    [Range(1, int.MaxValue, ErrorMessage = "Indica el viaje.")]
    public int ViajeId { get; set; }

    [Required(ErrorMessage = "Elige al menos un asiento.")]
    [MinLength(1, ErrorMessage = "Elige al menos un asiento.")]
    [MaxLength(5, ErrorMessage = "Puedes comprar hasta 5 asientos por compra.")]
    public List<AsientoElegidoDto> Asientos { get; set; } = new();
}

public class PasajeroDto
{
    [Range(1, int.MaxValue)]
    public int BoletoId { get; set; }

    [Required(ErrorMessage = "El tipo de documento es obligatorio.")]
    [RegularExpression("^(DNI|CE|Pasaporte)$", ErrorMessage = "El tipo de documento debe ser DNI, CE o Pasaporte.")]
    public string TipoDocumento { get; set; } = "DNI";

    [Required(ErrorMessage = "El número de documento es obligatorio.")]
    [RegularExpression(@"^[A-Za-z0-9]{8,12}$", ErrorMessage = "El documento debe tener entre 8 y 12 caracteres.")]
    public string NumeroDocumento { get; set; } = null!;

    [Required(ErrorMessage = "Los nombres son obligatorios.")]
    [StringLength(80, MinimumLength = 2, ErrorMessage = "Los nombres deben tener entre 2 y 80 caracteres.")]
    public string Nombres { get; set; } = null!;

    [Required(ErrorMessage = "Los apellidos son obligatorios.")]
    [StringLength(80, MinimumLength = 2, ErrorMessage = "Los apellidos deben tener entre 2 y 80 caracteres.")]
    public string Apellidos { get; set; } = null!;

    [Required(ErrorMessage = "La fecha de nacimiento es obligatoria.")]
    public DateOnly FechaNacimiento { get; set; }

    [Required(ErrorMessage = "El sexo es obligatorio.")]
    [RegularExpression("^(M|F)$", ErrorMessage = "El sexo debe ser M o F.")]
    public string Sexo { get; set; } = null!;
}

public class PasajerosDto
{
    [Required(ErrorMessage = "El correo del comprador es obligatorio.")]
    [EmailAddress(ErrorMessage = "El correo no tiene un formato válido.")]
    public string CompradorCorreo { get; set; } = null!;

    [Required(ErrorMessage = "El celular del comprador es obligatorio.")]
    [RegularExpression(@"^9\d{8}$", ErrorMessage = "El celular debe tener 9 dígitos y empezar con 9.")]
    public string CompradorTelefono { get; set; } = null!;

    [Required, MinLength(1)]
    public List<PasajeroDto> Pasajeros { get; set; } = new();
}

public class BoletoDto
{
    public int Id { get; set; }
    public string Codigo { get; set; } = null!;
    public int OrdenId { get; set; }
    public string OrdenCodigo { get; set; } = null!;
    public int ViajeId { get; set; }
    public int Asiento { get; set; }
    public int Piso { get; set; }
    public string Servicio { get; set; } = null!;
    public decimal Precio { get; set; }
    public string? TipoDocumento { get; set; }
    public string? NumeroDocumento { get; set; }
    public string? Nombres { get; set; }
    public string? Apellidos { get; set; }
    public string? Pasajero { get; set; }
    public DateOnly? FechaNacimiento { get; set; }
    public bool EsMenor { get; set; }
    public string? Sexo { get; set; }
    public string Estado { get; set; } = null!;
    public bool Embarcado { get; set; }
    public string Origen { get; set; } = null!;
    public string TerminalOrigen { get; set; } = null!;
    public string Destino { get; set; } = null!;
    public string TerminalDestino { get; set; } = null!;
    public DateTime FechaSalida { get; set; }
    public DateTime FechaLlegada { get; set; }
    public DateTime HoraEmbarque { get; set; }
    public string BusPlaca { get; set; } = null!;
    public string? MotivoAnulacion { get; set; }
}

public class OrdenDto
{
    public int Id { get; set; }
    public string Codigo { get; set; } = null!;
    public int UsuarioId { get; set; }
    public string CompradorNombre { get; set; } = null!;
    public string? CompradorCorreo { get; set; }
    public string? CompradorTelefono { get; set; }
    public string Canal { get; set; } = null!;
    public int ViajeId { get; set; }
    public string Origen { get; set; } = null!;
    public string TerminalOrigen { get; set; } = null!;
    public string Destino { get; set; } = null!;
    public string TerminalDestino { get; set; } = null!;
    public DateTime FechaSalida { get; set; }
    public DateTime FechaLlegada { get; set; }
    public string BusPlaca { get; set; } = null!;
    public decimal Total { get; set; }
    public string Estado { get; set; } = null!;
    public DateTime FechaCreacion { get; set; }
    public DateTime ExpiraEn { get; set; }
    public int SegundosRestantes { get; set; }
    public DateTime? FechaPago { get; set; }
    public bool PasajerosCompletos { get; set; }
    public List<BoletoDto> Boletos { get; set; } = new();
}

public class AnulacionDto
{
    [Required(ErrorMessage = "Indica el motivo de la anulación.")]
    [StringLength(200, MinimumLength = 5, ErrorMessage = "El motivo debe tener entre 5 y 200 caracteres.")]
    public string Motivo { get; set; } = null!;
}
