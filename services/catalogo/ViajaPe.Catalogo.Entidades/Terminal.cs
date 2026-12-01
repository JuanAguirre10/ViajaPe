using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace ViajaPe.Catalogo.Entidades;

[Table("Terminales", Schema = "catalogo")]
public class Terminal
{
    public int Id { get; set; }

    [Required, StringLength(100)]
    public string Nombre { get; set; } = null!;

    [Required, StringLength(60)]
    public string Ciudad { get; set; } = null!;

    [Required, StringLength(60)]
    public string Departamento { get; set; } = null!;

    [Required, StringLength(200)]
    public string Direccion { get; set; } = null!;

    [Column(TypeName = "decimal(9,6)")]
    public decimal Latitud { get; set; }

    [Column(TypeName = "decimal(9,6)")]
    public decimal Longitud { get; set; }

    public bool Activo { get; set; } = true;
}
