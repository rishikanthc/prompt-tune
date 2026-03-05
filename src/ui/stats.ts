import type { TimingStats } from '../api/client';

export interface StatsElements {
  container: HTMLElement;
}

export function createStats(): StatsElements {
  const container = document.createElement('div');
  container.style.cssText = `
    font-family: var(--font-ui);
    font-size: 12px;
    color: var(--text-secondary);
    padding: 10px 0 0;
    border-top: 1px solid var(--border);
    margin-top: auto;
    display: flex;
    gap: 16px;
    flex-shrink: 0;
  `;

  return { container };
}

export function updateStats(elements: StatsElements, stats: TimingStats): void {
  const pp = stats.prompt_per_second?.toFixed(1) ?? '\u2014';
  const gp = stats.predicted_per_second?.toFixed(1) ?? '\u2014';
  const promptN = stats.prompt_n ?? 0;
  const predN = stats.predicted_n ?? 0;

  elements.container.textContent = '';

  const promptSpan = document.createElement('span');
  const promptLabel = document.createTextNode('Prompt: ');
  const promptStrong = document.createElement('strong');
  promptStrong.textContent = `${pp}`;
  const promptSuffix = document.createTextNode(` tok/s (${promptN} tokens)`);
  promptSpan.appendChild(promptLabel);
  promptSpan.appendChild(promptStrong);
  promptSpan.appendChild(promptSuffix);

  const genSpan = document.createElement('span');
  const genLabel = document.createTextNode('Generation: ');
  const genStrong = document.createElement('strong');
  genStrong.textContent = `${gp}`;
  const genSuffix = document.createTextNode(` tok/s (${predN} tokens)`);
  genSpan.appendChild(genLabel);
  genSpan.appendChild(genStrong);
  genSpan.appendChild(genSuffix);

  elements.container.appendChild(promptSpan);
  elements.container.appendChild(genSpan);
}

export function clearStats(elements: StatsElements): void {
  elements.container.textContent = '';
}
