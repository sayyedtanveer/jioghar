FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY global.json Directory.Build.props Directory.Packages.props ./
COPY src/ ./src/
RUN dotnet publish src/JioGhar.Api/JioGhar.Api.csproj --configuration Release --output /publish /p:UseAppHost=false

FROM mcr.microsoft.com/dotnet/aspnet:10.0 AS runtime
WORKDIR /app
ENV ASPNETCORE_ENVIRONMENT=Production \
    ASPNETCORE_URLS=http://0.0.0.0:10000
COPY --from=build /publish/ ./
EXPOSE 10000
USER $APP_UID
ENTRYPOINT ["dotnet", "JioGhar.Api.dll"]
