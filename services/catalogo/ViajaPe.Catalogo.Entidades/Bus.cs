using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace ViajaPe.Catalogo.Entidades;

[Table("Buses", Schema = "catalogo")]
public class Bus
{
    public int Id { get; set; }

    [Required, StringLength(7)]
    public string Placa { get; set; } = null!;

    [Required, StringLength(40)]
    public string Marca { get; set; } = null!;

    [Required, StringLength(60)]
    public string Modelo { get; set; } = null!;

    public int Pisos { get; set; } = 2;

    public int AsientosPiso1 { get; set; }

    public int AsientosPiso2 { get; set; }

    [Required, StringLength(30)]
    public string ServicioPiso1 { get; set; } = null!;

    [StringLength(30)]
    public string? ServicioPiso2 { get; set; }

    public bool Activo { get; set; } = true;
}
