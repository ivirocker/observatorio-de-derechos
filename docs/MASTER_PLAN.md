# Plan maestro operativo — Observatorio del Congreso

**Corte provisional 08/12/2026 (Europe/Madrid).** Única vista transversal de planificación, no sustituye los registros de evidencia, reglas ni estados publicados. No autoriza ejecución, integración, publicación ni adquisiciones. Leer y actualizar este documento en la rama `planning/master-backlog-20261208` al retomar cualquier chat, con evidencia y autorización; no abrir una segunda cola. No editar las seis PR ni main durante esta planificación.

## Fuentes de autoridad y corte

- Main observado `c71197df62598cc9b29e936bdd4b0982b29ddb40`. [40 mejoras](https://github.com/ivirocker/observatorio-de-derechos/blob/c71197df62598cc9b29e936bdd4b0982b29ddb40/docs/IMPROVEMENTS_CONTROL.json); [48 controles AUD](https://github.com/ivirocker/observatorio-de-derechos/blob/3cf52d32f59789e0275856e13d16dcdf1b6e7814/docs/INTEGRAL_AUDIT.json) en #99 no integrada; [rendimiento](https://github.com/ivirocker/observatorio-de-derechos/blob/c71197df62598cc9b29e936bdd4b0982b29ddb40/docs/PERFORMANCE_PHASES_1_2.md); [Auditor](https://github.com/ivirocker/observatorio-de-derechos/blob/c71197df62598cc9b29e936bdd4b0982b29ddb40/docs/DAILY_AUDIT_STATE.json); [política esencial](https://github.com/ivirocker/observatorio-de-derechos/blob/c71197df62598cc9b29e936bdd4b0982b29ddb40/docs/FICHA_POLICY.md). Las fuentes siguen siendo autoridad en su ámbito. Los IDs PM son agrupadores/propietarios exclusivos, no copias ejecutables de MEJ/AUD. Un control puede aportar evidencia a otro bloque, pero tiene un propietario único. Se conservan estados de origen; validado no equivale a publicado ni a cierre completo.
- [PR #105, cierre de validación](https://github.com/ivirocker/observatorio-de-derechos/pull/105#issuecomment-7531358665): cerrada sin merge, head `34dde31c248e8d1a301a3e3928b1c24a331d536c`, 54 archivos, 286 Vitest + 184 Playwright + 8 Python, 197 Markdown, 72 fichas, 164 fechas citadas; datos public/ intactos. [CI aplicación](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/48160865189) y [CI memoria](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/48160865231). No nueva auditoría externa de todas las normas.
- Corte candidato: 260 actos adquiridos, 267 identidades (72 incluidas, 131 excluidas, 64 pendientes), 67 desgloses completos/5 pendientes/0 descuadres; 48 contadores Auditor, 24 por triaje, 0 aplazadas sin contador. No extrapolar a después del cron.
- Fases 1/2 publicadas #54, banco #61; 3/5/6 publicadas #92; 4/7 pendientes. No confundir implementación con productividad medida. Último cron observado 47995662372 del 8/12 (anterior a #92).

## Puerta de control — 09/12/2026 08:00 Madrid

**CORTE HISTÓRICO (resuelto en actualización del 09/12 al final de este documento).** Cron ordinario previsto 05:41; tarea existente «Productividad del Observatorio» activa a las 08:00 (no crear otra, no cambiar horario). Resultado de tarea: pendiente. ID run cron: pendiente. SHA anterior/posterior: pendiente. Fichas antes/después, IA, BOE, cobertura, errores, trabajos, caché y minutos: pendientes. Evidencia HTTPS: pendiente si procede. Comparar con línea de rendimiento anterior de 52 fichas/260 actos/84 pendientes/140 errores BOE (133 HTTP404 y 7 formato)/0 originales/1120 trabajos/93 de 317 sesiones; separar altas manuales #96/#98, usar 72/260/64 como corte de catálogo previo a cron cuando corresponda. Si no terminó, no fabricar medición ni lanzar adquisiciones. Decisión fase 7 frente a 4: pendiente. Autorización de integración/publicación: no concedida.

## Bloques propietarios y dependencias

P0 puerta/entrega; P1 impacto principal; P2 mejoras posteriores; P3 aplazado. Dependencias = orden propuesto, no autorización. PM-05 se satisface para coordinar PM-06/09/10/12 con diseño aprobado: no exige publicar toda la migración antes de medir o resolver faltantes urgentes. Ningún bloque se inicia sin seleccionar alcance y obtener autorización expresa; dependencias no autorizan otros bloques automáticamente. Si cambian base/head, revalidar. A cada intervención registrar fecha, IDs confirmados, estado, PR/head, pruebas, bloqueo y próximo paso; no cerrar si falta evidencia. Tras publicación verificar HTTPS exacto y memoria; no autorizar implícitamente por pruebas correctas.

### PM-01 · P0 · Control ordinario y productividad

- Estado: Control del 09/12 realizado; E5 pendiente de autorización.
- Depende de: ninguno.
- Propietario MEJ: 39; AUD: AUD-21, AUD-24; fases rendimiento: 1, 2, 3, 5, 6.
- Alcance: Recuperar cron del 9/12 posterior a #92, logs, SHA, revisión pública si procede y resultado de tarea de las 08:00 Madrid. Comparar fichas verificadas, IA, originales BOE, cobertura, errores, trabajos resueltos, red/caché y minutos. Separar altas manuales #96/#98 de productividad automática; no confundir mecanismos publicados con beneficios medidos.
- Aceptación: Ejecución identificada y comparación trazable. Si no terminó, mantener puerta bloqueada; no lanzar cron ni repetir adquisición.

### PM-02 · P0 · Entrega controlada de PR 99–104

- Estado: Validado en #105; autorización pendiente.
- Depende de: PM-01.
- Propietario MEJ: —; AUD: AUD-01, AUD-48; fases rendimiento: —.
- Alcance: Revalidar main, seis heads y árbol compuesto tras cron; si hay cambios materiales, repetir controles relevantes/conjuntos aislados. Orden 99,101,102,100,103,104; integrar/publicar únicamente lo autorizado expresamente para heads exactos. Nunca fusionar #105.
- Aceptación: Autorización separada, controles correctos, conservación de fichas/RDL 21/2026 y novedades del cron, verificación HTTPS SHA y memoria. Si no se autoriza, detener.

### PM-03 · P0 · Memoria y estados operativos

- Estado: Parcial; #99 preparada.
- Depende de: PM-02.
- Propietario MEJ: 34; AUD: AUD-03, AUD-04, AUD-05, AUD-06, AUD-08, AUD-09, AUD-42, AUD-46, AUD-47; fases rendimiento: —.
- Alcance: Reconciliar estados tras integración real, conservar los IDs y registros de autoridad, manual, punto de reentrada y evidencias históricas. No volver a implementar lo publicado ni cerrar IDs por mera PR preparada.
- Aceptación: Referencias PR/SHA y evidencia real, estados fechados, validación semántica y memoria.

### PM-04 · P1 · Deuda de seis PR antiguas

- Estado: Aportaciones residuales por comprobar.
- Depende de: PM-03.
- Propietario MEJ: —; AUD: AUD-02, AUD-44; fases rendimiento: —.
- Alcance: Comparar cada antigua PR por hunks con main y #99–104 publicadas; retener solo diferencias inéditas acreditadas y asignar a su bloque propietario. No recuperar ramas completas ni cerrar ninguna ahora.
- Aceptación: Decisión individual con evidencia de equivalencia, pendiente real o bloqueo. Cierre/traslado sujeto a autorización.

### PM-05 · P1 · Fichas por expediente y desenlace definitivo

- Estado: Propuesta; diseño e implementación no autorizados.
- Depende de: PM-03, PM-04.
- Propietario MEJ: —; AUD: AUD-10, AUD-11, AUD-19; fases rendimiento: —.
- Alcance: Diseñar primero sobre inventario existente: clave legislatura+cámara+expediente oficial; no fusionar expedientes por título/ley. Catálogo principal: normas publicadas y cierres sin ley (rechazo definitivo, retirada, caducidad acreditada), nunca voto intermedio como cierre. Conservar íntegramente actos, enmiendas, recuentos, fuentes y relaciones; diferenciar desenlace de vigencia. RDL y procedimientos especiales con reglas específicas. Tras aprobación separada, migrar navegación, búsqueda, filtros, Novedades, Comparar, Mi espacio, enlaces/alias, PWA, adquisición y Auditor por fases. Pendientes conservados en inventario/historial. El número de fichas agregadas puede disminuir, nunca el de actos conservados.
- Aceptación: Diseño revisado con casos oficiales, cobertura de 72 actos iniciales más cambios del cron, cero pérdidas de IDs/enlaces, fuentes por hito, pruebas de estados. Aprobación antes de implementar y otra antes de publicar.

### PM-06 · P1 · Fase 7: decisión sobre modo intensivo

- Estado: Prioridad condicionada al embudo editorial; ver dependencias E1–E5.
- Depende de: PM-01, PM-02, PM-05.
- Propietario MEJ: —; AUD: —; fases rendimiento: 7.
- Alcance: Evaluar redistribución de capacidad en modalidad nuevas fichas, histórico o documental. Analizar embudo real de selección/enriquecimiento y bloqueos; coordinar diseño legislativo. No elevar cuotas, coste u horarios, no desplazar actualidad; publicación manual Auditor.
- Aceptación: Decisión motivada (implementar, aplazar o descartar), objetivos medibles de trabajo útil, límites y reversión. Ensayos aislados si se autoriza.

### PM-07 · P2 · Fase 4: decisión sobre paralelización

- Estado: Pendiente; subordinada a diagnóstico.
- Depende de: PM-01, PM-06.
- Propietario MEJ: —; AUD: —; fases rendimiento: 4.
- Alcance: Solo tareas independientes, concurrencia acotada inicial 2, mismo presupuesto, backoff y merge determinista; ensayo seco secuencial/paralelo. Priorizar fase 7 si mayor productividad; evitar duplicidad con caché.
- Aceptación: Igual resultado/límites, sin aumento de fallos/minutos/coste, mejora útil demostrada o decisión de no aplicar.

### PM-08 · P1 · Auditor: triaje operativo

- Estado: 24 sin contador en corte #105; no son defectos.
- Depende de: PM-03.
- Propietario MEJ: —; AUD: AUD-07, AUD-25, AUD-43; fases rendimiento: —.
- Alcance: Recalcular elegibilidad posterior; registrar identidades elegibles para triaje solo cuando se autorice Auditor, sin afirmar revisiones. 48 contadores existentes, 24 sin contador, 0 aplazadas sin contador en #105. Preservar tres revisiones válidas sin cambios/90 días, una contable por identidad y día Madrid, nueva evidencia reabre, aplazamiento 7 días y 3 bloqueos/90 días; proteger adquisición reciente. Publicación manual. Coordinar con PM-05 sin perder identidad de acto.
- Aceptación: Sin duplicados/alias ambiguos; descansos y contadores previos intactos; nuevas identidades con estado real.

### PM-09 · P1 · Cobertura y selección histórica esencial

- Estado: En curso por lotes; no autorizados nuevos aquí.
- Depende de: PM-05, PM-08.
- Propietario MEJ: 26, 38, 40; AUD: AUD-20, AUD-22, AUD-23, AUD-33, AUD-36; fases rendimiento: —.
- Alcance: Completar cobertura relevante desde 2020; candidatos elegibles, normas y cierres oficiales. Separar consulta/adquisición/publicación, denominadores por año/materia y originales BOE según aplazamientos. Reusar candidatas inéditas #72 y #75; no duplicar PM-10 ni fase 7.
- Aceptación: Lotes con identidades, fuentes, efecto y alcance verificados; medición por año/fuente, incertidumbre explícita, sin cuotas nuevas.

### PM-10 · P1 · Fiabilidad jurídica, recuentos y evidencia

- Estado: Parcial; #100/#103/#104 validadas.
- Depende de: PM-03, PM-04, PM-05.
- Propietario MEJ: 5, 6, 7, 8, 10, 11, 18, 19, 20, 25, 28, 35, 37; AUD: AUD-12, AUD-13, AUD-14, AUD-15, AUD-16, AUD-17, AUD-18, AUD-34, AUD-35, AUD-45; fases rendimiento: —.
- Alcance: Reusar #71/#84 y #100/#103/#104. Cotejar faltantes materiales, textos exactos, recuentos, composición/adscripción histórica, colectivos, fuentes y vigencia. #105: 67 desgloses completos, 5 pendientes, 0 descuadres, 164 fechas citadas, 0 sin cita; no certificación externa. Conservar cuatro fechas RDL 21/2026 y fuentes. ID37: evaluar equivalencia de 10/28, no añadir indicador redundante. Respetar aplazamientos (Cliente Financiero hasta 13/12 si sigue vigente), no interpretar HTTP403 como enlace roto; complementos solo si aportan valor.
- Aceptación: Evidencia proporcional y límites, sin confundir enmienda con ley ni imputar voto intermedio al resultado final. Pruebas y revisión documental elegible. No reabrir descartes sin necesidad.

### PM-11 · P1 · Recuperación ante fallos, cachés y avisos locales

- Estado: #101/#102 preparadas; comprobar cobertura residual.
- Depende de: PM-03.
- Propietario MEJ: 24, 33, 36; AUD: AUD-31, AUD-39, AUD-40; fases rendimiento: —.
- Alcance: Tras integración comprobar tres cortes, filtros, Mi espacio, borradores locales, errores parciales/503/JSON inválido, conservación archivo Novedades y recuperación de caché. Identificar solo fallos restantes; no activar buzón ni duplicar fase 2 o PM-12.
- Aceptación: Pruebas de catálogo degradado, reintento, caché válida, rutas y avisos sin red; datos no destruidos. ID24/33/36 solo se cierran con aceptación completa.

### PM-12 · P2 · Experiencia de usuario y rectificaciones

- Estado: Mejoras abiertas y controles por revisar.
- Depende de: PM-05, PM-11.
- Propietario MEJ: 1, 2, 3, 4, 9, 12, 13, 14, 15, 16, 17, 21, 22, 23, 27; AUD: AUD-26, AUD-27, AUD-28, AUD-29, AUD-30; fases rendimiento: —.
- Alcance: Reusar interfaz y funcionalidades publicadas; maquetación claro/oscuro, filtros, rutas compartidas, Comparar, Novedades/no consultadas, orden favoritos, historial local, seguimiento y rectificaciones ciudadanas. Adaptar al nuevo modelo sin duplicar PM-05; conservar privacidad y almacenamiento local.
- Aceptación: Recorridos móvil/escritorio, alias y preferencias conservados; solo diferencias acreditadas; preservar semántica comparativa.

### PM-13 · P2 · Aceptación física PWA y accesibilidad

- Estado: Bloqueado por dispositivo/lector real.
- Depende de: PM-12.
- Propietario MEJ: 29, 30, 31; AUD: AUD-32; fases rendimiento: —.
- Alcance: Android físico: instalar HTTPS, abrir offline, verificar actualización/reconexión. Lector de pantalla, teclado, navegadores/dispositivos reales. Reusar auditoría multidispositivo. Solicitar colaboración cuando proceda.
- Aceptación: Evidencia real de dispositivo/navegador/lector; emulación no sustituye aceptación física.

### PM-14 · P2 · Salud técnica, seguridad, coste y rendimiento de campo

- Estado: Parcial; seguimiento.
- Depende de: PM-02.
- Propietario MEJ: 32; AUD: AUD-37, AUD-38, AUD-41; fases rendimiento: —.
- Alcance: Permisos Actions, dependencias, lockfile, código muerto, transferencia y rendimiento móvil en frío; contrastar consumo Cloudflare/Workers AI si hay acceso autorizado y verificar borrador cifrado con custodio sin exponer claves. Reusar bancos existentes.
- Aceptación: Mediciones comparables y evidencia de seguridad, coste adicional cero, advertir falta de acceso; no cambiar cuotas/credenciales.

### PM-15 · P3 · Canal privado de recepción de errores

- Estado: Aplazado por Iván.
- Depende de: ninguno.
- Propietario MEJ: —; AUD: —; fases rendimiento: —.
- Alcance: Mantener aviso de mejora en proceso, borrador local y canal público opcional con consentimiento. No habilitar correo ni servicio sin dirección autorizada y prueba de recepción.
- Aceptación: Autorización separada y recepción real; mientras tanto aplazado.

## PR preparadas (PM-02)

Orden propuesto 99 → 101 → 102 → 100 → 103 → 104. Revalidar después del cron. No fusionar la PR 105 ni esta rama de planificación.

| PR | Head exacto | Estado observado |
|---|---|---|
| [#99](https://github.com/ivirocker/observatorio-de-derechos/pull/99) | `3cf52d32f59789e0275856e13d16dcdf1b6e7814` | Borrador, validada en #105; autorización pendiente |
| [#101](https://github.com/ivirocker/observatorio-de-derechos/pull/101) | `10aa4fcfcbc318f537e97c44a7c348b36d1450a4` | Borrador, validada en #105; autorización pendiente |
| [#102](https://github.com/ivirocker/observatorio-de-derechos/pull/102) | `dbe08905f8e36a9bdd358f88c9c8b3c3344890e4` | Borrador, validada en #105; autorización pendiente |
| [#100](https://github.com/ivirocker/observatorio-de-derechos/pull/100) | `dbda2bbfeb9f8b96043b6894aeb58873565b81fd` | Borrador, validada en #105; autorización pendiente |
| [#103](https://github.com/ivirocker/observatorio-de-derechos/pull/103) | `a50dd9ddcdeef00fec75379e999f82bbbf3d9ab5` | Borrador, validada en #105; autorización pendiente |
| [#104](https://github.com/ivirocker/observatorio-de-derechos/pull/104) | `6ec77e595c803d4149b13fbedf56ce8978b122bd` | Borrador, validada en #105; autorización pendiente |

## PR antiguas (PM-04)

Evaluaciones recuperadas de memoria #99 y títulos/heads actuales; no nueva comparación exhaustiva por hunks. No cerrar ni fusionar ninguna ahora.

| PR | Head exacto | Decisión propuesta |
|---|---|---|
| [#62](https://github.com/ivirocker/observatorio-de-derechos/pull/62) | `44589e6d181489ae1a1092397d5b50a8aec13be2` | Comparar: comprobar equivalencia con cambios ya publicados; trasladar solo diferencia útil a PM-10/12. |
| [#68](https://github.com/ivirocker/observatorio-de-derechos/pull/68) | `f870a26b50843ed84e087ef930e5746786d5e472` | Bloques de #69 publicados; cotejo restante remitido a #71. No recuperar rama completa. |
| [#70](https://github.com/ivirocker/observatorio-de-derechos/pull/70) | `7e11894397b4a0b6050ca63fd0aa933556b730ae` | Indicador 37: equivalencia registrada en #78; verificar no redundancia en PM-10. |
| [#71](https://github.com/ivirocker/observatorio-de-derechos/pull/71) | `d509230f97557619975dc6193a47276cfd838d4b` | Evidencias 11/35; #84 publicó subconjunto. Retener faltantes y aplazamientos para PM-10. |
| [#72](https://github.com/ivirocker/observatorio-de-derechos/pull/72) | `d5616821f8d24172c3582c5a424fff937252f832` | ID40 publicado en #74 y lote 38 en #75; solo candidatas inéditas a PM-09. |
| [#76](https://github.com/ivirocker/observatorio-de-derechos/pull/76) | `e8adbce0844ca3c8399cf7a0f4fdcb9ca5e41b0e` | Registro anterior a #78; conservar como antecedente y no aplicar en bloque. |

## Índice exhaustivo de 40 mejoras (estado original intacto)

| ID | Título fuente | Estado fuente | Bloque único |
|---|---|---|---|
| 1 | Búsqueda en lenguaje cotidiano | publicada | PM-12 |
| 2 | Filtros activos eliminables | publicada | PM-12 |
| 3 | Recuperar posición y filtros al volver | publicada | PM-12 |
| 4 | Jerarquía visual de tarjetas | publicada | PM-12 |
| 5 | Separar resultado y efecto documentado | publicada | PM-10 |
| 6 | Resolver estados jurídicos genéricos | publicada | PM-10 |
| 7 | Precisiones jurídicas y de tramitación | publicada | PM-10 |
| 8 | Recuento con contexto y cifras | publicada | PM-10 |
| 9 | Colores accesibles y neutrales | publicada | PM-12 |
| 10 | Identificar campos esenciales pendientes | publicada | PM-10 |
| 11 | Cotejar el texto exacto del acto | en ejecución | PM-10 |
| 12 | Priorizar votaciones recientes | publicada | PM-12 |
| 13 | Diferenciar fechas de hechos y ediciones | publicada | PM-12 |
| 14 | Separar archivo y correcciones | publicada | PM-12 |
| 15 | Señalar novedades desde la última visita | publicada | PM-12 |
| 16 | Posturas de grupos seleccionados primero | publicada | PM-12 |
| 17 | Comparación adaptada al móvil | publicada | PM-12 |
| 18 | Aclarar devoluciones y objeto de votación | publicada | PM-10 |
| 19 | Denominadores y adscripciones correctos | publicada | PM-10 |
| 20 | Explicar límites de comparabilidad | publicada | PM-10 |
| 21 | Priorizar expedientes seguidos | publicada | PM-12 |
| 22 | Ordenar favoritos | pendiente | PM-12 |
| 23 | Historial local de consultas | pendiente | PM-12 |
| 24 | Acceso sin catálogo disponible | pendiente | PM-11 |
| 25 | Nombres legibles de fuentes oficiales | publicada | PM-10 |
| 26 | Cobertura por año y materia | publicada | PM-09 |
| 27 | Historial ciudadano de rectificaciones | pendiente | PM-12 |
| 28 | Fechas y faltantes documentales explícitos | publicada | PM-10 |
| 29 | Auditoría multidispositivo ampliada | publicada | PM-13 |
| 30 | Instalación y uso en Android físico | pendiente | PM-13 |
| 31 | Pruebas con lector de pantalla | pendiente | PM-13 |
| 32 | Rendimiento móvil en frío | publicada | PM-14 |
| 33 | Avisos independientes del catálogo | pendiente | PM-11 |
| 34 | Actualizar manual y documentación | pendiente | PM-03 |
| 35 | Comprobar enlaces oficiales | en ejecución | PM-10 |
| 36 | Recuperación ante errores de carga | pendiente | PM-11 |
| 37 | Indicador documental por ficha | pendiente | PM-10 |
| 38 | Completar cobertura histórica relevante | en ejecución | PM-09 |
| 39 | Caché y banco de rendimiento | publicada | PM-01 |
| 40 | Visibilidad de cola y progreso de adquisición | publicada | PM-09 |

## Índice exhaustivo de 48 controles (instantánea #99)

| ID | Control fuente | Estado fuente | Bloque único | Dependencias AUD originales |
|---|---|---|---|---|
| AUD-01 | Verificar main, revisión HTTPS y despliegue | verificada | PM-02 | — |
| AUD-02 | Reconciliar las siete PR abiertas | verificada | PM-04 | — |
| AUD-03 | Recuperar los 40 IDs y comprobar estados | verificada | PM-03 | — |
| AUD-04 | Distinguir instrucciones antiguas, operativas y de publicación | corregida | PM-03 | — |
| AUD-05 | Separar memoria operativa del historial | corregida | PM-03 | — |
| AUD-06 | Crear corte maestro y punto de reentrada | corregida | PM-03 | — |
| AUD-07 | Reconciliar nuevas fichas con memoria operativa | parcial | PM-08 | AUD-05, AUD-10 |
| AUD-08 | Conservar prompts, reglas sustituidas y evidencias | verificada | PM-03 | — |
| AUD-09 | Derivar cifras, estados y fecha del corte automáticamente | parcial | PM-03 | AUD-06, AUD-10 |
| AUD-10 | Identidades, alias y duplicados del registro | verificada | PM-05 | — |
| AUD-11 | Comprobar relaciones entre fichas | verificada | PM-05 | — |
| AUD-12 | Recuentos totales y de grupo | parcial | PM-10 | — |
| AUD-13 | Composición y adscripción efectiva histórica | parcial | PM-10 | — |
| AUD-14 | Expedientes y fuentes complementarias | descartada | PM-10 | — |
| AUD-15 | Texto exacto de iniciativas y enmiendas | parcial | PM-10 | AUD-18 |
| AUD-16 | Colectivos y efectos contradictorios | parcial | PM-10 | AUD-15 |
| AUD-17 | Vigencia, publicación oficial y fechas | parcial | PM-10 | AUD-15 |
| AUD-18 | Enlaces oficiales legibles y disponibles | parcial | PM-10 | — |
| AUD-19 | Duplicados literales y semánticos | parcial | PM-05 | — |
| AUD-20 | Admisión según ficha esencial y relevancia | parcial | PM-09 | — |
| AUD-21 | Comprobar calendario y primer cron ordinario pos-#92 | bloqueada | PM-01 | — |
| AUD-22 | Separar fechas de consulta, adquisición y publicación | parcial | PM-09 | — |
| AUD-23 | Reconciliar subtotales de adquisición y errores | descartada | PM-09 | — |
| AUD-24 | Medir reaprovechamiento, peticiones, originales e IA | bloqueada | PM-01 | AUD-21 |
| AUD-25 | Proteger priorización, descansos y publicación manual | parcial | PM-08 | AUD-07, AUD-21 |
| AUD-26 | Maquetación, tamaños y modo claro y oscuro | pendiente | PM-12 | — |
| AUD-27 | Navegación, rutas compartidas y filtros | pendiente | PM-12 | — |
| AUD-28 | Comparar y denominadores | pendiente | PM-12 | — |
| AUD-29 | Novedades y estado local de no consultadas | pendiente | PM-12 | — |
| AUD-30 | Mi espacio, favoritos, seguimiento e historial | pendiente | PM-12 | — |
| AUD-31 | Fallos parciales y recuperación de catálogo | parcial | PM-11 | AUD-27 |
| AUD-32 | PWA, Android físico y lector de pantalla | bloqueada | PM-13 | — |
| AUD-33 | Criterios equivalentes de selección por resultado/tema | parcial | PM-09 | — |
| AUD-34 | Distinguir adscripción, partido y grupo | pendiente | PM-10 | — |
| AUD-35 | Neutralidad, consecuencia y vigencia en resumen | parcial | PM-10 | — |
| AUD-36 | Cobertura por año y clasificación temática | parcial | PM-09 | AUD-10 |
| AUD-37 | Auditar vulnerabilidades declaradas y lockfile | verificada | PM-14 | — |
| AUD-38 | Vigilar exposición y permisos de Actions | parcial | PM-14 | — |
| AUD-39 | Robustez de transferencia en reintentos | parcial | PM-11 | — |
| AUD-40 | Cachés y errores transitorios | parcial | PM-11 | — |
| AUD-41 | Código muerto, transferencia y rendimiento de campo | pendiente | PM-14 | — |
| AUD-42 | Validar coherencia semántica y autorización | corregida | PM-03 | AUD-06 |
| AUD-43 | Detectar altas y alias sin recertificar fichas | corregida | PM-08 | AUD-07 |
| AUD-44 | Detectar publicación y referencias obsoletas | parcial | PM-04 | AUD-02, AUD-42 |
| AUD-45 | Regresiones jurídicas y documentales | pendiente | PM-10 | AUD-15, AUD-17, AUD-18 |
| AUD-46 | Registrar AUD-01 a AUD-48 y enlazar IDs | corregida | PM-03 | — |
| AUD-47 | Mantener reanudación, evidencia y límites | corregida | PM-03 | AUD-46 |
| AUD-48 | Validar y entregar en PR independientes | parcial | PM-02 | AUD-47 |

## Índice de las siete fases de rendimiento

| Fase | Estado de origen | Bloque único |
|---|---|---|
| 1 | Pruebas eficientes (#54), publicada | PM-01 |
| 2 | Caché documental compartida (#54; banco #61), publicada | PM-01 |
| 3 | Cola/diagnóstico de productividad (#92), publicada | PM-01 |
| 4 | Paralelización, pendiente | PM-07 |
| 5 | IA trazable (#92), publicada | PM-01 |
| 6 | Optimización Auditor (#92), publicada | PM-01 |
| 7 | Modo intensivo, propuesta pendiente | PM-06 |

## Validación de este registro

Asignación exhaustiva y exclusiva de 40/40 mejoras, 48/48 controles y 7/7 fases a 15 bloques PM; dependencias PM existentes y acíclicas comprobadas antes de guardar. La asignación no afirma que todos los trabajos estén pendientes ni que el diseño esté implementado. Estados origen: 27 mejoras publicadas, 3 en ejecución, 10 pendientes; AUD 7 verificadas, 7 corregidas, 21 parciales, 8 pendientes, 3 bloqueadas, 2 descartadas. Reconciliación provisional con #99–104 pendientes de integrar. Conservar lista de PR antiguas y registrar decisiones solo al cotejarlas.

Próxima intervención permitida: seleccionar diagnóstico E1 de solo lectura o revalidación PM-02 con autorización expresa; no ejecutar adquisiciones, no integrar, no publicar. Mantener publicación manual del Auditor, coste adicional cero, neutralidad y fuentes oficiales. Este plan no cambia datos, reglas, cuotas ni flujos.


## Actualización 09/12/2026 — puerta PM-01 y reconciliación E1–E5

Control ordinario documentado en [memoria de rendimiento](https://github.com/ivirocker/observatorio-de-derechos/blob/5371f9ca599c3c1757d44f7f1fd4cfaf817481ee/docs/PERFORMANCE_PHASES_1_2.md), [cron 48242721746](https://github.com/ivirocker/observatorio-de-derechos/actions/runs/48242721746): success, base c71197df62598cc9b29e936bdd4b0982b29ddb40, revisión persistida/HTTPS 6a4d9f6703ed0fa0ea9b2655dca5008b6d5e94a0. 72 fichas antes/después, 260→287 registros, 0 fichas automáticas, 83 pendientes en inventario postcron, 156 errores BOE (147 HTTP404/9 formato), 0 originales recuperados, 1183 trabajos pendientes, 101/317 sesiones, 40/40 trabajos Congreso, IA 1 seleccionada/0 extractos. No comparar directamente 64 pendientes del candidato #105 con 83 del cron de main: universos distintos. HTTPS acreditada por Actions. Puerta PM-01 de observación satisfecha; PM-02 requiere revalidación independiente de heads/main y autorización; no se autoriza integración. Diagnóstico estructural: plan-productivity es solo lectura y congress-review solo enriquece actos incluidos; no existe conversión completa de pendientes. Desglose individual aún no acreditado.

### Índice único de propuestas editoriales (subtareas, no nuevos bloques PM)

| ID | Propietario único | Prioridad | Estado | Dependencias específicas |
|---|---|---|---|---|
| E1 | PM-09 | P1 | Pendiente de autorización | Corte PM-01; diagnóstico de solo lectura puede preceder a PM-05/08 |
| E2 | PM-03 | P1 | Pendiente de autorización | E1; compatibilidad #99 y diseño PM-05 antes de implementar |
| E3 | PM-05 | P1 | Pendiente de autorización | E1, E2, diseño PM-05 aprobado; contratos PM-10 |
| E4 | PM-10 | P1 | Pendiente de autorización | E3 para validar borradores; criterios PM-10 definidos antes de E3 |
| E5 | PM-01 | P0 | Pendiente de autorización | E1 para línea base; instrumentación completa coordinada con E2–E4 |

E1: comparar 27 altas de registro y 83 pendientes sin sumar universos; identidad oficial, relevancia, documento exacto, estado jurídico, duplicidad, motivo y elegibilidad. Reutiliza MEJ26/38/40 y AUD20/22/33/36; no repetir adquisición ni Auditor. Aceptación: inventario individual y totales reconciliados, sin inferir datos faltantes.
E2: extender estado operativo existente, no crear segunda cola ni alterar DAILY_AUDIT_STATE o contadores por triaje. Reutilizar fase 3/6 #92, #99, AUD03–09/42/46/47 y PM-08. Aceptación: estado, motivo, evidencia, próxima acción, fecha elegible, reanudación idempotente.
E3: generador determinista de borradores con datos oficiales existentes, clave de acto y expediente, preservar votos intermedios sin presentarlos como desenlace; coordinar modelo PM-05 y #100/#103. IA opcional, no fuente; no repetir planificador #92. Aceptación: borradores reproducibles, sin duplicados, sin publicación ni inferencia jurídica no acreditada.
E4: reutilizar PM-10, #100/#103/#104 y controles AUD12–18/34/35/45; no duplicar cotejos válidos. Bloquear carencias esenciales, advertir complementarias, verificar recuentos, fuentes, estado jurídico, neutralidad y autorización manual Auditor. Aceptación: pruebas positivas y negativas, trazabilidad por campo, revisión separada.
E5: ampliar métricas PM-01 y fase 3/5 #92 sin duplicar MEJ39/AUD21/24; contar propuestas, verificadas, publicadas, exclusiones justificadas, carencias resueltas, originales y enriquecimientos; distinguir registros y fichas, sin objetivo mínimo que fuerce admisiones. Aceptación: conciliación por etapa y comparación de cortes, no medir éxito por velocidad sola.

Orden de subtareas acíclico: E1 → E2 → E3 → E4 → E5 (línea base E5 puede prepararse tras E1); criterios E4 se definen como contrato previo de PM-10, no ejecución E4 ni dependencia circular. PM-05 diseño y PM-03/04 entrega conservan sus puertas originales; excepción solo para diagnóstico E1 de lectura. PM-06 fase 7: decisión favorable condicionada a E1/E2 y diseño E3/E4/E5; no activar hasta demostrar circuito editorial útil y autorizar expresamente. PM-07 fase 4 después de PM-06 y conversión demostrada. Proteger novedades, 40 Congreso/20 BOE, máximo 2 IA y reserva, descansos 7/90 y tres revisiones/90 días, coste adicional cero, política esencial y publicación manual Auditor.

Validación documental: se conservan 15 bloques PM, 40 MEJ, 48 AUD, 7 fases y 12 PR del corte original; E1–E5 tienen propietario único, no reasignan IDs originales. Estados de PR no revalidados en esta intervención. Solo planificación autorizada; no implementación, adquisiciones, auditorías, integración ni publicación. Actualizar exclusivamente esta rama documental.


## E1 — diagnóstico de lectura 09/12/2026 (parcial, no cierre)

Comparación de los siete JSON anuales del registro oficial conservado, base c71197df62598cc9b29e936bdd4b0982b29ddb40 y corte 6a4d9f6703ed0fa0ea9b2655dca5008b6d5e94a0. 260→287 filas, 287 identidades únicas, 27 altas. Reproducción de registerScope y criterio material de productivity.ts en lectura: 67 incluidos, 139 excluidos, 81 pendientes en registro adquirido; 19 altas pendientes y 8 excluidas, 0 incluidas. El universo de 83 pendientes del inventario agregado NO se ha reconciliado: faltan dos identidades respecto al registro anual; no asumir su origen ni equiparar 67 incluidos con 72 fichas. Unión comprobada: 89 identidades (81 pendientes + 8 nuevas excluidas). Ninguno de los 81 tiene publicationExcerpt o initiativeObject+initiativeUrl sin subsection según criterio de productividad; esto no prueba ausencia de documentos en otros archivos ni imposibilidad de borrador. No se ha cotejado íntegramente evidencia jurídica ni descansos individuales; no declarar admisiones verificadas.

Identidades compactas (prefijo congreso-, legislatura-fecha-sesión-voto):
- Nuevas excluidas por regla vigente: 14-20200227-s13-v2; 14-20210204-s73-v3; 14-20220203-s149-v18/v19; 15-20250212-s91-v1; 15-20260909-s195-v2; 15-20260723-s193-v7/v9. Cinco mociones/PNL y tres trámites posteriores de RDL.
- Nuevas pendientes: 14-20200227-s13-v3 (OTAN); 15-20240130-s18-v3/v4/v5 (amnistía, texto exacto); 15-20250211-s90-v1/v2 (empleo público y violencia sanitaria); 15-20260910-s196-v18/v19/v20/v21 (aguas, información clasificada, cuentas públicas, subcomisión); 15-20260909-s195-v1 (RDL incendios); 15-20260723-s193-v1/v2/v3/v4/v10 (Reglamento Congreso), v5 (AP-9), v6 (RDL crisis Oriente Medio), v8 (RDL jubilación parcial). Priorizar RDL incendios/jubilación/crisis y propuestas empleo público/sanidad para cotejo material; no certificar efectos. Examinar exclusión de actos institucionales sin efecto directo.
- Pendientes previas (62): 14-20200225-s11-v1; 14-20200211-s6-v9; 14-20210202-s71-v1; 14-20210128-s70-v3/v11/v12/v13/v14; 14-20220201-s147-v1; 14-20230518-s262-v3/v5/v8/v9/v10/v11/v12; 14-20230216-s236-v1/v2/v3; 14-20230207-s231-v1; 15-20240130-s18-v2; 15-20240116-s16-v1; 15-20240110-s15-v4/v5/v6/v7; 15-20250122-s89-v2/v3/v5; 15-20260916-s198-v19/v22/v25/v26/v27/v28/v29/v30/v31/v32/v33/v34/v35/v36/v40/v42/v46/v47/v48/v49/v50/v51/v54/v55/v56/v57/v58; 15-20260915-s197-v1; 15-20260910-s196-v1/v2/v15/v17; 15-20260212-s159-v2. Agrupar documentalmente discapacidad (26 enmiendas y un dictamen), cliente financiero (7), amnistía y otras enmiendas por expediente sin fusionar actos. Priorizar también art.49 Constitución y RDL 11/2024. Mantener aplazamientos; no abrir fuentes externas.

E1 permanece parcial: siguiente lectura localizar inventario agregado y dos pendientes no conciliadas, contrastar evidencia local adicional y fechas elegibles por identidad; no ejecutar E2 ni otras fases. Sin adquisición, auditoría, cambios de datos/código, integración o publicación. Solo registro maestro.

### E1 — segunda lectura de evidencia y elegibilidad (09/12)
Cruce del inventario compacto anterior con DAILY_AUDIT_STATE y acquisition.json del corte 6a4d9f6. No se ha localizado fuente enumerada del agregado 83; diferencia de dos sigue sin acreditar y no se presume que sean candidatos distintos. El histórico contiene 32 trabajos de detalle y dos publicaciones parlamentarias; detalle conserva principalmente localizadores, no texto íntegro. Resultado individual (JSON compacto; null significa sin estado/fecha registrada en campos consultados, no permiso de adquisición):
```json
[{"id":"congreso-14-20200227-s13-v3","dossier":"110/000002","links":5,"detail":true,"detailKeys":[["publications","address"]],"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-15-20240130-s18-v3","dossier":null,"links":0,"detail":false,"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-15-20240130-s18-v4","dossier":null,"links":0,"detail":false,"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-15-20240130-s18-v5","dossier":null,"links":0,"detail":false,"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-15-20250211-s90-v1","dossier":"125/000008","links":5,"detail":true,"detailKeys":[["publications","address"]],"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-15-20250211-s90-v2","dossier":"122/000141","links":3,"detail":true,"detailKeys":[["publications","address"]],"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-15-20260910-s196-v18","dossier":"110/000079","links":0,"detail":false,"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-15-20260910-s196-v19","dossier":"110/000080","links":0,"detail":false,"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-15-20260910-s196-v20","dossier":"250/000008","links":0,"detail":false,"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-15-20260910-s196-v21","dossier":"158/000024","links":0,"detail":false,"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-15-20260909-s195-v1","dossier":"130/000051","links":0,"detail":false,"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-15-20260723-s193-v1","dossier":null,"links":0,"detail":false,"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-15-20260723-s193-v2","dossier":null,"links":0,"detail":false,"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-15-20260723-s193-v3","dossier":null,"links":0,"detail":false,"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-15-20260723-s193-v4","dossier":null,"links":0,"detail":false,"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-15-20260723-s193-v10","dossier":null,"links":0,"detail":false,"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-14-20200225-s11-v1","dossier":"122/000022","links":7,"detail":true,"detailKeys":[["publications","address"]],"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-14-20200211-s6-v9","dossier":"127/000001","links":0,"detail":false,"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-14-20210202-s71-v1","dossier":"125/000006","links":6,"detail":true,"detailKeys":[["publications","address"]],"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-14-20210128-s70-v3","dossier":"130/000040","links":2,"detail":true,"detailKeys":[["publications","address"]],"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-14-20210128-s70-v11","dossier":null,"links":0,"detail":false,"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-14-20210128-s70-v12","dossier":null,"links":0,"detail":false,"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-14-20210128-s70-v13","dossier":null,"links":0,"detail":false,"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-14-20210128-s70-v14","dossier":null,"links":0,"detail":false,"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-14-20220201-s147-v1","dossier":"125/000013","links":0,"detail":false,"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-14-20230518-s262-v3","dossier":null,"links":0,"detail":false,"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-14-20230518-s262-v5","dossier":null,"links":0,"detail":false,"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-14-20230518-s262-v8","dossier":null,"links":0,"detail":false,"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-14-20230518-s262-v9","dossier":null,"links":0,"detail":false,"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-14-20230518-s262-v10","dossier":null,"links":0,"detail":false,"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-14-20230518-s262-v11","dossier":null,"links":0,"detail":false,"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-14-20230518-s262-v12","dossier":null,"links":0,"detail":false,"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-14-20230216-s236-v1","dossier":null,"links":0,"detail":false,"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-14-20230216-s236-v2","dossier":null,"links":0,"detail":false,"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-14-20230216-s236-v3","dossier":null,"links":0,"detail":false,"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-14-20230207-s231-v1","dossier":"125/000018","links":5,"detail":true,"detailKeys":[["publications","address"]],"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-15-20240130-s18-v2","dossier":null,"links":0,"detail":false,"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-15-20240116-s16-v1","dossier":"100/000001","links":9,"detail":true,"detailKeys":[["publications","address"]],"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-15-20240110-s15-v4","dossier":"130/000003","links":2,"detail":true,"detailKeys":[["publications","address"]],"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-15-20240110-s15-v5","dossier":"430/000002","links":3,"detail":true,"detailKeys":[["publications","address"]],"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-15-20240110-s15-v6","dossier":"430/000001","links":3,"detail":true,"detailKeys":[["publications","address"]],"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-15-20240110-s15-v7","dossier":null,"links":0,"detail":false,"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-15-20250122-s89-v2","dossier":"130/000013","links":2,"detail":true,"detailKeys":[["publications","address"]],"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-15-20250122-s89-v3","dossier":"130/000014","links":2,"detail":true,"detailKeys":[["publications","address"]],"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-15-20250122-s89-v5","dossier":"240/000001","links":1,"detail":true,"detailKeys":[["publications","address"]],"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-15-20260916-s198-v19","dossier":null,"links":0,"detail":false,"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-15-20260916-s198-v22","dossier":null,"links":0,"detail":false,"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-15-20260916-s198-v25","dossier":null,"links":0,"detail":false,"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-15-20260916-s198-v26","dossier":null,"links":0,"detail":false,"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-15-20260916-s198-v27","dossier":null,"links":0,"detail":false,"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-15-20260916-s198-v28","dossier":null,"links":0,"detail":false,"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-15-20260916-s198-v29","dossier":null,"links":0,"detail":false,"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-15-20260916-s198-v30","dossier":null,"links":0,"detail":false,"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-15-20260916-s198-v31","dossier":null,"links":0,"detail":false,"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-15-20260916-s198-v32","dossier":null,"links":0,"detail":false,"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-15-20260916-s198-v33","dossier":null,"links":0,"detail":false,"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-15-20260916-s198-v34","dossier":null,"links":0,"detail":false,"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-15-20260916-s198-v35","dossier":null,"links":0,"detail":false,"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-15-20260916-s198-v36","dossier":null,"links":0,"detail":false,"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-15-20260916-s198-v40","dossier":null,"links":0,"detail":false,"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-15-20260916-s198-v42","dossier":null,"links":0,"detail":false,"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-15-20260916-s198-v46","dossier":null,"links":0,"detail":false,"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-15-20260916-s198-v47","dossier":null,"links":0,"detail":false,"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-15-20260916-s198-v48","dossier":null,"links":0,"detail":false,"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-15-20260916-s198-v49","dossier":null,"links":0,"detail":false,"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-15-20260916-s198-v50","dossier":null,"links":0,"detail":false,"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-15-20260916-s198-v51","dossier":null,"links":0,"detail":false,"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-15-20260916-s198-v54","dossier":null,"links":0,"detail":false,"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-15-20260916-s198-v55","dossier":null,"links":0,"detail":false,"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-15-20260916-s198-v56","dossier":null,"links":0,"detail":false,"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-15-20260916-s198-v57","dossier":null,"links":0,"detail":false,"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-15-20260916-s198-v58","dossier":null,"links":0,"detail":false,"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-15-20260915-s197-v1","dossier":"122/000012","links":0,"detail":false,"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-15-20260910-s196-v1","dossier":null,"links":0,"detail":false,"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-15-20260910-s196-v2","dossier":null,"links":0,"detail":false,"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-15-20260910-s196-v15","dossier":"122/000229","links":0,"detail":false,"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-15-20260910-s196-v17","dossier":"110/000078","links":0,"detail":false,"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false},{"id":"congreso-15-20260212-s159-v2","dossier":null,"links":0,"detail":false,"voteJob":true,"deferral":null,"review":null,"jobRetry":null,"active":false}]
```
No se han consultado fuentes oficiales nuevas ni ejecutado auditorías. E1 sigue parcial hasta reconciliar agregado y verificar evidencia jurídica/identidad de publicaciones. No avanzar automáticamente a E2. 
