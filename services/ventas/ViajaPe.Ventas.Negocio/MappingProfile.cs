using AutoMapper;
using ViajaPe.Ventas.Entidades;
using ViajaPe.Ventas.Entidades.Dtos;

namespace ViajaPe.Ventas.Negocio;

public class MappingProfile : Profile
{
    public MappingProfile()
    {
        CreateMap<Boleto, BoletoDto>()
            .ForMember(d => d.OrdenCodigo, o => o.MapFrom(s => s.Orden.Codigo))
            .ForMember(d => d.Pasajero, o => o.MapFrom(s => s.Nombres == null ? null : s.Nombres + " " + s.Apellidos))
            .ForMember(d => d.EsMenor, o => o.MapFrom(s => s.FechaNacimiento != null
                && s.FechaNacimiento.Value.AddYears(18) > DateOnly.FromDateTime(s.Orden.FechaSalida)))
            .ForMember(d => d.Origen, o => o.MapFrom(s => s.Orden.Origen))
            .ForMember(d => d.TerminalOrigen, o => o.MapFrom(s => s.Orden.TerminalOrigen))
            .ForMember(d => d.Destino, o => o.MapFrom(s => s.Orden.Destino))
            .ForMember(d => d.TerminalDestino, o => o.MapFrom(s => s.Orden.TerminalDestino))
            .ForMember(d => d.FechaSalida, o => o.MapFrom(s => s.Orden.FechaSalida))
            .ForMember(d => d.FechaLlegada, o => o.MapFrom(s => s.Orden.FechaLlegada))
            .ForMember(d => d.HoraEmbarque, o => o.MapFrom(s => s.Orden.FechaSalida.AddMinutes(-45)))
            .ForMember(d => d.BusPlaca, o => o.MapFrom(s => s.Orden.BusPlaca));

        CreateMap<Orden, OrdenDto>()
            .ForMember(d => d.SegundosRestantes, o => o.MapFrom(s => s.Estado == EstadosOrden.PendientePago
                ? Math.Max(0, (int)(s.ExpiraEn - HoraPeru.Ahora).TotalSeconds) : 0))
            .ForMember(d => d.PasajerosCompletos, o => o.MapFrom(s => s.Boletos.All(b => b.NumeroDocumento != null)))
            .ForMember(d => d.Boletos, o => o.MapFrom(s => s.Boletos.Where(b => b.Estado != EstadosBoleto.Liberado).OrderBy(b => b.Asiento)));

        CreateMap<Boleto, AsientoOcupadoDto>();

        CreateMap<PasajeroDto, Boleto>()
            .ForMember(d => d.Nombres, o => o.MapFrom(s => s.Nombres.Trim()))
            .ForMember(d => d.Apellidos, o => o.MapFrom(s => s.Apellidos.Trim()))
            .ForMember(d => d.NumeroDocumento, o => o.MapFrom(s => s.NumeroDocumento.ToUpper()));
    }
}
