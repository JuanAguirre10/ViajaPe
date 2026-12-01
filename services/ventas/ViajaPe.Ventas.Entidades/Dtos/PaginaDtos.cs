using System.ComponentModel.DataAnnotations;

namespace ViajaPe.Ventas.Entidades.Dtos;

public class FiltroOrdenesDto
{
    public DateOnly? Desde { get; set; }

    public DateOnly? Hasta { get; set; }

    [RegularExpression("^(PendientePago|Pagada|Expirada|Cancelada)$", ErrorMessage = "El estado no es válido.")]
    public string? Estado { get; set; }

    [StringLength(60, ErrorMessage = "La búsqueda admite hasta 60 caracteres.")]
    public string? Buscar { get; set; }

    [Range(1, 100000, ErrorMessage = "La página debe ser mayor que cero.")]
    public int Pagina { get; set; } = 1;

    [Range(5, 100, ErrorMessage = "El tamaño de página debe estar entre 5 y 100.")]
    public int Tamano { get; set; } = 20;
}

public class PaginaOrdenesDto
{
    public List<OrdenDto> Items { get; set; } = new();
    public int Total { get; set; }
    public int Pagina { get; set; }
    public int Tamano { get; set; }
    public int TotalPaginas { get; set; }
    public int Pagadas { get; set; }
    public int Boletos { get; set; }
    public decimal Monto { get; set; }
}
