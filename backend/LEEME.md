# Conectar el registro y las observaciones con una hoja de Google

El sitio es estático (GitHub Pages), así que los registros, accesos y observaciones se envían a una
hoja de cálculo de Google mediante un pequeño script de Apps Script. Mientras no se configure,
los datos quedan en el navegador de cada visitante y se envían la próxima vez que entre.

## Pasos (10 minutos, con la cuenta institucional del observatorio)

1. Cree una hoja de cálculo nueva en Google Drive, por ejemplo «OCIM · Registros del sitio».
   Compártala solo con el equipo del observatorio.
2. En la hoja: **Extensiones > Apps Script**. Borre el contenido y pegue `Code.gs`. Guarde.
3. **Implementar > Nueva implementación**. Tipo: **Aplicación web**.
   - Ejecutar como: **Yo**.
   - Quién tiene acceso: **Cualquier persona** (necesario para que el sitio pueda escribir; nadie puede leer la hoja).
4. Autorice los permisos. Copie la URL que termina en `/exec`.
5. En el repositorio, edite `assets/js/config.js` y pegue la URL en `endpoint`. Complete también
   `correoDatos` (buzón institucional para consultas y reclamos de datos personales) y
   `politicaInstitucional` (enlace a la política de datos de la Universidad de la Costa).
6. Guarde el cambio en GitHub. En 1 o 2 minutos el sitio queda conectado.

## Qué crea en la hoja

| Pestaña | Contenido |
| --- | --- |
| Registros | Una fila por registro o actualización, con la prueba de la autorización (fecha y versión de la cláusula). |
| Accesos | Una fila por sesión de cada persona registrada. |
| Retroalimentacion | Valoraciones (Útil, Más o menos, Poco útil) y observaciones por sección, con columnas `estado` y `respuesta` para su gestión. |
| EncuestaDUI | Una fila por encuesta respondida: las respuestas A1 a G6 (60 preguntas más el porcentaje exportado; ver encuesta/ y `assets/js/encuesta-dui.js`), los índices DUI y SECI, las señales STI y el modo calculado. Tras cambiar Code.gs, publique una versión nueva en Implementar > Gestionar implementaciones; la URL no cambia. |
| Revocaciones | Solicitudes de revocatoria. Revísela cada semana: debe suprimir las filas del titular y responder en máximo 15 días hábiles. |

## Antes de publicar

- Confirme con la Secretaría General u oficina jurídica de la Universidad de la Costa el texto de la
  autorización (`assets/js/ocim.js`, función `clausulaHTML`) y de `privacidad.html`, la dirección y el
  buzón de datos personales. Si cambia el texto, suba `versionClausula` en `config.js`.
- Verifique si la base de datos debe inscribirse en el Registro Nacional de Bases de Datos (RNBD) de la SIC
  como parte de las bases de la universidad.

## Estadísticas de uso (desde 2026-12-16)

- **Visitas**: una fila por página vista, con un identificador aleatorio del navegador, el tipo de organización y la ciudad del registro. Sin nombre ni correo.
- **Lecturas**: una fila por sección leída (visible al menos 5 segundos y ocupando la mitad de la pantalla), con los segundos de lectura.
- **Resumen** (pestaña privada): se crea sola al abrir la hoja o con el menú *Observatorio > Actualizar resumen*. Los filtros de la columna B (agrupar por semana, mes o año; fechas; tipo de organización; ciudad; página) recalculan los indicadores, las tablas y los gráficos.
- **Consulta pública** (`?accion=resumen`): la usa la página `resumen/` del sitio. Devuelve solo cifras agregadas; los grupos de menos de 5 visitantes se suman en «Otros» o se ocultan. Se guarda en caché 10 minutos.
- **Contador** (`?accion=contador`): total de visitas que se muestra en el pie del sitio.
