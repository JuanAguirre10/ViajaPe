using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace ViajaPe.Catalogo.Entidades;

[Table("Viajes", Schema = "catalogo")]
public class Viaje
{
    public int Id { get; set; }

    public int RutaId { get; set; }
    public Ruta Ruta { get; set; } = null!;

    public int BusId { get; set; }
    public Bus Bus { get; set; } = null!;

    public DateTime FechaSalida { get; set; }

    public DateTime FechaLlegada { get; set; }

    [Column(TypeName = "decimal(10,2)")]
    public decimal PrecioPiso1 { get; set; }

    [Column(TypeName = "decimal(10,2)")]
    public decimal PrecioPiso2 { get; set; }

    [Required, StringLength(20)]
    public string Estado { get; set; } = EstadosViaje.Programado;
}

public static class EstadosViaje
{
    public const string Programado = "Programado";
    public const string Cancelado = "Cancelado";
}
