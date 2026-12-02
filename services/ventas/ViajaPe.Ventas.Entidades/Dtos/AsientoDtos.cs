namespace ViajaPe.Ventas.Entidades.Dtos;

public class AsientoOcupadoDto
{
    public int Asiento { get; set; }
    public int Piso { get; set; }
    public string Estado { get; set; } = null!;
    public string? Sexo { get; set; }
}

public class OcupacionDto
{
    public int ViajeId { get; set; }
    public int Ocupados { get; set; }
}

public class ViajeCatalogoDto
{
    public int Id { get; set; }
    public TerminalCatalogoDto Origen { get; set; } = null!;
    public TerminalCatalogoDto Destino { get; set; } = null!;
    public BusCatalogoDto Bus { get; set; } = null!;
    public DateTime FechaSalida { get; set; }
    public DateTime FechaLlegada { get; set; }
    public decimal PrecioPiso1 { get; set; }
    public decimal PrecioPiso2 { get; set; }
    public string Estado { get; set; } = null!;
}

public class TerminalCatalogoDto
{
    public string Nombre { get; set; } = null!;
    public string Ciudad { get; set; } = null!;
}

public class BusCatalogoDto
{
    public string Placa { get; set; } = null!;
    public int Pisos { get; set; }
    public int AsientosPiso1 { get; set; }
    public int AsientosPiso2 { get; set; }
    public string ServicioPiso1 { get; set; } = null!;
    public string? ServicioPiso2 { get; set; }
}

public class ResumenVentasDto
{
    public int BoletosHoy { get; set; }
    public int BoletosMes { get; set; }
    public int OrdenesPendientes { get; set; }
    public int AnuladosMes { get; set; }
    public List<RutaVendidaDto> RutasTop { get; set; } = new();
}

public class RutaVendidaDto
{
    public string Ruta { get; set; } = null!;
    public int Boletos { get; set; }
    public decimal Monto { get; set; }
}
