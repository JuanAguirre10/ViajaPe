using System.ComponentModel.DataAnnotations;

namespace ViajaPe.Pagos.Entidades.Dtos;

public class TarjetaDto
{
    [Required(ErrorMessage = "El número de tarjeta es obligatorio.")]
    [RegularExpression(@"^[0-9 ]{15,23}$", ErrorMessage = "El número de tarjeta no es válido.")]
    public string Numero { get; set; } = null!;

    [Required(ErrorMessage = "El nombre del titular es obligatorio.")]
    [StringLength(60, MinimumLength = 3, ErrorMessage = "El nombre del titular no es válido.")]
    public string Titular { get; set; } = null!;

    [Required(ErrorMessage = "La fecha de vencimiento es obligatoria.")]
    [RegularExpression(@"^(0[1-9]|1[0-2])/[0-9]{2}$", ErrorMessage = "El vencimiento debe tener el formato MM/AA.")]
    public string Vencimiento { get; set; } = null!;

    [Required(ErrorMessage = "El CVV es obligatorio.")]
    [RegularExpression(@"^[0-9]{3,4}$", ErrorMessage = "El CVV debe tener 3 o 4 dígitos.")]
    public string Cvv { get; set; } = null!;
}

public class BilleteraDto
{
    [Required(ErrorMessage = "El celular es obligatorio.")]
    [RegularExpression(@"^9\d{8}$", ErrorMessage = "El celular debe tener 9 dígitos y empezar con 9.")]
    public string Celular { get; set; } = null!;

    [Required(ErrorMessage = "El código de aprobación es obligatorio.")]
    [RegularExpression(@"^\d{6}$", ErrorMessage = "El código de aprobación tiene 6 dígitos.")]
    public string CodigoAprobacion { get; set; } = null!;
}

public class PagoCrearDto
{
    [Range(1, int.MaxValue, ErrorMessage = "Indica la orden a pagar.")]
    public int OrdenId { get; set; }

    [Required(ErrorMessage = "Elige un método de pago.")]
    [RegularExpression("^(Tarjeta|Yape|Plin|PagoEfectivo|Efectivo)$", ErrorMessage = "El método de pago no es válido.")]
    public string Metodo { get; set; } = null!;

    public TarjetaDto? Tarjeta { get; set; }

    public BilleteraDto? Billetera { get; set; }

    [Required(ErrorMessage = "Elige el tipo de comprobante.")]
    [RegularExpression("^(Boleta|Factura)$", ErrorMessage = "El comprobante debe ser Boleta o Factura.")]
    public string TipoComprobante { get; set; } = "Boleta";

    [RegularExpression(@"^(10|20)\d{9}$", ErrorMessage = "El RUC debe tener 11 dígitos y empezar con 10 o 20.")]
    public string? Ruc { get; set; }

    [StringLength(150)]
    public string? RazonSocial { get; set; }
}

public class PagoDto
{
    public int Id { get; set; }
    public int OrdenId { get; set; }
    public string OrdenCodigo { get; set; } = null!;
    public string Ruta { get; set; } = null!;
    public DateTime FechaSalida { get; set; }
    public int CantidadBoletos { get; set; }
    public decimal Monto { get; set; }
    public string Metodo { get; set; } = null!;
    public string Estado { get; set; } = null!;
    public string? MotivoRechazo { get; set; }
    public string NumeroOperacion { get; set; } = null!;
    public string Detalle { get; set; } = null!;
    public string? TipoComprobante { get; set; }
    public string? NumeroComprobante { get; set; }
    public string? Ruc { get; set; }
    public string? RazonSocial { get; set; }
    public string Canal { get; set; } = null!;
    public DateTime Fecha { get; set; }
}

public class OrdenVentasDto
{
    public int Id { get; set; }
    public string Codigo { get; set; } = null!;
    public int UsuarioId { get; set; }
    public string Canal { get; set; } = null!;
    public string Origen { get; set; } = null!;
    public string Destino { get; set; } = null!;
    public DateTime FechaSalida { get; set; }
    public decimal Total { get; set; }
    public string Estado { get; set; } = null!;
    public int SegundosRestantes { get; set; }
    public bool PasajerosCompletos { get; set; }
    public List<object> Boletos { get; set; } = new();
}
