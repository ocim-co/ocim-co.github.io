# Metodología del Observatorio Colombiano de Innovación en MiPymes

Versión 1.1 · 22 de diciembre de 2026 · Universidad de la Costa, CREATIO

Este documento explica cómo se calculan los indicadores del tablero y del paquete de datos abiertos. Es la nota técnica que acompaña el depósito con DOI.

## 1. Objeto

El observatorio mide cómo innovan las micro, pequeñas y medianas empresas (MiPymes) colombianas, qué actividades de ciencia, tecnología e innovación (ACTI) realizan y qué resultados obtienen. Su marco es el Manual de Oslo (OCDE y Eurostat, 2018) y la distinción entre dos modos de innovación: STI (ciencia, tecnología e innovación, basado en conocimiento codificado) y DUI (hacer, usar e interactuar, basado en aprendizaje práctico). El fin es orientar la normativa y los instrumentos públicos hacia la forma en que realmente innovan las MiPymes.

## 2. Fuentes

| Encuesta | Sector | Periodo | Empresas | Catálogo DANE |
| --- | --- | --- | --- | --- |
| EDIT X | Industria manufacturera | 2019-2020 | 6.798 | [868](https://microdatos.dane.gov.co/index.php/catalog/868) |
| EDITS VIII | Servicios y comercio | 2020-2021 | 8.812 | [867](https://microdatos.dane.gov.co/index.php/catalog/867) |

Se usan los microdatos anonimizados que publica el DANE. A diciembre de 2026 son las ediciones más recientes publicadas.

## 3. Cobertura y representatividad

La EDIT es una operación censal sobre las empresas del directorio de la Encuesta Anual Manufacturera: empresas con 10 o más personas ocupadas o con producción por encima del umbral que fija esa encuesta ([metodología EDIT, DANE, abril de 2025](https://www.dane.gov.co/files/operaciones/EDIT/met-EDIT-abr2025.pdf)). La EDITS cubre los directorios de las encuestas anuales de servicios y de comercio. Ninguna de las dos tiene factores de expansión.

Consecuencias:

- Cada porcentaje es de empresas encuestadas, no una estimación para todas las empresas del país.
- Las microempresas por ingresos de este observatorio son formales, registradas y relativamente grandes en ventas. No representan a los 5,3 millones de micronegocios que mide la EMICRON 2024.
- Manufactura y servicios no cubren los mismos años, y 2020-2021 son años de pandemia.

## 4. Tamaño de empresa

El tamaño se define por ingresos, como manda el Decreto 957 de 2019. Se usan las ventas nacionales más las exportaciones del último año de cada encuesta (2020 en manufactura, 2021 en servicios y comercio; si falta, el año anterior), convertidas a UVT (35.607 pesos en 2020 y 36.308 en 2021).

| Sector | Micro hasta (UVT) | Pequeña hasta (UVT) | Mediana hasta (UVT) |
| --- | --- | --- | --- |
| Manufactura | 23.563 | 204.995 | 1.736.565 |
| Servicios | 32.988 | 131.951 | 483.034 |
| Comercio (CIIU 45-47) | 44.769 | 431.196 | 2.160.692 |

A electricidad, agua y residuos (CIIU 35-38) se aplican los rangos de manufactura, según el parágrafo 2 del decreto. Las ventas de la encuesta se usan como aproximación a los ingresos por actividades ordinarias. Como comparación, el paquete incluye el cruce con el tamaño por personal ocupado (`cruce_tamano.csv`): cerca del 65 % de las empresas queda en el mismo tamaño con los dos criterios.

## 5. Modos de innovación (versión 2)

### 5.1 Reglas

- **STI:** cumple al menos uno de cuatro indicadores: I+D interna o externa (II1R1, II1R2), personal dedicado a I+D (IV4R6C3), cooperación con universidades, centros de desarrollo tecnológico o centros de investigación (V3R6C1, V3R7C1, V3R8C1), o patentes y modelos de utilidad (VI1R1, VI1R2, VI2R1, VI2R2). Sigue a Jensen, Johnson, Lorenz y Lundvall (2007).
- **DUI:** tiene al menos una práctica en dos o más de tres dimensiones de aprendizaje: interno, con usuarios y externo (Alhusen et al., 2021; Reher, Thomä y Bizer, 2026). Usa 14 indicadores, detallados en el tablero.
- **Mixto STI+DUI:** cumple las dos condiciones.
- **Solo adquisición de tecnología:** no cumple ninguna, pero invirtió en maquinaria y equipo, TIC o edificaciones para innovar.
- **Sin ACTI identificable:** no cumple ninguna de las anteriores.

Exigir dos dimensiones evita contar como DUI a una empresa con dos prácticas de la misma fuente. La versión 2 reemplaza la regla anterior (dos de ocho prácticas DUI) y cambia de modo a cerca del 3 % de las MiPymes. Los umbrales son una decisión del observatorio y pueden ajustarse.

### 5.2 Intensidad

Además de la clasificación, cada empresa tiene un índice de intensidad de 0 a 100. El DUI es el promedio, entre las tres dimensiones, de la proporción de prácticas cumplidas. El STI es la proporción de siete señales STI, que suman a las cuatro principales las ideas de fuentes científicas, el personal con posgrado y el apoyo de MinCiencias (Alhusen y Bennat, 2020).

### 5.3 Límite principal

El capítulo V de la encuesta (fuentes de ideas y cooperación) solo lo responden las empresas que innovaron o hicieron ACTI, cerca del 27 % de las MiPymes (32 % si se cuentan también las grandes). Para las demás, las dimensiones DUI con usuarios y externa no se observan, así que el DUI está subestimado.

## 6. Otras clasificaciones

- **Nivel tecnológico:** taxonomía de intensidad de I+D de la OCDE (Galindo-Rueda y Verger, 2016), con la CIIU Rev. 4. Cuando solo hay división se usa la clasificación a dos dígitos de la misma fuente. Salud y educación quedan sin clasificar.
- **Madurez:** escalera tipo TRL construida con evidencia de la encuesta (no es una medición de TRL) y perfil del marco KTH Innovation Readiness Level (TRL, CRL, BRL, IPRL, TMRL, FRL) más manufactura (MRL) y preparación regulatoria (RRL). Cada dimensión es el promedio de indicadores binarios, de 0 a 100.
- **Diseño y prototipado:** inversión en ingeniería, diseño y otro trabajo creativo (II1R8), cruzada con la I+D.

### 6.1 Calificación de convocatorias e instrumentos de CTeI

Archivo `calificacion_convocatorias.csv`, revisado al 21 de diciembre de 2026. Cada instrumento se califica de 0 a 3 en los tres objetivos de política para el modo DUI de Thomä y Bizer (2026). Los niveles son una operacionalización del observatorio:

| Puntaje | Aprendizaje en la empresa | Conocimiento interactivo | Puentes DUI-STI |
| --- | --- | --- | --- |
| 0 | No financia ni puntúa el aprendizaje del personal de organizaciones productivas | No considera usuarios ni mercado | Sin vínculo previsto entre empresas y actores de ciencia |
| 1 | Lo admite como actividad o producto secundario | Reconoce usuarios o mercado como destino de los resultados | La empresa o la organización productiva puede participar, sin ser obligatoria |
| 2 | Es un componente financiable para la organización beneficiaria | Financia, exige o puntúa la interacción con usuarios, clientes o proveedores | Exige que una empresa o un usuario participe con actores de ciencia, o que la empresa cuente con su aval |
| 3 | Es el propósito central | Es el propósito central | Es el propósito central y se dirige a empresas sin I+D |

- **Alineación DUI** = suma de los tres objetivos / 9 × 100.
- **Requisitos STI:** 0, ninguno; 1, madurez tecnológica o vínculo opcional; 2, aval, grupo o madurez tecnológica obligatorios; 3, además trayectoria en CTeI, reconocimiento o grupo clasificado.
- **Accesibilidad MiPyme:** 0, escala no prevista para una MiPyme; 1, participa sobre todo como aliada o proveedora; 2, postula directamente con condiciones; 3, postula directamente con requisitos básicos.
- **Lectura de los términos:** «completa» indica que se revisaron participación, financiación y criterios de evaluación; «parcial» indica qué falta. Los puntajes con lectura parcial son provisionales.
- **Limitaciones:** hay un solo evaluador, con apoyo de inteligencia artificial, y falta medir el acuerdo entre evaluadores. Varios instrumentos difieren en un solo nivel, equivalente a 11 puntos, por lo que las diferencias de ese tamaño no deben interpretarse. La selección no es exhaustiva y los puntajes no miden resultados de las convocatorias. Los 109.000 millones de las convocatorias 978 y 001 podrían corresponder a la misma fuente.
- **Declaración de interés:** el observatorio pertenece a la Universidad de la Costa, institución de educación superior, tipo de entidad que puede participar en varias de las convocatorias calificadas.

### 6.2 Calificación de la normatividad de CTeI

Archivo `calificacion_normas.csv`, con textos consultados entre el 22 y el 24 de diciembre de 2026. Se califican 16 normas y documentos de política con los mismos tres objetivos de la sección 6.1. Como una norma no financia ni puntúa proyectos, los niveles se adaptaron a lo que el texto prevé. Esta adaptación es una operacionalización del observatorio, no de Thomä y Bizer (2026):

| Puntaje | Aprendizaje en la empresa | Conocimiento interactivo | Puentes DUI-STI |
| --- | --- | --- | --- |
| 0 | No trata el aprendizaje ni la adaptación de tecnología en la empresa | No menciona usuarios, clientes, proveedores ni demanda | Sin vínculo previsto entre empresas y actores de ciencia |
| 1 | Lo enuncia como objetivo o principio general | Los reconoce como destino o principio | Lo enuncia como objetivo, o permite que participe la empresa |
| 2 | Crea o habilita un instrumento, recurso o servicio que lo incluye | Crea o habilita un instrumento de interacción con ellos | Crea un instrumento, instancia u obligación específica en la que participan ambos |
| 3 | Es un propósito central | Es un propósito central | Es un propósito central y se dirige a unidades productivas sin I+D |

- **Alineación DUI** = suma de los tres objetivos / 9 × 100.
- **Orientación STI:** 0, no trata la investigación; 1, la incluye junto con otras actividades; 2, es su objeto principal, o el acceso corresponde a actores del sistema de CTeI; 3, además exige proyectos calificados, resultados de investigación o calificación previa.
- **Reconocimiento de la MiPyme:** 0, no trata empresas existentes; 1, menciona empresas o sector productivo sin una medida para las de menor tamaño; 2, prevé al menos una medida para MiPymes o pequeños productores; 3, son su población principal.
- **Grupos:** «Sistema y fomento de la CTeI» (11) y «Desarrollo productivo y extensión» (5), asignados por el observatorio según el objeto principal. Parte de la diferencia entre grupos se explica por ese objeto: las normas de desarrollo productivo se dirigen a empresas y las del sistema organizan entidades, recursos y actores.
- **Sensibilidad:** si cada norma del primer grupo sumara un nivel en un objetivo y cada una del segundo lo perdiera, los promedios serían 40 y 56 (hoy, 29 y 67). El orden entre grupos se mantiene; las diferencias de un nivel entre dos normas no deben interpretarse.
- **Alcance:** se califica el texto, no su reglamentación completa, ejecución ni efectos. En las leyes extensas solo se califican los artículos señalados. La selección no es exhaustiva y no constituye un concepto jurídico.
- **Lectura:** la columna `lectura_texto` indica si fue completa. Las Leyes 1876 de 2017 y 2162 de 2021 se consultaron con lectura asistida y falta cotejar su texto literal; sus puntajes son provisionales.
- **Limitaciones:** hay un solo evaluador, con apoyo de inteligencia artificial, y falta medir el acuerdo entre evaluadores. Aplica la declaración de interés de la sección 6.1.

## 7. Calidad y confidencialidad

- Cada valor trae su base (`base_n`), el número de empresas sobre el que se calcula.
- Con menos de 30 empresas el valor se marca como de baja confiabilidad, y el tablero lo oculta o lo marca con asterisco.
- Con menos de 5 empresas el valor se suprime en el paquete abierto, para que no se pueda deducir la respuesta de una empresa.
- El 1,9 % de las MiPymes incluidas en los indicadores (230 de 12.180) comparten el mismo vector de inversión con otras empresas, por datos de grupo o por la anonimización del DANE. Se señalan en la tabla por actividad.
- **Actividades excluidas de los indicadores nacionales (22 de diciembre de 2026):** `indicadores_edit.csv` e `indice_imim.csv` no incluyen alojamiento (CIIU 55), aguas residuales (37) ni residuos (38): 478 MiPymes y 7 grandes. En alojamiento y aguas residuales casi todas las empresas comparten su cifra de ingresos con otras, y en residuos 28 de las 29 que invierten en ACTI tienen la misma inversión que otras, un patrón compatible con la anonimización por grupos, así que no se puede determinar su tamaño por ingresos ni su modo. Los demás archivos (`sectores_mipyme.csv`, `cruce_tamano.csv`) conservan todas las empresas.
- **Cautela con las grandes empresas:** 535 de las 2.945 grandes (18 %) tienen una inversión idéntica a la de otras, y entre ellas están 475 de las 844 clasificadas como mixtas. Al quitarlas, el IMIM de las grandes baja de 36,3 a 25,9, aunque ese cálculo lo subestima porque solo retira empresas que invierten. La distancia con las MiPymes se debe leer como orden de magnitud.
- Los resultados son asociaciones, no efectos causales.

### 7.0 Efecto de la exclusión en las cifras de MiPymes

| Indicador | Con las tres actividades | Sin ellas (vigente) |
| --- | --- | --- |
| MiPymes analizadas | 12.658 | 12.180 |
| Sin ACTI identificable | 77,5 % | 77,7 % |
| DUI, entre las que hacen ACTI | 47,3 % | 49,4 % |
| Mixto, entre las que hacen ACTI | 26,1 % | 22,7 % |
| DUI o mixto, entre las que hacen ACTI | 73,4 % | 72,1 % |
| Mixto en medianas, entre las que hacen ACTI | 34,1 % | 28,6 % |
| IMIM de las MiPymes | 14,9 | 13,9 |
| IMIM de servicios y comercio | 13,4 | 11,1 |

El modo DUI sigue siendo el más frecuente y el IMIM sigue aumentando con el tamaño. Desde esta versión el IMIM se calcula con los conteos de empresas y no con porcentajes redondeados, lo que cambia el puntaje en 0,2 puntos como máximo.

### 7.1 Estadísticas por sector (`sectores_estadisticas.csv`)

- **Universo:** 36 divisiones CIIU con 30 o más MiPymes. No se publican valores con bases menores de 30.
- **Comparación:** cada sector frente al resto de las MiPymes de su misma encuesta, con intervalos de Wilson al 95 % y prueba exacta de Fisher ajustada por comparaciones múltiples (Benjamini-Hochberg). Como la encuesta es un censo de su directorio, son una guía de estabilidad y no una inferencia sobre todo el país.
- **Valor esperado por tamaño:** estandarización indirecta con las tasas de innovación por tamaño del resto de la encuesta.
- **Cifras compartidas:** en algunos sectores muchas empresas tienen exactamente los mismos ingresos o la misma inversión, un patrón compatible con la anonimización por grupos. En alojamiento (55), aguas residuales (37) y residuos (38) no se publican modos ni actividades; en esos tres, en restaurantes (56) y en madera (16) no se publica el tamaño. En los demás sectores, las empresas afectadas figuran con modo «No determinable» y los porcentajes de modos y actividades son mínimos. Por eso pueden diferir de `sectores_mipyme.csv`.

## 8. Reproducibilidad

El script `codigo/edit_indicadores.py` toma los archivos de microdatos del DANE y produce todos los indicadores:

```
python -I edit_indicadores.py <archivo_edit_x.csv> <archivo_edits_viii.sav> indicadores_edit.json
```

`codigo/generar_nacional.py` aplica la exclusión de la sección 7 y escribe `indicadores_edit.csv` e `indice_imim.csv`. `codigo/modos_v2.py` documenta la regla de modos de la versión 2. Los microdatos no se redistribuyen: se descargan del catálogo del DANE.

## 9. Cómo citar

Universidad de la Costa, CREATIO (2026). *Observatorio Colombiano de Innovación en MiPymes: indicadores de actividades y resultados de CTeI (EDIT X y EDITS VIII)* [conjunto de datos], versión del 22 de diciembre de 2026. Licencia CC BY 4.0.

## 10. Referencias

- Alhusen, H. y Bennat, T. (2020). Combinatorial innovation modes in SMEs: mechanisms integrating STI processes into DUI mode learning and the role of regional innovation policy. *European Planning Studies*.
- Alhusen, H. et al. (2021). A new measurement conception for the 'Doing-Using-Interacting' mode of innovation. *Research Policy*, 50(4).
- DANE (2025). Metodología general de la Encuesta de Desarrollo e Innovación Tecnológica (EDIT).
- Galindo-Rueda, F. y Verger, F. (2016). OECD Taxonomy of Economic Activities Based on R&D Intensity. OECD Science, Technology and Industry Working Papers 2016/04.
- Jensen, M. B., Johnson, B., Lorenz, E. y Lundvall, B.-Å. (2007). Forms of knowledge and modes of innovation. *Research Policy*, 36(5), 680-693.
- OCDE y Eurostat (2018). *Manual de Oslo 2018*. 4.ª edición.
- Antes del depósito, verificar con Scopus los datos completos de Alhusen y Bennat (2020) y de Reher, Thomä y Bizer (2026) y completar Thomä y Bizer (2026), https://doi.org/10.1080/09654313.2026.2749583.
