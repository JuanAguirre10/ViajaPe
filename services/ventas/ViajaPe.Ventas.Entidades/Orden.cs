using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace ViajaPe.Ventas.Entidades;

[Table("Ordenes", Schema = "ventas")]
public class Orden
{
    public int Id { get; set; }

    [Required, StringLength(12)]
    public string Codigo { get; set; } = null!;

    public int UsuarioId { get; set; }

    [Required, StringLength(120)]
    public string CompradorNombre { get; set; } = null!;

    [StringLength(120)]
    public string? CompradorCorreo { get; set; }

    [StringLength(9)]
    public string? CompradorTelefono { get; set; }

    [Required, StringLength(10)]
    public string Canal { get; set; } = Canales.Web;

    public int ViajeId { get; set; }

    [Required, StringLength(60)]
    public string Origen { get; set; } = null!;

    [Required, StringLength(100)]
    public string TerminalOrigen { get; set; } = null!;

    [Required, StringLength(60)]
    public string Destino { get; set; } = null!;

    [Required, StringLength(100)]
    public string TerminalDestino { get; set; } = null!;

    public DateTime FechaSalida { get; set; }

    public DateTime FechaLlegada { get; set; }

    [Required, StringLength(7)]
    public string BusPlaca { get; set; } = null!;

    [Column(TypeName = "decimal(10,2)")]
    public decimal Total { get; set; }

    [Required, StringLength(20)]
    public string Estado { get; set; } = EstadosOrden.PendientePago;

    public DateTime FechaCreacion { get; set; }

    public DateTime ExpiraEn { get; set; }

    public DateTime? FechaPago { get; set; }

    public ICollection<Boleto> Boletos { get; set; } = new List<Boleto>();
}

public static class EstadosOrden
{
    public const string PendientePago = "PendientePago";
    public const string Pagada = "Pagada";
    public const string Expirada = "Expirada";
    public const string Cancelada = "Cancelada";
}

public static class Canales
{
    public const string Web = "Web";
    public const string Counter = "Counter";
}
