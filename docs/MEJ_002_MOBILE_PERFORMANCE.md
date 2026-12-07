# MEJ-002 · Rendimiento móvil en frío (32)

La vista activa se descargaba tras completar la carga y validación de los tres cortes oficiales. Ahora se inicia la carga de esa vista en paralelo y se reutiliza la misma promesa al renderizar. No se descargan todas las vistas ni se muestra el contenido definitivo antes de validar los datos. No cambian el registro, la caché PWA, su caducidad ni las reglas de calidad. No se elimina documentación. La lectura del archivo editorial en otras rutas sigue siendo una posible mejora, no parte de esta revisión.

## Comparación reproducible

Base: `392cf9f47919bb86dff0e6b8ce372e6af0ac5f52`. La primera serie (cinco cargas frías por ruta; 15 en total) se obtuvo antes de editar el código: medianas LCP Inicio 2.552 ms, Votaciones 2.432 ms, ficha 2.376 ms. Después se midió una segunda serie **por parejas alternadas**, cinco ejecuciones por ruta y compilación (30 en total). Los resultados siguientes corresponden exclusivamente a la serie pareada.

Node 24.22.3, Chromium headless 159.0.8154.6 en Linux, emulación Pixel 7 de Playwright, CPU ×4, latencia simulada 80 ms, 10 Mbit/s de descarga y 2 Mbit/s de subida. Servidor estático local con gzip precalculado y sin caché HTTP; contextos nuevos y service worker bloqueado exclusivamente para esta serie de arranque. Se mide el contenido real, no el mensaje de carga; el CLS usa ventanas de sesión y no cuenta interacción. Los casos con caché/service worker se prueban separadamente con Playwright.

| Ruta | LCP mediana base → candidata | CLS máximo base → candidata | LCP máximo candidato | Bytes transferidos base → candidata |
| --- | ---: | ---: | ---: | ---: |
| Inicio | 2.432 → 2.364 ms | 0,01378 → 0,01076 | 2.664 ms | 580.254 → 580.393 |
| Votaciones | 2.380 → 2.316 ms | 0,01378 → 0,01076 | 2.744 ms | 580.254 → 580.393 |
| Ficha de 37,5 h | 2.356 → 2.228 ms | 0,01378 → 0,01076 | 2.416 ms | 574.900 → 575.034 |

Mejora mediana del LCP: 68, 64 y 128 ms, respectivamente; por solapamiento, no por reducir bytes. JavaScript inicial: 103.588 → 103.717 bytes gzip; sigue bajo 115 kB. Corte activo: 1.064.940 bytes en ambas compilaciones. Las tres medianas y todos los CLS cumplen los umbrales de laboratorio; dos cargas individuales superan 2,5 s. No sustituye mediciones de campo ni garantiza el objetivo en dispositivos físicos, Safari, otras redes o todas las rutas. KI-010 queda abierto para validación representativa de campo. No se tocó la medición de adquisición programada para el 8 de diciembre.

Datos de las [30 cargas alternadas](MEJ_002_MOBILE_SAMPLES.jsonl). Reproducir con los mismos Node, navegador y paquetes: compilar ambos árboles con `npm run deploy:prepare`; desde esta rama, servir ambos artefactos en terminales separadas y ejecutar:

```sh
python scripts/serve-benchmark.py /ruta/base/dist 4182
python scripts/serve-benchmark.py /ruta/candidata/dist 4183
node scripts/benchmark-mobile.mjs http://127.0.0.1:4182/observatorio-de-derechos/ http://127.0.0.1:4183/observatorio-de-derechos/
```

El control Playwright del cambio bloquea el manifiesto y exige que se solicite la vista activa antes de liberarlo; verifica que no se soliciten Novedades ni Comparar. Sin cambios de horarios, cuotas, servicios, resultados o despliegue. **No integrar, publicar ni desplegar.**

## Publicación posterior autorizada

La prohibición de publicación anterior correspondía a la preparación del borrador. El propietario autorizó de forma condicionada la revisión `606f4535338d4e87aa5ee58b46e4d453ac2addc2`; se integró solo la PR 73 y quedó disponible `b2b1689a7565c54347fb37d0e768385eda400cfa` en [el despliegue 47850405908](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/47850405908). El alcance de la medición no cambia: sigue siendo de laboratorio. La PR 72 permaneció en borrador.
