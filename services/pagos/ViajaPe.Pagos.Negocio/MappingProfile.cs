using AutoMapper;
using ViajaPe.Pagos.Entidades;
using ViajaPe.Pagos.Entidades.Dtos;

namespace ViajaPe.Pagos.Negocio;

public class MappingProfile : Profile
{
    public MappingProfile()
    {
        CreateMap<Pago, PagoDto>();

        CreateMap<PagoCrearDto, Pago>()
            .ForMember(d => d.Ruc, o => o.MapFrom(s => s.TipoComprobante == "Factura" ? s.Ruc : null))
            .ForMember(d => d.RazonSocial, o => o.MapFrom(s => s.TipoComprobante == "Factura" ? s.RazonSocial!.Trim() : null));

        CreateMap<OrdenVentasDto, Pago>()
            .ForMember(d => d.Id, o => o.Ignore())
            .ForMember(d => d.OrdenId, o => o.MapFrom(s => s.Id))
            .ForMember(d => d.OrdenCodigo, o => o.MapFrom(s => s.Codigo))
            .ForMember(d => d.Ruta, o => o.MapFrom(s => s.Origen + " - " + s.Destino))
            .ForMember(d => d.CantidadBoletos, o => o.MapFrom(s => s.Boletos.Count))
            .ForMember(d => d.Monto, o => o.MapFrom(s => s.Total))
            .ForMember(d => d.Estado, o => o.Ignore());
    }
}
