using System.ComponentModel.DataAnnotations;

namespace ViajaPe.Auth.Entidades.Dtos;

public class UsuarioActualizarDto
{
    [Required(ErrorMessage = "Los nombres son obligatorios.")]
    [StringLength(80, MinimumLength = 2, ErrorMessage = "Los nombres deben tener entre 2 y 80 caracteres.")]
    public string Nombres { get; set; } = null!;

    [Required(ErrorMessage = "Los apellidos son obligatorios.")]
    [StringLength(80, MinimumLength = 2, ErrorMessage = "Los apellidos deben tener entre 2 y 80 caracteres.")]
    public string Apellidos { get; set; } = null!;

    [RegularExpression(@"^9\d{8}$", ErrorMessage = "El celular debe tener 9 dígitos y empezar con 9.")]
    public string? Telefono { get; set; }

    [Required(ErrorMessage = "El rol es obligatorio.")]
    [RegularExpression("^(Admin|Vendedor|Cliente)$", ErrorMessage = "El rol debe ser Admin, Vendedor o Cliente.")]
    public string Rol { get; set; } = null!;

    public bool Activo { get; set; } = true;
}
