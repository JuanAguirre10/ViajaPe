using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace ViajaPe.Pagos.Entidades;

[Table("Pagos", Schema = "pagos")]
public class Pago
{
    public int Id { get; set; }

    public int OrdenId { get; set; }

    [Required, StringLength(12)]
    public string OrdenCodigo { get; set; } = null!;

    public int UsuarioId { get; set; }

    [Required, StringLength(130)]
    public string Ruta { get; set; } = null!;

    public DateTime FechaSalida { get; set; }

    public int CantidadBoletos { get; set; }

    [Column(TypeName = "decimal(10,2)")]
    public decimal Monto { get; set; }

    [Required, StringLength(15)]
    public string Metodo { get; set; } = null!;

    [Required, StringLength(12)]
    public string Estado { get; set; } = null!;

    [StringLength(120)]
    public string? MotivoRechazo { get; set; }

    [Required, StringLength(20)]
    public string NumeroOperacion { get; set; } = null!;

    [Required, StringLength(60)]
    public string Detalle { get; set; } = null!;

    [StringLength(10)]
    public string? TipoComprobante { get; set; }

    [StringLength(15)]
    public string? NumeroComprobante { get; set; }

    [StringLength(11)]
    public string? Ruc { get; set; }

    [StringLength(150)]
    public string? RazonSocial { get; set; }

    [Required, StringLength(10)]
    public string Canal { get; set; } = null!;

    public DateTime Fecha { get; set; }
}

public static class MetodosPago
{
    public const string Tarjeta = "Tarjeta";
    public const string Yape = "Yape";
    public const string Plin = "Plin";
    public const string PagoEfectivo = "PagoEfectivo";
    public const string Efectivo = "Efectivo";
}

public static class EstadosPago
{
    public const string Aprobado = "Aprobado";
    public const string Rechazado = "Rechazado";
}
