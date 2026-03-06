import { settingsStore } from '../state';
import { fetchModels } from '../api/client';

export interface ToolbarElements {
  container: HTMLElement;
  modelSelect: HTMLSelectElement;
  settingsBtn: HTMLButtonElement;
}

export interface ActionButtons {
  container: HTMLElement;
  generateBtn: HTMLButtonElement;
  stopBtn: HTMLButtonElement;
}

export function createToolbar(onSettingsClick: () => void): ToolbarElements {
  const container = document.createElement('div');
  container.style.cssText = `
    display: flex;
    align-items: center;
    gap: 10px;
  `;

  // Model selector
  const modelSelect = document.createElement('select');
  modelSelect.style.cssText = `flex: 1;`;
  const defaultOption = document.createElement('option');
  defaultOption.value = '';
  defaultOption.textContent = 'Select model...';
  modelSelect.appendChild(defaultOption);

  modelSelect.addEventListener('change', () => {
    settingsStore.update({ modelId: modelSelect.value });
  });

  // Refresh button
  const refreshBtn = document.createElement('button');
  refreshBtn.textContent = '\u21BB';
  refreshBtn.title = 'Refresh models';
  refreshBtn.style.cssText = `
    background: transparent;
    color: var(--text-secondary);
    padding: 6px 8px;
    font-size: 16px;
  `;
  refreshBtn.addEventListener('click', () => loadModels(modelSelect));

  // Settings gear
  const settingsBtn = document.createElement('button');
  settingsBtn.textContent = '\u2699';
  settingsBtn.title = 'Settings';
  settingsBtn.style.cssText = `
    background: transparent;
    color: var(--text-secondary);
    padding: 6px 8px;
    font-size: 16px;
  `;
  settingsBtn.addEventListener('click', onSettingsClick);

  container.appendChild(modelSelect);
  container.appendChild(refreshBtn);
  container.appendChild(settingsBtn);

  // Load models on init
  loadModels(modelSelect);

  return { container, modelSelect, settingsBtn };
}

async function loadModels(selectEl: HTMLSelectElement): Promise<void> {
  const { serverUrl } = settingsStore.get();
  const errorOpt = selectEl.options[0];
  errorOpt.textContent = 'Loading...';
  try {
    const models = await fetchModels(serverUrl);
    // Keep the default option, remove the rest
    while (selectEl.options.length > 1) {
      selectEl.remove(1);
    }
    if (models.length === 0) {
      errorOpt.textContent = 'No models found';
      return;
    }
    errorOpt.textContent = 'Select model...';
    for (const model of models) {
      const opt = document.createElement('option');
      opt.value = model.id;
      opt.textContent = model.id;
      selectEl.appendChild(opt);
    }
    // Restore selection
    const currentModelId = settingsStore.get().modelId;
    if (currentModelId) {
      selectEl.value = currentModelId;
    }
  } catch {
    errorOpt.textContent = 'Cannot reach server';
  }
}

export function refreshModelList(selectEl: HTMLSelectElement): void {
  loadModels(selectEl);
}

export function createActionButtons(onGenerate: () => void, onStop: () => void): ActionButtons {
  const container = document.createElement('div');
  container.style.cssText = `
    display: flex;
    gap: 8px;
  `;

  const generateBtn = document.createElement('button');
  generateBtn.textContent = 'Generate';
  generateBtn.style.cssText = `
    flex: 1;
    background: var(--accent);
    color: var(--bg);
    font-weight: 500;
    padding: 10px 16px;
  `;
  generateBtn.addEventListener('click', onGenerate);

  const stopBtn = document.createElement('button');
  stopBtn.textContent = 'Stop';
  stopBtn.style.cssText = `
    flex: 1;
    background: var(--surface);
    color: var(--text-secondary);
    border: 1px solid var(--border);
    padding: 10px 16px;
    display: none;
  `;
  stopBtn.addEventListener('click', onStop);

  container.appendChild(generateBtn);
  container.appendChild(stopBtn);

  return { container, generateBtn, stopBtn };
}
