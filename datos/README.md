# Observatorio Colombiano de Innovación en MiPymes · Datos abiertos

Indicadores sobre cómo innovan las MiPymes colombianas (modos STI, DUI y Mixto), qué actividades de CTeI realizan y qué resultados obtienen, calculados con los microdatos de la EDIT X (manufactura 2019-2020) y la EDITS VIII (servicios y comercio 2020-2021) del DANE.

Universidad de la Costa · CREATIO · Versión 2026-12-22 · Licencia CC BY 4.0

## Archivos

| Archivo | Contenido |
| --- | --- |
| `indicadores_edit.csv` | Todos los indicadores del tablero, en formato largo (54.866 filas). No incluye alojamiento, aguas residuales ni residuos (ver `METODOLOGIA.md`, sección 7). |
| `sectores_mipyme.csv` | Modos y resultados por división CIIU, divisiones con 30 o más MiPymes. |
| `sectores_estadisticas.csv` | Estadísticas de 36 sectores con intervalo, comparación con el resto de la encuesta y prueba ajustada (76 indicadores por sector). |
| `sectores_fichas.json` | Los mismos datos, en el formato que usa la página `sectores/`. |
| `cruce_tamano.csv` | Empresas según tamaño por ingresos y por empleo. |
| `contexto_otras_fuentes.csv` | Cifras publicadas por otras fuentes (EMICRON, TIC, Enterprise Surveys, ANIF). |
| `diccionario_columnas.csv` | Qué significa cada columna de `indicadores_edit.csv`. |
| `diccionario_secciones.csv` | Qué contiene cada sección temática. |
| `calificacion_convocatorias.csv` | Calificación de 19 convocatorias e instrumentos de CTeI, con estado, monto y numerales de los términos (sección 6.1 de la metodología). |
| `calificacion_normas.csv` | Calificación de 16 leyes, decretos y documentos CONPES de CTeI, con artículos, evidencia y enlace al texto (sección 6.2 de la metodología). |
| `METODOLOGIA.md` | Nota técnica: cobertura, tamaño, modos, calidad y limitaciones. |
| `codigo/` | Scripts que reproducen los indicadores a partir de los microdatos del DANE. |
| `CITATION.cff`, `LICENSE.md` | Cita y licencia. |

## Antes de usar

- Son empresas encuestadas sin factores de expansión: no representan a todas las MiPymes del país ni a los micronegocios.
- Revise la columna `calidad`: los valores con menos de 30 empresas son poco confiables y los de menos de 5 se suprimieron.
- Los datos son de 2019-2021, años de pandemia.
