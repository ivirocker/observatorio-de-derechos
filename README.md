# Observatorio de Derechos

Memoria de trabajo del proyecto en Git. Abre [AGENTS.md](AGENTS.md) para recuperar el contexto y continuar desde la revisión vigente.

## Recuperar el contexto

En Codex u otro agente con acceso a archivos, abre la carpeta del repositorio. Con el acceso remoto autorizado, también puedes abrir un clon de GitHub. Si usas ChatGPT u otro cliente sin acceso al repositorio, comparte una copia autorizada de la revisión y especifica su identificador de commit. Entrega primero `AGENTS.md` y los documentos que indica para el inicio. Facilita los documentos de la tabla de lectura a medida que la tarea los requiera.

Para iniciar una sesión nueva sin usar un chat anterior, indica al agente que lea `AGENTS.md` y que identifique la revisión, el estado, el próximo paso y las decisiones aplicables antes de actuar.

## Comprobar la memoria

Ejecuta este comando desde la raíz con Git y Python 3.

```sh
python .github/workflows/check_memory.py
```

La comprobación identifica los archivos versionados mediante el índice de Git y lee su contenido en la copia de trabajo. En una modificación local, añade al índice los archivos nuevos después de revisarlos. El [workflow de GitHub Actions](.github/workflows/check-memory.yml) ejecuta la misma comprobación.

## Historial y fuentes

Consulta el [registro de cambios](CHANGELOG.md) para los hitos, el [registro de fuentes](docs/SOURCES.md) para la procedencia y el [archivo de prompts](prompts/README.md) para las instrucciones originales.
