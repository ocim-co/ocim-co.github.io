# Observatorio Colombiano de Innovación en MiPymes (OCIM)

Sitio web del observatorio: cómo innovan las MiPymes colombianas (modos STI, DUI y mixto), qué
actividades de ciencia, tecnología e innovación realizan y qué resultados obtienen.
Universidad de la Costa · CREATIO.

## Estructura

| Ruta | Qué es |
| --- | --- |
| `index.html` | Portada con hallazgos y gráficos. |
| `explorador/` | Explorador de datos por pregunta, con filtros, conclusiones automáticas y buscador. |
| `sectores/` | Comparación entre sectores y ficha de una página por sector (PDF en `sectores/pdf/`). |
| `privacidad.html` | Política de tratamiento de datos personales (Ley 1581 de 2012). |
| `datos/` | Datos abiertos (CSV, CC BY 4.0) y nota metodológica. `resumen.json` alimenta la portada. |
| `assets/` | Estilos, fuente Red Hat Display (OFL), d3 v7 y scripts del sitio. |
| `backend/` | Script de Google Apps Script que recibe registros y observaciones (ver `backend/LEEME.md`). |

## Publicación

GitHub Pages desde la rama `main`, carpeta raíz. No requiere compilación.

## Actualizar los datos

Reemplace los CSV de `datos/` por versiones con las mismas columnas. Si cambia
`indicadores_edit.csv` o `indice_imim.csv`, regenere `datos/resumen.json` con
`python3 datos/generar_resumen.py`.

## Licencias

Datos y textos: CC BY 4.0. Fuente Red Hat Display: SIL Open Font License. d3: ISC.
