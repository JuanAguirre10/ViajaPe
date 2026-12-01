using AutoMapper;
using ViajaPe.Catalogo.Entidades;
using ViajaPe.Catalogo.Entidades.Dtos;

namespace ViajaPe.Catalogo.Negocio;

public class MappingProfile : Profile
{
    public MappingProfile()
    {
        CreateMap<Terminal, TerminalDto>();
        CreateMap<TerminalGuardarDto, Terminal>();

        CreateMap<Bus, BusDto>()
            .ForMember(d => d.TotalAsientos, o => o.MapFrom(s => s.AsientosPiso1 + s.AsientosPiso2));
        CreateMap<BusGuardarDto, Bus>()
            .ForMember(d => d.Placa, o => o.MapFrom(s => s.Placa.ToUpper()));

        CreateMap<Ruta, RutaDto>()
            .ForMember(d => d.DuracionTexto, o => o.MapFrom(s => Formato.Duracion(s.DuracionMinutos)))
            .ForMember(d => d.PrecioDesde, o => o.Ignore());
        CreateMap<RutaGuardarDto, Ruta>();

        CreateMap<Viaje, ViajeDto>()
            .ForMember(d => d.Origen, o => o.MapFrom(s => s.Ruta.Origen))
            .ForMember(d => d.Destino, o => o.MapFrom(s => s.Ruta.Destino))
            .ForMember(d => d.DistanciaKm, o => o.MapFrom(s => s.Ruta.DistanciaKm))
            .ForMember(d => d.DuracionMinutos, o => o.MapFrom(s => s.Ruta.DuracionMinutos))
            .ForMember(d => d.DuracionTexto, o => o.MapFrom(s => Formato.Duracion(s.Ruta.DuracionMinutos)))
            .ForMember(d => d.PrecioDesde, o => o.MapFrom(s =>
                s.Bus.Pisos == 2 && s.PrecioPiso2 > 0 && s.PrecioPiso2 < s.PrecioPiso1 ? s.PrecioPiso2 : s.PrecioPiso1));
        CreateMap<ViajeGuardarDto, Viaje>();
    }
}
