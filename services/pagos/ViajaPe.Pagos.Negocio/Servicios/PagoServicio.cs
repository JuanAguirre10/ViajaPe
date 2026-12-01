using System.Security.Cryptography;
using AutoMapper;
using ViajaPe.Pagos.Datos.Repositorios;
using ViajaPe.Pagos.Entidades;
using ViajaPe.Pagos.Entidades.Dtos;

namespace ViajaPe.Pagos.Negocio.Servicios;

public interface IPagoServicio
{
    Task<PagoDto> PagarAsync(PagoCrearDto dto, UsuarioActual usuario);
    Task<List<PagoDto>> DeLaOrdenAsync(int ordenId, UsuarioActual usuario);
    Task<PaginaPagosDto> ListarAsync(UsuarioActual usuario, FiltroPagosDto filtro);
}

public class PagoServicio : IPagoServicio
{
    public const string TarjetaRechazada = "4000000000000002";
    public const string CodigoRechazado = "000000";

    private readonly IPagoRepositorio _repo;
    private readonly IVentasCliente _ventas;
    private readonly IMapper _mapper;

    public PagoServicio(IPagoRepositorio repo, IVentasCliente ventas, IMapper mapper)
    {
        _repo = repo;
        _ventas = ventas;
        _mapper = mapper;
    }

    public async Task<PagoDto> PagarAsync(PagoCrearDto dto, UsuarioActual usuario)
    {
        var orden = await _ventas.ObtenerOrdenAsync(dto.OrdenId)
            ?? throw new NoEncontradoException("La orden no existe.");

        if (!usuario.EsPersonal && orden.UsuarioId != usuario.Id)
            throw new AccesoDenegadoException("Esta orden pertenece a otra cuenta.");
        if (orden.Estado == "Pagada" || await _repo.OrdenPagadaAsync(orden.Id))
            throw new ReglaNegocioException("Esta orden ya fue pagada.");
        if (orden.Estado != "PendientePago" || orden.SegundosRestantes <= 0)
            throw new ReglaNegocioException("La reserva venció. Vuelve a elegir tus asientos.");
        if (!orden.PasajerosCompletos)
            throw new ReglaNegocioException("Completa los datos de todos los pasajeros antes de pagar.");
        if (dto.TipoComprobante == "Factura" && (string.IsNullOrWhiteSpace(dto.Ruc) || string.IsNullOrWhiteSpace(dto.RazonSocial)))
            throw new ReglaNegocioException("Para emitir factura indica el RUC y la razón social.");

        var pago = _mapper.Map<Pago>(orden);
        _mapper.Map(dto, pago);
        pago.UsuarioId = orden.UsuarioId;
        pago.Canal = usuario.EsPersonal ? "Counter" : "Web";
        pago.Fecha = HoraPeru.Ahora;
        pago.NumeroOperacion = NumeroOperacion();

        var (aprobado, detalle, motivo) = Procesar(dto, usuario);
        pago.Detalle = detalle;
        pago.Estado = aprobado ? EstadosPago.Aprobado : EstadosPago.Rechazado;
        pago.MotivoRechazo = motivo;

        if (aprobado)
        {
            await _ventas.ConfirmarPagoAsync(orden.Id);
            var serie = dto.TipoComprobante == "Factura" ? "F001" : "B001";
            pago.NumeroComprobante = $"{serie}-{await _repo.ContarComprobantesAsync(dto.TipoComprobante) + 1:D8}";
        }
        else
        {
            pago.TipoComprobante = null;
        }

        await _repo.AgregarAsync(pago);
        await _repo.GuardarAsync();
        return _mapper.Map<PagoDto>(pago);
    }

    public async Task<List<PagoDto>> DeLaOrdenAsync(int ordenId, UsuarioActual usuario)
    {
        var pagos = await _repo.DeLaOrdenAsync(ordenId);
        if (!usuario.EsPersonal && pagos.Any(p => p.UsuarioId != usuario.Id))
            throw new AccesoDenegadoException("Esta orden pertenece a otra cuenta.");
        return _mapper.Map<List<PagoDto>>(pagos);
    }

    public async Task<PaginaPagosDto> ListarAsync(UsuarioActual usuario, FiltroPagosDto filtro)
    {
        if (filtro.Desde.HasValue && filtro.Hasta.HasValue && filtro.Desde > filtro.Hasta)
            throw new ReglaNegocioException("La fecha inicial no puede ser mayor que la final.");

        var (items, total, aprobados, rechazados, monto) = await _repo.PaginarAsync(usuario.EsPersonal ? null : usuario.Id,
            filtro.Desde, filtro.Hasta, filtro.Metodo, filtro.Estado, filtro.Buscar, filtro.Pagina, filtro.Tamano);

        return new PaginaPagosDto
        {
            Items = _mapper.Map<List<PagoDto>>(items),
            Total = total,
            Pagina = filtro.Pagina,
            Tamano = filtro.Tamano,
            TotalPaginas = (int)Math.Ceiling(total / (double)filtro.Tamano),
            Aprobados = aprobados,
            Rechazados = rechazados,
            MontoAprobado = monto
        };
    }

    private static (bool Aprobado, string Detalle, string? Motivo) Procesar(PagoCrearDto dto, UsuarioActual usuario)
    {
        switch (dto.Metodo)
        {
            case MetodosPago.Tarjeta:
                var tarjeta = dto.Tarjeta ?? throw new ReglaNegocioException("Ingresa los datos de la tarjeta.");
                var numero = tarjeta.Numero.Replace(" ", "");
                if (!Luhn(numero))
                    throw new ReglaNegocioException("El número de tarjeta no es válido.");
                var partes = tarjeta.Vencimiento.Split('/');
                var vence = new DateOnly(2000 + int.Parse(partes[1]), int.Parse(partes[0]), 1).AddMonths(1);
                if (vence <= HoraPeru.Hoy)
                    throw new ReglaNegocioException("La tarjeta está vencida.");
                var detalle = $"{Marca(numero)} •••• {numero[^4..]}";
                return numero == TarjetaRechazada
                    ? (false, detalle, "Fondos insuficientes. Prueba con otra tarjeta.")
                    : (true, detalle, null);

            case MetodosPago.Yape:
            case MetodosPago.Plin:
                var billetera = dto.Billetera ?? throw new ReglaNegocioException("Ingresa tu celular y el código de aprobación.");
                var celular = $"{dto.Metodo} {billetera.Celular[..3]} *** {billetera.Celular[^3..]}";
                return billetera.CodigoAprobacion == CodigoRechazado
                    ? (false, celular, "El código de aprobación venció. Genera uno nuevo en tu app.")
                    : (true, celular, null);

            case MetodosPago.PagoEfectivo:
                return (true, $"CIP {RandomNumberGenerator.GetInt32(10000000, 99999999)}", null);

            case MetodosPago.Efectivo:
                if (!usuario.EsPersonal)
                    throw new ReglaNegocioException("El pago en efectivo solo está disponible en counter.");
                return (true, "Efectivo en counter", null);

            default:
                throw new ReglaNegocioException("El método de pago no es válido.");
        }
    }

    private static bool Luhn(string numero)
    {
        if (numero.Length is < 15 or > 19 || !numero.All(char.IsDigit)) return false;
        var suma = 0;
        var doble = false;
        for (var i = numero.Length - 1; i >= 0; i--)
        {
            var digito = numero[i] - '0';
            if (doble)
            {
                digito *= 2;
                if (digito > 9) digito -= 9;
            }
            suma += digito;
            doble = !doble;
        }
        return suma % 10 == 0;
    }

    private static string Marca(string numero) => numero[0] switch
    {
        '4' => "Visa",
        '5' or '2' => "Mastercard",
        '3' => "American Express",
        _ => "Tarjeta"
    };

    private static string NumeroOperacion() =>
        $"OP{HoraPeru.Ahora:yyMMddHHmmss}{RandomNumberGenerator.GetInt32(1000, 9999)}";
}
