using AutoMapper;
using ViajaPe.Ventas.Datos.Repositorios;
using ViajaPe.Ventas.Entidades;
using ViajaPe.Ventas.Entidades.Dtos;

namespace ViajaPe.Ventas.Negocio.Servicios;

public interface IBoletoServicio
{
    Task<List<AsientoOcupadoDto>> AsientosOcupadosAsync(int viajeId);
    Task<List<OcupacionDto>> OcupacionAsync(List<int> viajeIds);
    Task<List<BoletoDto>> MisBoletosAsync(UsuarioActual usuario);
    Task<List<BoletoDto>> ManifiestoAsync(int viajeId);
    Task<BoletoDto> ObtenerPorCodigoAsync(string codigo, UsuarioActual usuario);
    Task<BoletoDto> AnularAsync(int id, AnulacionDto dto, UsuarioActual usuario);
    Task<BoletoDto> EmbarcarAsync(string codigo);
    Task<ResumenVentasDto> ResumenAsync();
}

public class BoletoServicio : IBoletoServicio
{
    private readonly IBoletoRepositorio _repo;
    private readonly IOrdenRepositorio _ordenes;
    private readonly IMapper _mapper;

    public BoletoServicio(IBoletoRepositorio repo, IOrdenRepositorio ordenes, IMapper mapper)
    {
        _repo = repo;
        _ordenes = ordenes;
        _mapper = mapper;
    }

    public async Task<List<AsientoOcupadoDto>> AsientosOcupadosAsync(int viajeId)
    {
        await _ordenes.LiberarVencidasAsync(viajeId);
        return _mapper.Map<List<AsientoOcupadoDto>>(await _repo.OcupadosAsync(viajeId));
    }

    public async Task<List<OcupacionDto>> OcupacionAsync(List<int> viajeIds)
    {
        var ocupacion = await _repo.OcupacionAsync(viajeIds);
        return viajeIds.Select(id => new OcupacionDto { ViajeId = id, Ocupados = ocupacion.GetValueOrDefault(id) }).ToList();
    }

    public async Task<List<BoletoDto>> MisBoletosAsync(UsuarioActual usuario) =>
        _mapper.Map<List<BoletoDto>>(await _repo.DelUsuarioAsync(usuario.Id));

    public async Task<List<BoletoDto>> ManifiestoAsync(int viajeId) =>
        _mapper.Map<List<BoletoDto>>(await _repo.DelViajeAsync(viajeId));

    public async Task<BoletoDto> ObtenerPorCodigoAsync(string codigo, UsuarioActual usuario)
    {
        var boleto = await _repo.ObtenerPorCodigoAsync(codigo.ToUpper())
            ?? throw new NoEncontradoException("No existe un boleto con ese código.");
        if (!usuario.EsPersonal && boleto.Orden.UsuarioId != usuario.Id)
            throw new AccesoDenegadoException("Este boleto pertenece a otra cuenta.");
        return _mapper.Map<BoletoDto>(boleto);
    }

    public async Task<BoletoDto> AnularAsync(int id, AnulacionDto dto, UsuarioActual usuario)
    {
        var boleto = await _repo.ObtenerAsync(id) ?? throw new NoEncontradoException("El boleto no existe.");

        if (!usuario.EsPersonal && boleto.Orden.UsuarioId != usuario.Id)
            throw new AccesoDenegadoException("Este boleto pertenece a otra cuenta.");
        if (boleto.Estado != EstadosBoleto.Pagado)
            throw new ReglaNegocioException("Solo se puede anular un boleto pagado.");
        if (boleto.Embarcado)
            throw new ReglaNegocioException("El pasajero ya embarcó.");

        var limite = usuario.EsPersonal ? boleto.Orden.FechaSalida : boleto.Orden.FechaSalida.AddHours(-6);
        if (HoraPeru.Ahora > limite)
            throw new ReglaNegocioException(usuario.EsPersonal
                ? "El viaje ya salió."
                : "Solo puedes anular hasta 6 horas antes de la salida. Acércate a un counter.");

        boleto.Estado = EstadosBoleto.Anulado;
        boleto.FechaAnulacion = HoraPeru.Ahora;
        boleto.MotivoAnulacion = dto.Motivo;
        await _repo.GuardarAsync();
        return _mapper.Map<BoletoDto>(boleto);
    }

    public async Task<BoletoDto> EmbarcarAsync(string codigo)
    {
        var boleto = await _repo.ObtenerPorCodigoAsync(codigo.ToUpper())
            ?? throw new NoEncontradoException("No existe un boleto con ese código.");
        if (boleto.Estado != EstadosBoleto.Pagado)
            throw new ReglaNegocioException($"El boleto está {boleto.Estado.ToLower()} y no permite embarcar.");
        if (boleto.Embarcado)
            throw new ReglaNegocioException("Este boleto ya fue usado para embarcar.");
        if (DateOnly.FromDateTime(boleto.Orden.FechaSalida) != HoraPeru.Hoy)
            throw new ReglaNegocioException($"Este boleto es para el {boleto.Orden.FechaSalida:dd/MM/yyyy HH:mm}.");

        boleto.Embarcado = true;
        await _repo.GuardarAsync();
        return _mapper.Map<BoletoDto>(boleto);
    }

    public async Task<ResumenVentasDto> ResumenAsync()
    {
        var hoy = HoraPeru.Hoy.ToDateTime(TimeOnly.MinValue);
        var inicioMes = new DateTime(hoy.Year, hoy.Month, 1);
        var vendidos = await _repo.VendidosEntreAsync(inicioMes.AddMonths(-1), hoy.AddDays(1));
        var delMes = vendidos.Where(b => b.Orden.FechaPago >= inicioMes).ToList();
        var pendientes = await _ordenes.ListarAsync(null, null, null, EstadosOrden.PendientePago);

        return new ResumenVentasDto
        {
            BoletosHoy = vendidos.Count(b => b.Orden.FechaPago >= hoy && b.Estado == EstadosBoleto.Pagado),
            BoletosMes = delMes.Count(b => b.Estado == EstadosBoleto.Pagado),
            AnuladosMes = delMes.Count(b => b.Estado == EstadosBoleto.Anulado),
            OrdenesPendientes = pendientes.Count(o => o.ExpiraEn > HoraPeru.Ahora),
            RutasTop = vendidos.Where(b => b.Estado == EstadosBoleto.Pagado)
                .GroupBy(b => b.Orden.Origen + " - " + b.Orden.Destino)
                .Select(g => new RutaVendidaDto { Ruta = g.Key, Boletos = g.Count(), Monto = g.Sum(b => b.Precio) })
                .OrderByDescending(r => r.Boletos).Take(6).ToList()
        };
    }
}
