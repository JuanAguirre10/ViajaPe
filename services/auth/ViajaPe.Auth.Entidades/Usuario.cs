using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace ViajaPe.Auth.Entidades;

[Table("Usuarios", Schema = "auth")]
public class Usuario
{
    public int Id { get; set; }

    [Required, StringLength(80)]
    public string Nombres { get; set; } = null!;

    [Required, StringLength(80)]
    public string Apellidos { get; set; } = null!;

    [Required, StringLength(8)]
    public string Dni { get; set; } = null!;

    [Required, StringLength(120)]
    public string Correo { get; set; } = null!;

    [StringLength(9)]
    public string? Telefono { get; set; }

    [Required, StringLength(100)]
    public string ClaveHash { get; set; } = null!;

    [Required, StringLength(20)]
    public string Rol { get; set; } = Roles.Cliente;

    public bool Activo { get; set; } = true;

    public DateTime FechaRegistro { get; set; } = DateTime.UtcNow;
}
