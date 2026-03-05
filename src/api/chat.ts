import type { GenerateOptions, TimingStats } from './client';
import { buildParamBody, processSSEStream } from './client';

export async function generateChat(options: GenerateOptions): Promise<void> {
  const { system, task, params, serverUrl, modelId, signal, onThinking, onContent, onStats, onDone, onError } = options;

  const body = {
    model: modelId || 'default',
    messages: [
      ...(system ? [{ role: 'system' as const, content: system }] : []),
      { role: 'user' as const, content: task },
    ],
    stream: true,
    reasoning_format: 'deepseek',
    ...buildParamBody(params),
  };

  try {
    const response = await fetch(`${serverUrl}/v1/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal,
    });

    if (!response.ok) {
      const text = await response.text().catch(() => '');
      onError(new Error(`Server error ${response.status}: ${text}`));
      return;
    }

    await processSSEStream(
      response,
      (parsed) => {
        const choices = parsed.choices as Array<Record<string, unknown>> | undefined;
        if (!choices?.[0]) return;

        const delta = choices[0].delta as Record<string, string> | undefined;
        if (delta?.reasoning_content) {
          onThinking(delta.reasoning_content);
        }
        if (delta?.content) {
          onContent(delta.content);
        }

        // Check for timings in final chunk
        const timings = parsed.timings as TimingStats | undefined;
        if (timings) {
          onStats(timings);
        }
      },
      onDone,
      onError,
    );
  } catch (err) {
    if ((err as Error).name === 'AbortError') {
      onDone();
    } else {
      onError(err as Error);
    }
  }
}
