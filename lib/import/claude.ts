const MODEL = process.env.ANTHROPIC_MODEL || 'claude-haiku-5-5';

export async function askClaudeJson<T = any>(system: string, user: string, maxTokens = 1500): Promise<T> {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) throw new Error('ANTHROPIC_API_KEY is not set');
  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: { 'x-api-key': key, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
    body: JSON.stringify({ model: MODEL, max_tokens: maxTokens, system, messages: [{ role: 'user', content: user }] }),
  });
  if (!res.ok) throw new Error(`Anthropic ${res.status}: ${(await res.text()).slice(0, 300)}`);
  const data = await res.json();
  // Take the first text block (the reply can start with a non-text block)
  const text: string = (data.content || []).find((b: any) => b?.type === 'text')?.text || '';
  const a = text.indexOf('{');
  const b = text.lastIndexOf('}');
  if (a < 0 || b < a) {
    throw new Error(`No JSON in model reply (stop: ${data.stop_reason}, blocks: ${(data.content || []).map((x: any) => x?.type).join(',') || 'none'}): ${text.slice(0, 200)}`);
  }
  try {
    return JSON.parse(text.slice(a, b + 1)) as T;
  } catch {
    throw new Error(`Model reply was not valid JSON (stop: ${data.stop_reason}${data.stop_reason === 'max_tokens' ? ', reply was cut off' : ''}): ${text.slice(0, 200)}`);
  }
}
