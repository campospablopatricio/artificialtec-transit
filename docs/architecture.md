# Arquitectura — Artificialtec Transit

## Principios

1. Separar proveedor de datos, backend y clientes.
2. No acoplar la aplicación a una fuente GPS específica.
3. Marcar siempre la procedencia y antigüedad de cada posición.
4. No confundir recorridos estáticos con posiciones en tiempo real.
5. Mantener el simulador aislado para pruebas y demostraciones.

## Flujo previsto

```text
Proveedor GPS / GTFS-RT
        |
        v
Adaptador de fuente (backend)
        |
        v
Normalización de vehículos y timestamps
        |
        v
API REST / WebSocket
        |
        +------ Web (Leaflet)
        |
        +------ Android (Flutter)
```

## Contrato inicial de vehículo

```json
{
  "id": "identificador-de-unidad",
  "line": "1",
  "branch": "ramal",
  "latitude": -26.82,
  "longitude": -65.22,
  "updated_at": "2026-12-10T12:00:00Z",
  "source": "simulated",
  "is_simulated": true
}
```

Cuando se incorporen datos reales, `source` identificará al proveedor autorizado y `is_simulated` será `false`.

## Decisiones pendientes

- Proveedor GPS y condiciones de acceso.
- Frecuencia y latencia de actualización.
- Identificadores estables de vehículos.
- Formato de recorridos y paradas.
- Política de retención de posiciones históricas.
- Geocodificador y motor de rutas.
