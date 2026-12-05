# Workers AI para revisión editorial

## Modelo y coste

El 3 de diciembre de 2026 se comprobó que `@cf/meta/llama-3.3-70b-instruct-fp8-fast` consta en el catálogo, admite JSON Schema y queda fuera de la lista de modelos que exigen facturación de pago. Cloudflare documenta una ventana de 24.000 tokens y retención cero para este modelo. Su uso está sujeto también a la licencia de Meta. La disponibilidad se comprobó en la documentación pública. La comprobación de una cuenta concreta requiere conexión autorizada. [Ficha del modelo](https://developers.cloudflare.com/workers-ai/models/llama-3.3-70b-instruct-fp8-fast/) · [Modo JSON](https://developers.cloudflare.com/workers-ai/features/json-mode/) · [Licencia](https://github.com/meta-llama/llama-models/blob/main/models/llama3_3/LICENSE)

Workers Free asigna 10.000 neuronas por día, reiniciadas a las 00:00 UTC. El coste publicado del modelo es de 26.668 neuronas por millón de tokens de entrada y 204.805 por millón de salida. El proyecto fija una reserva interna de 4.000 neuronas que se puede reducir. El cálculo usa los bytes UTF-8 de la solicitud, un margen de plantilla de 512 tokens, hasta 1.200 tokens de salida y un margen de redondeo. La solicitud se limita a 9.000 bytes, lo que da una reserva estimada de hasta 501 neuronas por intento. Esta reserva local y el consumo que muestra Cloudflare se comprueban por separado. [Precios y cuota](https://developers.cloudflare.com/workers-ai/platform/pricing/) · [Límites](https://developers.cloudflare.com/workers-ai/platform/limits/)

Antes de inferir, se exige la respuesta completa de la consulta de suscripciones de la cuenta. El requisito es una cuenta dedicada en Workers Free, con un inventario vacío o suscripciones inequívocamente gratuitas. Si la respuesta contiene paginación, la primera página debe cubrir todo el inventario según el total informado o el indicador de ausencia de página siguiente. Un plan de pago, un inventario ambiguo o permisos insuficientes detienen la operación. El adaptador solo usa la consulta de suscripciones y la inferencia directa de Workers AI. La cuenta y el código deben mantenerse en el plan gratuito, sin créditos de AI Gateway ni ampliaciones automáticas. [Consulta de suscripciones](https://developers.cloudflare.com/api/resources/accounts/subresources/subscriptions/methods/get/) · [Inferencia REST](https://developers.cloudflare.com/api/resources/ai/methods/run/)

## Lotes en PowerShell

```powershell
npm.cmd run ai -- batch salario-minimo-2026 gastos-agencia-arrendador-2023
npm.cmd run ai -- batch --boe local/seleccion-boe.json
npm.cmd run ai -- batch salario-minimo-2026 --live
```

Los dos primeros comandos preparan el lote y estiman la reserva sin llamar al modelo. El primero reutiliza las fichas del catálogo. El segundo recupera el bloque consolidado del BOE mediante su conector. Admite hasta ocho selecciones de la forma siguiente. `collectiveIds` es opcional y contiene identificadores del catálogo.

```json
[
  {
    "id": "codigo-penal-a156",
    "publishedOn": "2020-12-17",
    "modifyingId": "BOE-A-2020-16345",
    "baseId": "BOE-A-1995-25444",
    "block": "a156"
  }
]
```

La selección requiere una única versión de la norma y fecha indicadas. Conserva la redacción precedente si existe, el identificador de ambas, el localizador y la huella del XML. El lote indica cuando el origen falla o el material es insuficiente. Selecciona solo preceptos pertinentes y evita remitir documentación con datos personales. Un bloque que exceda el tamaño permitido requiere una selección más acotada o una síntesis editorial cotejada.

El lote explícito `--live` usa las credenciales del entorno de Node o del `.env` local ignorado por Git. En GitHub Actions, si se autoriza esa ejecución, usa los secretos `CLOUDFLARE_ACCOUNT_ID` y `CLOUDFLARE_API_TOKEN` del repositorio, disponibles para el paso de inferencia del trabajo `prepare`. Configura únicamente un token de cuenta con Workers AI Read y Billing Read. `CLOUDFLARE_AI_MODEL` es opcional y se limita al modelo comprobado. `CLOUDFLARE_AI_DAILY_NEURONS` permite reducir el presupuesto. La aplicación estática consume el catálogo versionado.

## Validación y recuperación

- Cada inferencia recibe mensajes de instrucciones y de datos separados. El adaptador carece de herramientas de ejecución y reenvío. El texto externo se conserva como datos no confiables.
- El esquema admite hechos citados, resumen, comparaciones, impacto, clase provisional, ambigüedades y explicación. La validación independiente comprueba citas literales contra el material enviado, sus lados y referencias, los artículos y colectivos de entrada y la coherencia de la clase. Distingue citas de una síntesis editorial de citas de un extracto jurídico. Fechas, números, preceptos y votaciones se conservan solo cuando constan literalmente en el material citado. Los borradores siguen pendientes hasta el cotejo editorial de significado y alcance con las fuentes originales.
- La caché privada en `local/ai/drafts/` se identifica por el contenido, la procedencia, el proveedor, el modelo y las reglas. Cada lectura comprueba la huella de la salida y vuelve a validarla. El fichero guarda los localizadores y las citas aceptadas. El informe de la última ejecución en vivo queda en `local/ai/last-batch.json`.
- Un bloqueo por cuenta protege el registro diario en `local/ai/usage/`. La reserva se escribe antes de cada intento y se conserva tras fallos inciertos. Se admite un reintento de un fallo transitorio con espera máxima de cinco segundos. Una respuesta 429 sin indicación explícita de capacidad se trata como cuota agotada. El bloqueo de cuota del proveedor se conserva hasta el siguiente día UTC. Se omiten intentos durante los 45 segundos previos a medianoche UTC. [Errores de Workers AI](https://developers.cloudflare.com/workers-ai/platform/errors/)
- Conserva el mismo directorio privado de uso entre ejecuciones y evita agentes simultáneos con directorios distintos para la misma cuenta. Una automatización remota necesita almacenamiento persistente del registro y exclusión mutua. Si queda un bloqueo tras un cierre abrupto, comprueba que el proceso terminó antes de retirar ese archivo de bloqueo. Conserva el JSON de reservas.
- `pending-configuration`, `pending-quota`, `pending-provider`, `pending-source`, `pending-material`, `pending-validation` y `pending-lock` identifican la causa del aplazamiento. Reanudar el mismo lote aprovecha los borradores válidos. El proceso escribe solo archivos privados de IA y caché de fuentes. La revisión y actualización de un corte pasan por las [puertas de publicación](UPDATE_PIPELINE.md#puertas-de-publicación).

La interfaz [AnalysisProvider](../automation/ai/provider.ts) concentra la comprobación de modalidad gratuita, la reserva por solicitud y la inferencia. Otro proveedor debe aportar estos controles y pasar las mismas pruebas de lote y contrato. El [procedimiento de sustitución](AI_PROVIDER.md) define los controles, las pruebas y el retorno al proveedor anterior.

## Ejecución semanal alojada

El [workflow](../.github/workflows/deploy-pages.yml) activa IA únicamente con `OBSERVATORIO_AI_ENABLED=true`, una clave pública editorial válida y bloques concretos de una comparación oficial. Comprueba que se guardó la reserva de la ejecución en la caché de Actions antes de inferir y evita la última hora UTC para conservar un único día de cuota por ejecución. Se serializa con la publicación y exige Workers Free en la llamada autenticada. La marca de reserva carece de contenido editorial y el tope gratuito del proveedor sigue siendo obligatorio.

La cola se identifica con las huellas de ambas redacciones y conserva los estados entre inicios de runner. Un fallo recuperable vuelve a la cola a partir del día UTC siguiente. Los borradores validados se guardan en el [archivo editorial cifrado](#archivo-editorial-cifrado). El registro JSON conserva referencias, huellas, estado y metadatos estructurados de revisión, como dimensiones y número de citas o dudas. Si falla el archivado de un borrador, su tarea queda en cola. La adquisición válida puede continuar durante un fallo de IA.

Para recuperar el material de una tarea, copia su identificador de `weekly/status.json` y ejecuta en PowerShell desde un entorno autorizado.

```powershell
New-Item -ItemType Directory -Force local | Out-Null
npm.cmd --silent run update:weekly -- --inspect-ai ID_DE_TAREA | Set-Content -Encoding utf8 local/seleccion-boe.json
npm.cmd run ai -- batch --boe local/seleccion-boe.json
```

El segundo comando prepara el material y comprueba las huellas. Generar otro borrador con `--live` requiere autorización y una reserva disponible en el mismo presupuesto de la cuenta. Las [puertas de publicación](UPDATE_PIPELINE.md#puertas-de-publicación) siguen aplicándose a toda ficha.

## Conexión opcional de Codex

La [guía de Cloudflare para Codex](https://developers.cloudflare.com/agent-setup/prompt.md) permite instalar sus skills y registrar el MCP oficial para administración interactiva. Activa OAuth con el acceso mínimo (**Minimal**). Si caduca el consentimiento tras registrar el servidor, vuelve a iniciarlo con `codex mcp login cloudflare`. Este acceso corresponde al operador y tiene un ciclo distinto del token limitado de Actions. Para la ejecución semanal, GitHub requiere los dos secretos del [manual](OPERATIONS.md#activar-el-entorno-autorizado), la clave pública editorial y la habilitación expresa que se describe abajo. [Permisos del MCP](https://developers.cloudflare.com/agents/model-context-protocol/cloudflare/servers-for-cloudflare/)

## Ensayar una ficha publicada en GitHub

En **Actions → Actualizar y publicar Observatorio → Run workflow**, selecciona `editorial` y escribe el identificador de una ficha en `change_id`. La operación verifica que la ficha tiene material, comprueba los secretos y la clave pública, y comparte cuota y bloqueo diario con la actualización semanal. El resumen enlaza el archivo cifrado si la respuesta supera las validaciones. La ejecución manual carece de permisos de escritura y no modifica los JSON ni publica en Pages. El primer ensayo recomendado usa `permiso-donacion-viva-2025`. La estimación local fue de 378 neuronas por intento. Cualquier afirmación jurídica del borrador requiere cotejo con las fuentes y las versiones de la ficha.

Después de configurar los secretos y la clave pública, habilita `OBSERVATORIO_AI_ENABLED=true`. Si falta un parámetro de activación o se agota la cuota gratuita, el ensayo informa que el borrador no está disponible. [REST de Workers AI](https://developers.cloudflare.com/workers-ai/get-started/rest-api/) · [Límites gratuitos](https://developers.cloudflare.com/workers-ai/platform/pricing/)

## Archivo editorial cifrado

1. Autoriza la cuenta dedicada Workers Free y configura los secretos del [manual](OPERATIONS.md#activar-el-entorno-autorizado). La custodia editorial genera un par RSA de 3.072 o 4.096 bits, conserva la clave privada PEM en el almacén autorizado y configura solo la clave pública PEM SPKI como variable `OBSERVATORIO_AI_ARCHIVE_PUBLIC_KEY` de GitHub. Se admite una clave privada protegida por contraseña. Activa `OBSERVATORIO_AI_ENABLED` después de comprobar la cuota y la disponibilidad de almacenamiento.
2. En la ejecución de GitHub Actions, comprueba el SHA y el resumen del trabajo prepare. Abre el artefacto `observatorio-ai-cifrado-NÚMERO_INTENTO` desde esa ejecución. El flujo cifra los borradores con AES-256-GCM y protege la clave de cada archivo con RSA-OAEP y SHA-256. Se conservan 14 días. Donde la revisión requiera más tiempo, conserva el archivo cifrado en el almacén editorial autorizado. Los usuarios autenticados con acceso al repositorio pueden descargar los artefactos. Solo la custodia editorial puede leer los borradores. [Descarga y acceso a artefactos](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/download-workflow-artifacts)
3. Descarga y abre el archivo en un entorno autorizado. El ejemplo usa GitHub CLI y una clave privada protegida. Introduce la contraseña en la entrada oculta. La operación da error si la salida ya existe, la clave no coincide o el cifrado está dañado.

```powershell
New-Item -ItemType Directory -Force local/ai/review | Out-Null
gh run download RUN_ID -R ivirocker/observatorio-de-derechos -n observatorio-ai-cifrado-NUMERO_INTENTO -D local/ai/review
$env:OBSERVATORIO_AI_ARCHIVE_PASSPHRASE = Read-Host -MaskInput
try {
    node automation/ai/archive-command.ts open local/ai/review/observatorio-ai-cifrado.json 'RUTA_PRIVADA_PEM' local/ai/review/borradores.json
} finally {
    Remove-Item Env:OBSERVATORIO_AI_ARCHIVE_PASSPHRASE
}
```

4. Coteja la propuesta con la revisión de catálogo registrada. Para un lote semanal, usa también las huellas y referencias de `weekly/status.json`. Para una ficha manual, identifica el SHA de la ejecución y las referencias de esa ficha. Recupera los textos oficiales con `inspect-ai` si es necesario. Verifica hechos, fechas, colectivos e interpretaciones antes de proponer una ficha conforme al [contrato](DATA_SPEC.md) y a la [metodología](ANALYSIS_METHOD.md). Mantén los borradores y las claves fuera del repositorio y de Pages. La revisión editorial usa los archivos cifrados de la ejecución identificada y las fuentes oficiales como evidencia.

### Generar la clave editorial en Windows

Con Node instalado, ejecuta una vez este bloque en un directorio autorizado vacío **fuera del clon de Git**, bajo la custodia editorial. Introduce una contraseña fuerte en la entrada oculta. La clave privada se cifra y queda en ese directorio. Guarda la clave privada y su contraseña en el almacén autorizado. Copia únicamente el contenido de `observatorio-ai-public.pem` a la variable de repositorio `OBSERVATORIO_AI_ARCHIVE_PUBLIC_KEY` en GitHub Actions.

```powershell
$env:OBSERVATORIO_AI_ARCHIVE_PASSPHRASE = Read-Host -MaskInput
try {
@'
import { generateKeyPairSync } from 'node:crypto';
import { existsSync, writeFileSync } from 'node:fs';

const passphrase = process.env.OBSERVATORIO_AI_ARCHIVE_PASSPHRASE;
if (!passphrase || passphrase.length < 16) throw new Error('Usa una contraseña de 16 caracteres o más.');

const publicFile = 'observatorio-ai-public.pem';
const privateFile = 'observatorio-ai-private.pem';
if (existsSync(publicFile) || existsSync(privateFile)) throw new Error('Las claves ya existen.');

const { publicKey, privateKey } = generateKeyPairSync('rsa', {
  modulusLength: 3072,
  publicKeyEncoding: { type: 'spki', format: 'pem' },
  privateKeyEncoding: { type: 'pkcs8', format: 'pem', cipher: 'aes-256-cbc', passphrase },
});

writeFileSync(privateFile, privateKey, { flag: 'wx', mode: 0o600 });
writeFileSync(publicFile, publicKey, { flag: 'wx' });
'@ | node --input-type=module -
} finally {
    Remove-Item Env:OBSERVATORIO_AI_ARCHIVE_PASSPHRASE
}
```

## Comprobación diaria de la cuenta

El flujo diario y los lotes autorizados verifican el plan gratuito y los requisitos de archivo con `automation/ai/health.ts`; registra únicamente indicadores booleanos y presupuesto, nunca claves. Se prepara el material elegible del BOE también en la ejecución diaria. Si falla la preparación, se conserva la actualización parlamentaria; el resultado de IA permanece pendiente hasta que exista comparación verificable y se supere el bloqueo de cuota y archivo. La comprobación del plan no equivale a una inferencia. Las explicaciones de votaciones siguen el circuito de evidencia parlamentaria independiente.
