import { promptStore, paramStore, settingsStore, uiStore } from './state';
import { loadState, saveState, debounce } from './storage';
import { createLayout } from './ui/layout';
import { createToolbar, createActionButtons } from './ui/toolbar';
import { createPrompts } from './ui/prompts';
import { createSliders } from './ui/sliders';
import { createOutput, clearOutput, resetOutputBuffers, appendThinking, appendContent, showError } from './ui/output';
import { createStats, updateStats, clearStats } from './ui/stats';
import { createSettingsModal } from './ui/settings';
import { generateChat } from './api/chat';
import { generateCompletion } from './api/completion';
import type { GenerateOptions } from './api/client';

function init(): void {
  // --- Restore persisted state ---
  const saved = loadState();
  if (saved) {
    if (saved.prompts) promptStore.set(saved.prompts);
    if (saved.params) paramStore.set({ ...paramStore.get(), ...saved.params });
    if (saved.settings) {
      const s = saved.settings;
      settingsStore.update({
        serverUrl: s.serverUrl ?? settingsStore.get().serverUrl,
        apiMode: (s.apiMode === 'chat' || s.apiMode === 'completion') ? s.apiMode : settingsStore.get().apiMode,
        modelId: s.modelId ?? settingsStore.get().modelId,
      });
    }
  }

  // --- Build UI ---
  const app = document.getElementById('app');
  if (!app) return;

  const { leftPanel, rightPanel } = createLayout(app);

  // Toolbar
  const toolbar = createToolbar(() => settingsModal.open());
  leftPanel.appendChild(toolbar.container);

  // Prompts
  const prompts = createPrompts();
  leftPanel.appendChild(prompts.container);

  // Action buttons
  let abortController: AbortController | null = null;
  const actionButtons = createActionButtons(handleGenerate, handleStop);
  leftPanel.appendChild(actionButtons.container);

  // Sliders
  const sliders = createSliders();
  leftPanel.appendChild(sliders);

  // Output
  const output = createOutput();
  rightPanel.appendChild(output.container);

  // Stats
  const stats = createStats();
  rightPanel.appendChild(stats.container);

  // Settings modal
  const settingsModal = createSettingsModal(toolbar.modelSelect);

  // --- Auto-persist state ---
  const persist = debounce(() => {
    saveState({
      version: 1,
      prompts: promptStore.get(),
      params: paramStore.get(),
      settings: settingsStore.get(),
    });
  }, 500);

  promptStore.subscribe(persist);
  paramStore.subscribe(persist);
  settingsStore.subscribe(persist);

  // --- Generation state UI sync ---
  uiStore.subscribe((state) => {
    actionButtons.generateBtn.style.display = state.isGenerating ? 'none' : 'block';
    actionButtons.stopBtn.style.display = state.isGenerating ? 'block' : 'none';
    actionButtons.generateBtn.disabled = state.isGenerating;
  });

  // --- Handlers ---
  function handleGenerate(): void {
    const { task } = promptStore.get();
    if (!task.trim()) return;

    clearOutput(output);
    clearStats(stats);
    resetOutputBuffers();
    uiStore.update({ isGenerating: true });

    abortController = new AbortController();

    const options: GenerateOptions = {
      system: promptStore.get().system,
      task,
      params: paramStore.get(),
      serverUrl: settingsStore.get().serverUrl,
      modelId: settingsStore.get().modelId,
      signal: abortController.signal,
      onThinking: (token) => appendThinking(output, token),
      onContent: (token) => appendContent(output, token),
      onStats: (s) => updateStats(stats, s),
      onDone: () => {
        uiStore.update({ isGenerating: false });
        abortController = null;
      },
      onError: (err) => {
        uiStore.update({ isGenerating: false });
        abortController = null;
        if (err.message.includes('Failed to fetch') || err.message.includes('NetworkError')) {
          showError(output, `Cannot connect to server at ${settingsStore.get().serverUrl}. Make sure llama.cpp is running with --cors "*"`);
        } else {
          showError(output, err.message);
        }
      },
    };

    const { apiMode } = settingsStore.get();
    if (apiMode === 'chat') {
      generateChat(options);
    } else {
      generateCompletion(options);
    }
  }

  function handleStop(): void {
    if (abortController) {
      abortController.abort();
      abortController = null;
    }
  }

  // --- Keyboard shortcut: Ctrl/Cmd+Enter to generate ---
  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      if (!uiStore.get().isGenerating) {
        handleGenerate();
      }
    }
  });
}

init();
