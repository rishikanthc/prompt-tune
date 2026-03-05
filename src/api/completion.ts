import type { GenerateOptions, TimingStats } from './client';
import { buildParamBody, processSSEStream } from './client';

export async function generateCompletion(options: GenerateOptions): Promise<void> {
  const { system, task, params, serverUrl, signal, onThinking, onContent, onStats, onDone, onError } = options;

  const prompt = system ? `${system}\n\n${task}` : task;

  const body = {
    prompt,
    stream: true,
    ...buildParamBody(params),
  };

  let inThinkBlock = false;
  let thinkBuffer = '';

  try {
    const response = await fetch(`${serverUrl}/completion`, {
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
        const content = parsed.content as string | undefined;
        const stop = parsed.stop as boolean | undefined;

        if (content) {
          // Parse <think>...</think> tags from stream
          thinkBuffer += content;

          while (thinkBuffer.length > 0) {
            if (!inThinkBlock) {
              const thinkStart = thinkBuffer.indexOf('<think>');
              if (thinkStart === -1) {
                // No think tag — emit all as content
                onContent(thinkBuffer);
                thinkBuffer = '';
              } else if (thinkStart > 0) {
                // Content before think tag
                onContent(thinkBuffer.slice(0, thinkStart));
                thinkBuffer = thinkBuffer.slice(thinkStart);
              } else {
                // Starts with <think>
                thinkBuffer = thinkBuffer.slice(7); // remove '<think>'
                inThinkBlock = true;
              }
            } else {
              const thinkEnd = thinkBuffer.indexOf('</think>');
              if (thinkEnd === -1) {
                // Still inside think block — emit all as thinking
                onThinking(thinkBuffer);
                thinkBuffer = '';
              } else {
                // Found end of think block
                onThinking(thinkBuffer.slice(0, thinkEnd));
                thinkBuffer = thinkBuffer.slice(thinkEnd + 8); // remove '</think>'
                inThinkBlock = false;
              }
            }
          }
        }

        if (stop) {
          const timings = parsed.timings as TimingStats | undefined;
          if (timings) {
            onStats(timings);
          }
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
