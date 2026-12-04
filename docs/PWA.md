# Instalar y usar el Observatorio sin conexión

Abre el Observatorio por HTTPS desde la URL pública confirmada en el [informe de entrega](../INFORME_FINAL.md). La vista previa de `npm.cmd run preview:pages` en `127.0.0.1` también admite Service Workers e instalación de prueba en el equipo que la sirve.

- **Android.** En Chrome, toca **Instalar Observatorio** si aparece. También puedes abrir el menú de Chrome y seleccionar la opción de instalación o de añadir a la pantalla de inicio. El nombre de la opción depende del navegador y del dispositivo.
- **Windows.** En Chrome o Edge, usa **Instalar Observatorio** o el icono de instalación de la barra de direcciones. La app se abre en una ventana propia. El navegador permite retirarla desde la gestión de aplicaciones.
- Abre la lista de votaciones una vez con conexión y espera a que aparezcan las fichas. Después puedes consultar las votaciones, los recuentos, el contexto legislativo y las referencias guardadas sin red. La apertura de fuentes externas y los registros editoriales de cortes anteriores requieren conexión.

Consulta [los requisitos de instalación](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Guides/Making_PWAs_installable), [Chrome para Android](https://support.google.com/chrome/answer/9658361?co=GENIE.Platform%3DAndroid) y [Microsoft Edge para Windows](https://learn.microsoft.com/en-us/microsoft-edge/progressive-web-apps/ux).

## Qué conserva el navegador

El Service Worker guarda la portada, el manifiesto, los iconos, el código, los estilos y las tipografías de cada compilación. Usa el prefijo del sitio de Pages como ámbito. El manifiesto declara la identidad `/observatorio-de-derechos/` para distinguir el Observatorio de otros sitios del mismo dominio. El proceso de instalación descarga la nueva compilación de forma íntegra. Si hay una sesión abierta, el aviso **Nueva versión disponible** permite recargar con esa compilación. Al activarla se retiran los recursos de compilaciones anteriores. Con la aplicación cerrada, el navegador puede activar una actualización listada como pendiente. [Identificador del manifiesto](https://developer.mozilla.org/en-US/docs/Web/Progressive_web_apps/Manifest/Reference/id)

La caché de cada revisión incluye ambas variantes del logotipo y todos los recursos de `brand/`. Puedes cambiar de tema sin conexión tras la primera instalación. El manifiesto ofrece el acceso directo **Votaciones del Congreso** con el símbolo oficial. Android dispone de un icono adaptable y Safari de un icono de inicio de 180 px. El navegador o el lanzador controla cuándo actualiza el icono de una instalación existente. Si lo conserva tras actualizar el sitio, quita el acceso directo y vuelve a instalarlo. [Sistema de diseño](DESIGN_SYSTEM.md#logotipo-oficial)

El catálogo sigue una estrategia de red primero. Cada inicio en línea, cada reconexión y la comprobación periódica con la app visible descargan el manifiesto del corte y los archivos versionados que falten o cuya huella haya cambiado. Los fragmentos conservados vuelven a verificarse antes de reutilizarlos. La copia de IndexedDB solo cambia tras validar el conjunto completo de archivos y sus relaciones. Una descarga parcial conserva la copia anterior. La aplicación muestra por separado la fecha de sincronización en el dispositivo y la fecha de revisión jurídica del corte. El aviso sin conexión o por fallo de catálogo identifica la copia guardada.

La copia es válida durante **siete días** desde la última descarga completa confirmada. Al caducar deja de mostrarse y se retira al comprobarla. Una nueva consulta correcta confirma cuál es el corte publicado. La fecha de revisión jurídica conserva la del corte. Si el navegador bloquea el almacenamiento, el catálogo informa que la copia offline no pudo guardarse. Si el navegador borra los datos, vuelve a abrir el catálogo en línea para recuperarlos. Un retroceso del reloj anterior a la fecha guardada invalida la copia.

El Service Worker se revisa al recuperar la conexión, al regresar a la pestaña y cada hora mientras está visible. El catálogo jurídico consulta el corte vigente al abrir, al recuperar la red y cada hora con la aplicación visible. El inventario parlamentario valida su propia copia cuando se abre la aplicación o se recupera la red. Cada fuente puede aportar sus votaciones si la otra queda temporalmente indisponible.

## Verificación y mantenimiento

Ejecuta `npm.cmd run test:e2e`. Las [pruebas de PWA](../tests/e2e/pwa.spec.ts) cargan el artefacto de Pages, comprueban el manifiesto en Chromium con perfil móvil, desconectan la red, fuerzan un corte incompleto y hacen avanzar el reloj hasta la caducidad. Un servidor aislado entrega una segunda versión del Service Worker para comprobar aviso, activación y retirada de la caché antigua. Usa `npm.cmd run deploy:prepare` para reproducir los archivos antes de la vista previa.

La comprobación local en Chrome para Windows instaló la aplicación en un perfil temporal, abrió una ventana autónoma y recargó una ficha sin conexión. Sobre el sitio público HTTPS se verificaron el manifiesto instalable, la recarga sin red y la reconexión con el perfil Pixel 7 de Chromium. [Verificación de publicación](../GITHUB_MIGRATION_REPORT.md)

Para verificar un dispositivo Android, instala el sitio HTTPS desde Chrome, abre una ficha, activa el modo avión y vuelve a abrir la PWA. Comprueba el aviso, el corte y su fecha. Restablece la conexión y comprueba la sincronización. En Windows repite el recorrido desde una ventana instalada de Chrome o Edge. La [ficha de publicación](../GITHUB_MIGRATION_REPORT.md) y el [estado](PROJECT_STATUS.md) indican dónde se ha completado cada prueba.
