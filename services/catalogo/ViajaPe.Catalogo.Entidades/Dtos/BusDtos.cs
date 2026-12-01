using System.ComponentModel.DataAnnotations;

namespace ViajaPe.Catalogo.Entidades.Dtos;

public class BusDto
{
    public int Id { get; set; }
    public string Placa { get; set; } = null!;
    public string Marca { get; set; } = null!;
    public string Modelo { get; set; } = null!;
    public int Pisos { get; set; }
    public int AsientosPiso1 { get; set; }
    public int AsientosPiso2 { get; set; }
    public int TotalAsientos { get; set; }
    public string ServicioPiso1 { get; set; } = null!;
    public string? ServicioPiso2 { get; set; }
    public bool Activo { get; set; }
}

public class BusGuardarDto
{
    [Required(ErrorMessage = "La placa es obligatoria.")]
    [RegularExpression(@"^[A-Z0-9]{3}-[0-9]{3}$", ErrorMessage = "La placa debe tener el formato ABC-123.")]
    public string Placa { get; set; } = null!;

    [Required(ErrorMessage = "La marca es obligatoria.")]
    [StringLength(40)]
    public string Marca { get; set; } = null!;

    [Required(ErrorMessage = "El modelo es obligatorio.")]
    [StringLength(60)]
    public string Modelo { get; set; } = null!;

    [Range(1, 2, ErrorMessage = "El bus debe tener 1 o 2 pisos.")]
    public int Pisos { get; set; }

    [Range(9, 60, ErrorMessage = "El primer piso debe tener entre 9 y 60 asientos.")]
    public int AsientosPiso1 { get; set; }

    [Range(0, 60, ErrorMessage = "El segundo piso puede tener hasta 60 asientos.")]
    public int AsientosPiso2 { get; set; }

    [Required(ErrorMessage = "El servicio del primer piso es obligatorio.")]
    [StringLength(30)]
    public string ServicioPiso1 { get; set; } = null!;

    [StringLength(30)]
    public string? ServicioPiso2 { get; set; }
}
