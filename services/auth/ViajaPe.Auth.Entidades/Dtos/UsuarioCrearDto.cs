using System.ComponentModel.DataAnnotations;

namespace ViajaPe.Auth.Entidades.Dtos;

public class UsuarioCrearDto : RegistroDto
{
    [Required(ErrorMessage = "El rol es obligatorio.")]
    [RegularExpression("^(Admin|Vendedor|Cliente)$", ErrorMessage = "El rol debe ser Admin, Vendedor o Cliente.")]
    public string Rol { get; set; } = null!;
}
