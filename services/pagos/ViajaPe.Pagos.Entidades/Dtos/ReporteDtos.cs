namespace ViajaPe.Pagos.Entidades.Dtos;

public class VentaDiaDto
{
    public DateTime Fecha { get; set; }
    public int Operaciones { get; set; }
    public int Boletos { get; set; }
    public decimal Monto { get; set; }
}

public class VentaRutaDto
{
    public string Ruta { get; set; } = null!;
    public int Operaciones { get; set; }
    public int Boletos { get; set; }
    public decimal Monto { get; set; }
}

public class VentaMetodoDto
{
    public string Metodo { get; set; } = null!;
    public int Operaciones { get; set; }
    public decimal Monto { get; set; }
}

public class ResumenPagosDto
{
    public decimal MontoHoy { get; set; }
    public decimal MontoMes { get; set; }
    public decimal MontoMesAnterior { get; set; }
    public int OperacionesMes { get; set; }
    public decimal TicketPromedio { get; set; }
    public int RechazadosMes { get; set; }
}
