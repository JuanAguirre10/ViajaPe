using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi;
using ViajaPe.Catalogo.Api;
using ViajaPe.Catalogo.Datos;
using ViajaPe.Catalogo.Datos.Repositorios;
using ViajaPe.Catalogo.Negocio;
using ViajaPe.Catalogo.Negocio.Servicios;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddProblemDetails();
builder.Services.AddExceptionHandler<ManejadorErrores>();
builder.Services.AddOpenApi(options =>
    options.AddDocumentTransformer((document, context, ct) =>
    {
        document.Info.Title = "ViajaPe Catálogo";
        document.Components ??= new OpenApiComponents();
        document.Components.SecuritySchemes = new Dictionary<string, IOpenApiSecurityScheme>
        {
            ["Bearer"] = new OpenApiSecurityScheme { Type = SecuritySchemeType.Http, Scheme = "bearer", BearerFormat = "JWT" }
        };
        document.Security = [new OpenApiSecurityRequirement { [new OpenApiSecuritySchemeReference("Bearer", document)] = [] }];
        return Task.CompletedTask;
    }));

builder.Services.AddDbContext<CatalogoContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("ViajaPe"),
        sql => sql.MigrationsHistoryTable("__EFMigrationsHistory", "catalogo")));

builder.Services.AddScoped<ITerminalRepositorio, TerminalRepositorio>();
builder.Services.AddScoped<IBusRepositorio, BusRepositorio>();
builder.Services.AddScoped<IRutaRepositorio, RutaRepositorio>();
builder.Services.AddScoped<IViajeRepositorio, ViajeRepositorio>();
builder.Services.AddScoped<ITerminalServicio, TerminalServicio>();
builder.Services.AddScoped<IBusServicio, BusServicio>();
builder.Services.AddScoped<IRutaServicio, RutaServicio>();
builder.Services.AddScoped<IViajeServicio, ViajeServicio>();
builder.Services.AddAutoMapper(cfg => cfg.AddProfile<MappingProfile>());

var jwt = builder.Configuration.GetSection("Jwt");
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options => options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidIssuer = jwt["Emisor"],
        ValidateAudience = true,
        ValidAudience = jwt["Audiencia"],
        ValidateLifetime = true,
        ValidateIssuerSigningKey = true,
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwt["Clave"]
            ?? throw new InvalidOperationException("Falta la clave Jwt.")))
    });
builder.Services.AddAuthorization();

var app = builder.Build();

using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<CatalogoContext>();
    await db.Database.MigrateAsync();
    await DatosIniciales.CargarAsync(db);
}

app.UseExceptionHandler();
app.MapOpenApi();
app.UseSwaggerUI(options => options.SwaggerEndpoint("/openapi/v1.json", "ViajaPe Catálogo"));

app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

app.Run();
