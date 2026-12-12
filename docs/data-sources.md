# Fuentes de datos y estado de integración

## Línea 8

Colectucus declara que la línea 8 tiene GPS en vivo en los ramales El Bosque y San Cayetano (Sáenz Peña). También declara que las posiciones de colectivos y datos de líneas provienen del sistema Red Bus de la Dirección de Transporte de Tucumán.

Referencias públicas:
- https://colectucus.com.ar/lineas/linea-8/
- https://colectucus.com.ar/acerca/
- https://tucuman.miredbus.com.ar/

Estas declaraciones no revelan la URL de la API, el esquema de respuesta ni las condiciones de redistribución. No se ha verificado un endpoint técnico público para consumir posiciones de la línea 8.

## Integración implementada

`backend/providers/redbus.py` es un adaptador configurable. No contiene URL inventada ni consume Colectucus. Solo consulta cuando `REDBUS_LINE8_URL` está configurada por el operador del proyecto con una fuente autorizada.

Contrato de entrada esperado por el adaptador:
`{ "data": [{ "id": "...", "branch": "el_bosque", "latitude": -26.8, "longitude": -65.2, "heading": 90, "updated_at": "ISO-8601" }] }`

Este es el contrato interno de nuestro adaptador, no el formato confirmado de Red Bus.

## Calidad y seguridad

- No confundir GPS del pasajero con GPS instalado en el colectivo.
- No etiquetar posiciones simuladas como reales.
- No copiar ni redistribuir datos de terceros sin revisar condiciones.
- No compartir tokens, cookies ni credenciales.
- Mostrar la fuente y la hora de actualización.
- Investigar formalmente frecuencia, caché, límites y permiso de uso antes de producción.

## Otras fuentes

- Recorridos y paradas: Cuándo SUBO / Nación Servicios, sujeto a disponibilidad y condiciones.
- Cartografía: OpenStreetMap, con atribución y respeto de la política de teselas.
