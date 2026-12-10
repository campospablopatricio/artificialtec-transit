# Investigación de fuentes de datos

## Necesidades de información

| Dato | Formato deseable | Para qué |
|---|---|---|
| Líneas y ramales | GTFS | Catálogo de servicios |
| Paradas | GTFS stops.txt | Ubicar ascenso y descenso |
| Recorridos | GTFS shapes.txt | Dibujar trazas oficiales |
| Horarios | GTFS stop_times.txt / trips.txt | Planificar viajes |
| Posición de unidades | GTFS-Realtime VehiclePositions o API equivalente | Mapa en vivo |
| Alertas | GTFS-Realtime Alerts | Interrupciones y desvíos |

## Fuentes a investigar

- Dirección de Transporte de Tucumán: consultar disponibilidad y condiciones de acceso a datos GPS y datos estáticos.
- Nación Servicios / sistema SUBE o proveedor tecnológico que corresponda: consultar documentación de integración y permisos.
- Municipalidad de San Miguel de Tucumán: revisar portal de datos abiertos para recorridos, ramales y frecuencias.
- OpenStreetMap: cartografía base; respetar atribución y política de uso de sus servidores de teselas.

## Reglas

- No asumir que una app pública implica que existe una API pública.
- No automatizar extracción de datos de aplicaciones de terceros sin autorización.
- No publicar claves, tokens ni datos personales.
- Registrar timestamp, fuente y calidad de cada posición.
- Mostrar claramente cuando una ubicación está desactualizada.

## Plantilla de consulta institucional

Solicitar:
1. Existencia de API o feed GTFS / GTFS-Realtime.
2. Documentación técnica y proceso de alta.
3. Permiso de uso en un proyecto educativo/de portfolio.
4. Límites de frecuencia, caché y redistribución.
5. Cobertura de líneas y disponibilidad histórica.
