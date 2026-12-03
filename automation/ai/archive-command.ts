import { writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { archivePublicKey, boundedRead, editorialPayload, maxArchiveBytes, openEditorial, sealEditorial } from './archive.ts';

const drafts = fileURLToPath(new URL('../../local/ai/drafts/', import.meta.url));
const [operation, input, second, output, ...extra] = process.argv.slice(2);

try {
  if (operation === 'check-key' && !input) {
    archivePublicKey(process.env.OBSERVATORIO_AI_ARCHIVE_PUBLIC_KEY ?? '');
  } else if (operation === 'seal' && input && second && !output) {
    const key = archivePublicKey(process.env.OBSERVATORIO_AI_ARCHIVE_PUBLIC_KEY ?? '');
    const payload = await editorialPayload(JSON.parse(await boundedRead(input, 32 * 1024)), drafts);
    if (payload) await writeFile(second, JSON.stringify(sealEditorial(payload, key)), { flag: 'wx', mode: 0o600 });
  } else if (operation === 'open' && input && second && output && !extra.length) {
    const raw: unknown = JSON.parse(await boundedRead(input, maxArchiveBytes));
    const contents = openEditorial(raw, await boundedRead(second, 16 * 1024), process.env.OBSERVATORIO_AI_ARCHIVE_PASSPHRASE);
    await writeFile(output, JSON.stringify(contents, null, 2) + '\n', { flag: 'wx', mode: 0o600 });
  } else {
    throw new Error('Operación o argumentos inválidos.');
  }
} catch {
  console.error('Falló el archivo editorial. Comprueba el formato, la clave y la disponibilidad de los archivos.');
  process.exitCode = 1;
}
