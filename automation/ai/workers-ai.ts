type Environment = Readonly<Record<string, string | undefined>>;

export function workersAiStatus(env: Environment): 'sin configurar' | 'configuración incompleta' | 'configuración presente' {
  const keys = ['CLOUDFLARE_ACCOUNT_ID', 'CLOUDFLARE_API_TOKEN', 'CLOUDFLARE_AI_MODEL'];
  const present = keys.filter((key) => env[key]?.trim()).length;
  if (present === 0) return 'sin configurar';
  if (present === keys.length) return 'configuración presente';
  return 'configuración incompleta';
}
