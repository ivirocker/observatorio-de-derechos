export function downloadResults(format: 'csv' | 'json', metadata: Record<string, unknown>, rows: Record<string, unknown>[]) {
  // Neutraliza fórmulas al abrir una exportación con una hoja de cálculo.
  const cell = (value: unknown) => {
    const display = typeof value === 'string' ? value : value == null ? '' : JSON.stringify(value);
    const safe = /^[\s\u0000-\u001f]*[=+\-@]|^[\t\r\n]/u.test(display) ? "'" + display : display;
    return '"' + safe.replaceAll('"', '""') + '"';
  };
  const names = [...new Set(rows.flatMap((row) => Object.keys(row)))];
  const fields = [...Object.keys(metadata), ...names];
  const data = format === 'json' ? JSON.stringify({ ...metadata, results: rows }, null, 2) + '\n' :
    '\uFEFF' + [fields.map(cell).join(','), ...rows.map((row) => fields.map((name) =>
      cell(Object.hasOwn(metadata, name) ? metadata[name] : row[name])).join(','))].join('\r\n');
  const url = URL.createObjectURL(new Blob([data], { type: (format === 'json' ? 'application/json' : 'text/csv') + ';charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'observatorio-resultados.' + format;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
