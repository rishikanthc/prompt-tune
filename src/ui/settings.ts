import { settingsStore } from '../state';
import { refreshModelList } from './toolbar';

export function createSettingsModal(modelSelect: HTMLSelectElement): { open: () => void; close: () => void } {
  const overlay = document.createElement('div');
  overlay.style.cssText = `
    position: fixed;
    top: 0; left: 0; right: 0; bottom: 0;
    background: rgba(0, 0, 0, 0.6);
    display: none;
    align-items: center;
    justify-content: center;
    z-index: 1000;
  `;

  const modal = document.createElement('div');
  modal.style.cssText = `
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: 10px;
    padding: 24px;
    min-width: 360px;
    max-width: 440px;
  `;

  const title = document.createElement('h3');
  title.textContent = 'Settings';
  title.style.cssText = `
    font-family: var(--font-heading);
    font-size: 16px;
    font-weight: 600;
    margin-bottom: 20px;
    color: var(--text-primary);
  `;

  // Server URL
  const urlLabel = document.createElement('label');
  urlLabel.textContent = 'Server URL';
  urlLabel.style.cssText = `
    font-family: var(--font-ui);
    font-size: 12px;
    font-weight: 500;
    color: var(--text-secondary);
    display: block;
    margin-bottom: 4px;
  `;

  const urlInput = document.createElement('input');
  urlInput.type = 'text';
  urlInput.value = settingsStore.get().serverUrl;
  urlInput.placeholder = 'http://localhost:8080';
  urlInput.style.cssText = `
    font-family: var(--font-ui);
    font-size: 13px;
    color: var(--text-primary);
    background: var(--bg);
    border: 1px solid var(--border);
    border-radius: 6px;
    padding: 8px 12px;
    width: 100%;
    outline: none;
    margin-bottom: 16px;
  `;

  // API Mode
  const modeLabel = document.createElement('label');
  modeLabel.textContent = 'API Mode';
  modeLabel.style.cssText = urlLabel.style.cssText;

  const modeContainer = document.createElement('div');
  modeContainer.style.cssText = `
    display: flex;
    gap: 0;
    margin-bottom: 20px;
    border: 1px solid var(--border);
    border-radius: 6px;
    overflow: hidden;
  `;

  const chatBtn = document.createElement('button');
  chatBtn.textContent = 'Chat Completions';
  chatBtn.style.cssText = `
    flex: 1;
    padding: 8px;
    font-size: 12px;
    border-radius: 0;
    border: none;
    transition: background 0.2s, color 0.2s;
  `;

  const completionBtn = document.createElement('button');
  completionBtn.textContent = 'Completion';
  completionBtn.style.cssText = chatBtn.style.cssText;

  function updateModeButtons(mode: 'chat' | 'completion'): void {
    chatBtn.style.background = mode === 'chat' ? 'var(--accent)' : 'var(--bg)';
    chatBtn.style.color = mode === 'chat' ? 'var(--bg)' : 'var(--text-secondary)';
    completionBtn.style.background = mode === 'completion' ? 'var(--accent)' : 'var(--bg)';
    completionBtn.style.color = mode === 'completion' ? 'var(--bg)' : 'var(--text-secondary)';
  }

  updateModeButtons(settingsStore.get().apiMode);

  chatBtn.addEventListener('click', () => {
    settingsStore.update({ apiMode: 'chat' });
    updateModeButtons('chat');
  });

  completionBtn.addEventListener('click', () => {
    settingsStore.update({ apiMode: 'completion' });
    updateModeButtons('completion');
  });

  modeContainer.appendChild(chatBtn);
  modeContainer.appendChild(completionBtn);

  // Close button
  const closeBtn = document.createElement('button');
  closeBtn.textContent = 'Done';
  closeBtn.style.cssText = `
    width: 100%;
    padding: 10px;
    background: var(--accent);
    color: var(--bg);
    font-weight: 500;
  `;

  modal.appendChild(title);
  modal.appendChild(urlLabel);
  modal.appendChild(urlInput);
  modal.appendChild(modeLabel);
  modal.appendChild(modeContainer);
  modal.appendChild(closeBtn);
  overlay.appendChild(modal);
  document.body.appendChild(overlay);

  function open(): void {
    urlInput.value = settingsStore.get().serverUrl;
    updateModeButtons(settingsStore.get().apiMode);
    overlay.style.display = 'flex';
  }

  function close(): void {
    // Save URL on close
    const newUrl = urlInput.value.replace(/\/+$/, '');
    if (newUrl !== settingsStore.get().serverUrl) {
      settingsStore.update({ serverUrl: newUrl });
      refreshModelList(modelSelect);
    }
    overlay.style.display = 'none';
  }

  closeBtn.addEventListener('click', close);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) close();
  });

  return { open, close };
}
