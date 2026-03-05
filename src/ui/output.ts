import { marked } from 'marked';
import DOMPurify from 'dompurify';
import { uiStore } from '../state';

export interface OutputElements {
  container: HTMLElement;
  thinkingBlock: HTMLElement;
  thinkingContent: HTMLElement;
  thinkingLabel: HTMLElement;
  responseBlock: HTMLElement;
  errorBlock: HTMLElement;
}

export function createOutput(): OutputElements {
  const container = document.createElement('div');
  container.style.cssText = `
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 0;
    overflow-y: auto;
    font-family: var(--font-body);
    font-size: 15px;
    line-height: 1.7;
  `;

  // Thinking block
  const thinkingBlock = document.createElement('div');
  thinkingBlock.style.cssText = `
    border-left: 2px solid var(--thinking-border);
    margin-bottom: 16px;
    display: none;
  `;

  const thinkingHeader = document.createElement('div');
  thinkingHeader.style.cssText = `
    display: flex;
    align-items: center;
    gap: 6px;
    padding: 8px 12px;
    cursor: pointer;
    user-select: none;
  `;

  const chevron = document.createElement('span');
  chevron.textContent = '\u25B6';
  chevron.style.cssText = `
    font-size: 10px;
    color: var(--text-secondary);
    transition: transform 0.2s;
    display: inline-block;
  `;

  const thinkingLabel = document.createElement('span');
  thinkingLabel.textContent = 'Thinking...';
  thinkingLabel.style.cssText = `
    font-family: var(--font-ui);
    font-size: 12px;
    color: var(--text-secondary);
    font-weight: 500;
  `;

  thinkingHeader.appendChild(chevron);
  thinkingHeader.appendChild(thinkingLabel);

  const thinkingContent = document.createElement('div');
  thinkingContent.style.cssText = `
    padding: 0 12px 12px;
    color: var(--text-secondary);
    font-style: italic;
    font-size: 14px;
    line-height: 1.6;
    max-height: 0;
    overflow: hidden;
    transition: max-height 0.3s ease;
    white-space: pre-wrap;
  `;

  // Toggle thinking
  thinkingHeader.addEventListener('click', () => {
    const expanded = !uiStore.get().thinkingExpanded;
    uiStore.update({ thinkingExpanded: expanded });
    chevron.style.transform = expanded ? 'rotate(90deg)' : 'rotate(0deg)';
    thinkingContent.style.maxHeight = expanded ? `${thinkingContent.scrollHeight}px` : '0';
  });

  thinkingBlock.appendChild(thinkingHeader);
  thinkingBlock.appendChild(thinkingContent);

  // Response block
  const responseBlock = document.createElement('div');
  responseBlock.className = 'response-content';
  responseBlock.style.cssText = `
    color: var(--text-primary);
    word-wrap: break-word;
  `;

  // Error block
  const errorBlock = document.createElement('div');
  errorBlock.style.cssText = `
    color: #cc6666;
    font-family: var(--font-ui);
    font-size: 13px;
    padding: 12px;
    background: rgba(204, 102, 102, 0.08);
    border-radius: 6px;
    display: none;
  `;

  container.appendChild(thinkingBlock);
  container.appendChild(responseBlock);
  container.appendChild(errorBlock);

  return { container, thinkingBlock, thinkingContent, thinkingLabel, responseBlock, errorBlock };
}

export function clearOutput(elements: OutputElements): void {
  elements.thinkingBlock.style.display = 'none';
  elements.thinkingContent.textContent = '';
  elements.thinkingContent.style.maxHeight = '0';
  elements.thinkingLabel.textContent = 'Thinking...';
  elements.responseBlock.textContent = '';
  elements.errorBlock.style.display = 'none';
  elements.errorBlock.textContent = '';
  uiStore.update({ thinkingExpanded: false });
}

let thinkingRaw = '';
let responseRaw = '';
let thinkingStartTime = 0;

export function resetOutputBuffers(): void {
  thinkingRaw = '';
  responseRaw = '';
  thinkingStartTime = 0;
}

export function appendThinking(elements: OutputElements, token: string): void {
  if (!thinkingStartTime) thinkingStartTime = Date.now();

  elements.thinkingBlock.style.display = 'block';
  thinkingRaw += token;
  elements.thinkingContent.textContent = thinkingRaw;

  // Auto-expand while thinking
  if (!uiStore.get().thinkingExpanded) {
    uiStore.update({ thinkingExpanded: true });
    const chevron = elements.thinkingBlock.querySelector('span');
    if (chevron) (chevron as HTMLElement).style.transform = 'rotate(90deg)';
  }
  elements.thinkingContent.style.maxHeight = `${elements.thinkingContent.scrollHeight + 100}px`;
}

export function appendContent(elements: OutputElements, token: string): void {
  // Auto-collapse thinking when content starts
  if (thinkingRaw && uiStore.get().thinkingExpanded && responseRaw === '') {
    uiStore.update({ thinkingExpanded: false });
    const chevron = elements.thinkingBlock.querySelector('span');
    if (chevron) (chevron as HTMLElement).style.transform = 'rotate(0deg)';
    elements.thinkingContent.style.maxHeight = '0';

    // Update label with elapsed time
    if (thinkingStartTime) {
      const elapsed = ((Date.now() - thinkingStartTime) / 1000).toFixed(1);
      elements.thinkingLabel.textContent = `Thought for ${elapsed}s`;
    }
  }

  responseRaw += token;
  // Render markdown with DOMPurify sanitization
  const rawHtml = marked.parse(responseRaw, { async: false }) as string;
  const sanitizedHtml = DOMPurify.sanitize(rawHtml);
  elements.responseBlock.textContent = '';
  elements.responseBlock.insertAdjacentHTML('afterbegin', sanitizedHtml);
}

export function showError(elements: OutputElements, message: string): void {
  elements.errorBlock.style.display = 'block';
  elements.errorBlock.textContent = message;
}
