import { promptStore } from '../state';

export interface PromptElements {
  container: HTMLElement;
  systemTextarea: HTMLTextAreaElement;
  taskTextarea: HTMLTextAreaElement;
}

function createLabel(text: string): HTMLElement {
  const label = document.createElement('label');
  label.textContent = text;
  label.style.cssText = `
    font-family: var(--font-heading);
    font-size: 11px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--text-secondary);
  `;
  return label;
}

export function createPrompts(): PromptElements {
  const container = document.createElement('div');
  container.style.cssText = `display: flex; flex-direction: column; gap: 12px;`;

  // System prompt
  const sysGroup = document.createElement('div');
  sysGroup.style.cssText = `display: flex; flex-direction: column; gap: 4px;`;
  sysGroup.appendChild(createLabel('System Prompt'));

  const systemTextarea = document.createElement('textarea');
  systemTextarea.placeholder = 'You are a helpful assistant...';
  systemTextarea.rows = 3;
  systemTextarea.value = promptStore.get().system;
  systemTextarea.addEventListener('input', () => {
    promptStore.update({ system: systemTextarea.value });
  });
  sysGroup.appendChild(systemTextarea);

  // Task prompt
  const taskGroup = document.createElement('div');
  taskGroup.style.cssText = `display: flex; flex-direction: column; gap: 4px;`;
  taskGroup.appendChild(createLabel('Task Prompt'));

  const taskTextarea = document.createElement('textarea');
  taskTextarea.placeholder = 'Enter your prompt here...';
  taskTextarea.rows = 6;
  taskTextarea.value = promptStore.get().task;
  taskTextarea.addEventListener('input', () => {
    promptStore.update({ task: taskTextarea.value });
  });
  taskGroup.appendChild(taskTextarea);

  container.appendChild(sysGroup);
  container.appendChild(taskGroup);

  // Sync from store (e.g., when restored from localStorage)
  promptStore.subscribe((state) => {
    if (systemTextarea.value !== state.system) systemTextarea.value = state.system;
    if (taskTextarea.value !== state.task) taskTextarea.value = state.task;
  });

  return { container, systemTextarea, taskTextarea };
}
