using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace ViajaPe.Ventas.Entidades;

[Table("Boletos", Schema = "ventas")]
public class Boleto
{
    public int Id { get; set; }

    [Required, StringLength(12)]
    public string Codigo { get; set; } = null!;

    public int OrdenId { get; set; }
    public Orden Orden { get; set; } = null!;

    public int ViajeId { get; set; }

    public int Asiento { get; set; }

    public int Piso { get; set; }

    [Required, StringLength(30)]
    public string Servicio { get; set; } = null!;

    [Column(TypeName = "decimal(10,2)")]
    public decimal Precio { get; set; }

    [StringLength(10)]
    public string? TipoDocumento { get; set; }

    [StringLength(12)]
    public string? NumeroDocumento { get; set; }

    [StringLength(80)]
    public string? Nombres { get; set; }

    [StringLength(80)]
    public string? Apellidos { get; set; }

    public DateOnly? FechaNacimiento { get; set; }

    [StringLength(1)]
    public string? Sexo { get; set; }

    [Required, StringLength(20)]
    public string Estado { get; set; } = EstadosBoleto.Reservado;

    public DateTime? FechaAnulacion { get; set; }

    [StringLength(200)]
    public string? MotivoAnulacion { get; set; }

    public bool Embarcado { get; set; }
}

public static class EstadosBoleto
{
    public const string Reservado = "Reservado";
    public const string Pagado = "Pagado";
    public const string Anulado = "Anulado";
    public const string Liberado = "Liberado";
}
