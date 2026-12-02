using System.ComponentModel.DataAnnotations;

namespace ViajaPe.Catalogo.Entidades.Dtos;

public class TerminalDto
{
    public int Id { get; set; }
    public string Nombre { get; set; } = null!;
    public string Ciudad { get; set; } = null!;
    public string Departamento { get; set; } = null!;
    public string Direccion { get; set; } = null!;
    public decimal Latitud { get; set; }
    public decimal Longitud { get; set; }
    public bool Activo { get; set; }
}

public class TerminalGuardarDto
{
    [Required(ErrorMessage = "El nombre es obligatorio.")]
    [StringLength(100, MinimumLength = 3, ErrorMessage = "El nombre debe tener entre 3 y 100 caracteres.")]
    public string Nombre { get; set; } = null!;

    [Required(ErrorMessage = "La ciudad es obligatoria.")]
    [StringLength(60)]
    public string Ciudad { get; set; } = null!;

    [Required(ErrorMessage = "El departamento es obligatorio.")]
    [StringLength(60)]
    public string Departamento { get; set; } = null!;

    [Required(ErrorMessage = "La dirección es obligatoria.")]
    [StringLength(200)]
    public string Direccion { get; set; } = null!;

    [Range(-18.5, 0, ErrorMessage = "La latitud debe estar dentro del Perú.")]
    public decimal Latitud { get; set; }

    [Range(-81.5, -68.5, ErrorMessage = "La longitud debe estar dentro del Perú.")]
    public decimal Longitud { get; set; }
}

public class CiudadDto
{
    public string Ciudad { get; set; } = null!;
    public string Departamento { get; set; } = null!;
    public int Terminales { get; set; }
}
