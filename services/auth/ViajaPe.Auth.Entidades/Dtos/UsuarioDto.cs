namespace ViajaPe.Auth.Entidades.Dtos;

public class UsuarioDto
{
    public int Id { get; set; }
    public string Nombres { get; set; } = null!;
    public string Apellidos { get; set; } = null!;
    public string NombreCompleto { get; set; } = null!;
    public string Dni { get; set; } = null!;
    public string Correo { get; set; } = null!;
    public string? Telefono { get; set; }
    public string Rol { get; set; } = null!;
    public bool Activo { get; set; }
    public DateTime FechaRegistro { get; set; }
}
