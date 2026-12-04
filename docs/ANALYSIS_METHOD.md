# Análisis de cambios de derechos

La [metodología pública](../src/pages/MethodologyPage.tsx) y las fichas muestran el resultado por colectivo, las observaciones anterior y posterior, la justificación y las referencias oficiales. El [corte vigente](../public/data/manifest.json) se puede consultar desde la aplicación estática o desde la terminal.

## Comparar una modificación

1. Identifica el artículo, su redacción anterior y posterior, el ámbito territorial, las fechas aplicables y el colectivo. Incluye las condiciones concurrentes, las excepciones y el régimen transitorio cuando alteren la comparación. Contrasta cada lado con sus textos oficiales mediante [Legal Data Validator](../.agents/skills/legal-data-validator/SKILL.md).
2. Registra una comparación por dimensión y ámbito. Las dimensiones son duración de permisos, requisitos de acceso, cuantías, plazos, cobertura, beneficiarios, obligaciones, restricciones, excepciones, garantías y protección jurídica. La ficha muestra las pertinentes al cambio revisado.
3. Usa una regla reproducible cuando la observación sea cuantitativa o refleje la presencia de una condición. Cuando se requiera interpretación, registra el efecto editorial, las dos descripciones jurídicas y la justificación. Marca como pendiente cualquier incertidumbre material.

| Entrada | Regla y límite |
| --- | --- |
| Cantidad | `higher-benefits` o `lower-benefits`, según lo que represente la magnitud para el colectivo. Ambas observaciones deben tener la misma unidad y base. Las cantidades monetarias se guardan en céntimos. Una diferencia de jornadas, calendarios, periodos de cómputo o bases requiere normalización jurídica documentada. |
| Presencia | `presence-benefits` o `absence-benefits`. Se coteja una condición concreta, como la obligación de hacer una solicitud o la existencia de una garantía. La ausencia necesita respaldo de la redacción correspondiente. |
| Descripción | `editorial` exige dos descripciones sustentadas y una dirección revisada. La ficha identifica estos efectos como valoración jurídica. |
| Observación inverificable | Conserva ámbito, estado, motivo y referencias disponibles. El corte excluye valores y direcciones provisionales. Las observaciones verificadas que resulten incompatibles permanecen visibles con su evaluación pendiente. |

El motor aplica las cuatro clases definidas en el [contrato](DATA_SPEC.md#clasificación-del-impacto) tanto al conjunto como a cada colectivo. Cuando están acreditadas dos direcciones, el resultado es mixto y señala los efectos que siguen pendientes. Si solo existe una dirección y queda un colectivo o efecto material por evaluar, el resultado conjunto permanece pendiente. Una comparación sin diferencia direccional informa de ello y conserva la clase pendiente cuando no hay otros efectos concluyentes. La evaluación caracteriza efectos jurídicos del ámbito definido.

La proyección mantiene el estado documental de cada observación y calcula independientemente si la evaluación es acotada, parcial o sin resolver. Si las unidades o bases son incompatibles, la documentación puede seguir verificada y la dirección queda pendiente. El asistente exige la evidencia de los efectos que sustentan su resultado. Véase la [auditoría](NEUTRALITY_AUDIT.md).

La aprobación conserva órgano, fecha y fuente. El apoyo parlamentario conserva cámara, fase, objeto, recuento y referencia. La fase corresponde a la pregunta sometida a votación, incluida la votación del resto del texto tras enmiendas o el levantamiento de un veto. La iniciativa y la ejecución requieren sus propios actos fechados y fuentes. Una votación acredita lo que se votó. Una instrucción de ejecución acredita su emisión y su contenido. La atribución a un grupo documenta su papel en un acto determinado.

## Flujo local y asistencia editorial

```powershell
npm.cmd run analysis -- gastos-agencia-arrendador-2023
npm.cmd run analysis -- salario-minimo-2026 --request
npm.cmd run analysis -- salario-minimo-2026 --draft local/analysis/propuesta.json
```

El primer comando reproduce el resultado determinista y devuelve las referencias oficiales que lo sustentan. `--request` prepara el contexto de una sola ficha para un proveedor autorizado, con su artículo, colectivos y fuentes pertinentes. `--draft` comprueba una respuesta ya disponible y la devuelve como `pending-editorial-review`. El proceso solo lee el corte y el archivo indicado. El borrador admite observaciones y preguntas de revisión con identificadores de la solicitud. Una clasificación publicada requiere cotejar de forma independiente los originales e incorporar los hechos al corte validado.

La lógica compartida funciona localmente y en el navegador estático sin servicios externos. Los [lotes de Workers AI](WORKERS_AI.md) ofrecen un circuito de propuestas con su propio esquema, control de cuota y validación antes del cotejo editorial. Los casos con datos reales y los límites de las reglas se comprueban en [Vitest](../tests/integration/assessment.test.ts) y en [Playwright](../tests/e2e/public-site.spec.ts).

## Clasificación F11 (en desarrollo)

El [clasificador de iniciativas](../shared/analysis/initiative-assessment.ts) distingue resultado parlamentario, efecto material y resultado de la propuesta. Una propuesta rechazada no produce por sí misma una pérdida o ganancia jurídica. Una aprobación sin entrada en vigor no acredita efecto efectivo. Se conservan estados separados para derogación y expiración. El [expediente editorial de jornada](../data/history/parliamentary/jornada-2025.json) es el primer caso de aceptación acotado: el voto afirmativo aprobó las enmiendas de devolución, no el proyecto. El clasificador todavía no sustituye al motor v2 ni constituye una puerta de publicación.

## Ampliación F11

En las pensiones de 2025, el RDL 9/2024 llegó a producir efectos económicos antes de su derogación. El RDL 1/2025 restableció la revalorización general con efectos económicos desde el 1 de enero. El corte 2026-12-04.3 acredita la pérdida de efectos del primer decreto y mantiene indeterminado el impacto material sobre las cuantías abonadas en el conjunto del ejercicio. Una ficha puede acreditar un efecto histórico y mantener abierta la vigencia actual del conjunto de disposiciones.

Una diferencia numérica compara dos observaciones acreditadas solo cuando unidad y base coinciden. En la jornada de 2025, el proyecto habría restado 150 minutos al máximo semanal en promedio anual. El resultado documentado de la devolución conserva el límite anterior para ese expediente. En el subsidio de 2024, el alcance evaluado es el mes de espera y sus supuestos transitorios.
