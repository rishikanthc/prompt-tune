import type { ParamState } from '../state';

export interface TimingStats {
  prompt_n: number;
  prompt_per_second: number;
  predicted_n: number;
  predicted_per_second: number;
}

export interface GenerateOptions {
  system: string;
  task: string;
  params: ParamState;
  serverUrl: string;
  modelId: string;
  signal: AbortSignal;
  onThinking: (token: string) => void;
  onContent: (token: string) => void;
  onStats: (stats: TimingStats) => void;
  onDone: () => void;
  onError: (error: Error) => void;
}

export function parseSSELine(line: string): Record<string, unknown> | null {
  if (!line.startsWith('data: ')) return null;
  const data = line.slice(6).trim();
  if (data === '[DONE]') return null;
  try {
    return JSON.parse(data);
  } catch {
    return null;
  }
}

export function buildParamBody(params: ParamState): Record<string, number> {
  return {
    temperature: params.temperature,
    top_p: params.top_p,
    min_p: params.min_p,
    top_k: params.top_k,
    repeat_last_n: params.repeat_last_n,
    frequency_penalty: params.frequency_penalty,
    presence_penalty: params.presence_penalty,
    repeat_penalty: params.repeat_penalty,
    dry_multiplier: params.dry_multiplier,
    dry_base: params.dry_base,
    dry_allowed_length: params.dry_allowed_length,
  };
}

export async function processSSEStream(
  response: Response,
  processChunk: (parsed: Record<string, unknown>) => void,
  onDone: () => void,
  onError: (error: Error) => void,
): Promise<void> {
  const reader = response.body?.getReader();
  if (!reader) {
    onError(new Error('No response body'));
    return;
  }

  const decoder = new TextDecoder();
  let buffer = '';

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;

      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split('\n');
      buffer = lines.pop() ?? '';

      for (const line of lines) {
        const trimmed = line.trim();
        if (!trimmed) continue;
        const parsed = parseSSELine(trimmed);
        if (parsed) processChunk(parsed);
      }
    }

    // Process remaining buffer
    if (buffer.trim()) {
      const parsed = parseSSELine(buffer.trim());
      if (parsed) processChunk(parsed);
    }

    onDone();
  } catch (err) {
    if ((err as Error).name === 'AbortError') {
      onDone();
    } else {
      onError(err as Error);
    }
  }
}

export async function fetchModels(serverUrl: string): Promise<Array<{ id: string; meta?: Record<string, unknown> }>> {
  const response = await fetch(`${serverUrl}/v1/models`);
  if (!response.ok) throw new Error(`Failed to fetch models: ${response.status}`);
  const data = await response.json();
  return data.data ?? [];
}
