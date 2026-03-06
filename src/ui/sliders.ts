import { paramStore, DEFAULT_PARAMS, type ParamState } from '../state';

interface SliderConfig {
  key: keyof ParamState;
  label: string;
  min: number;
  max: number;
  step: number;
}

const SLIDER_CONFIGS: SliderConfig[] = [
  { key: 'temperature', label: 'Temperature', min: 0, max: 2, step: 0.05 },
  { key: 'top_p', label: 'Top-P', min: 0, max: 1, step: 0.01 },
  { key: 'min_p', label: 'Min-P', min: 0, max: 1, step: 0.01 },
  { key: 'top_k', label: 'Top-K', min: 0, max: 200, step: 1 },
  { key: 'repeat_last_n', label: 'Repeat Last N', min: 0, max: 2048, step: 1 },
  { key: 'frequency_penalty', label: 'Frequency Penalty', min: 0, max: 2, step: 0.05 },
  { key: 'presence_penalty', label: 'Presence Penalty', min: 0, max: 2, step: 0.05 },
  { key: 'repeat_penalty', label: 'Repeat Penalty', min: 0, max: 2, step: 0.05 },
  { key: 'dry_multiplier', label: 'DRY Multiplier', min: 0, max: 2, step: 0.05 },
  { key: 'dry_base', label: 'DRY Base', min: 1, max: 3, step: 0.05 },
  { key: 'dry_allowed_length', label: 'DRY Allowed Length', min: 0, max: 10, step: 1 },
];

function createSliderRow(config: SliderConfig): HTMLElement {
  const row = document.createElement('div');
  row.style.cssText = `
    display: flex;
    align-items: center;
    gap: 8px;
  `;

  const label = document.createElement('span');
  label.textContent = config.label;
  label.style.cssText = `
    font-family: var(--font-ui);
    font-size: 12px;
    font-weight: 400;
    color: var(--text-secondary);
    min-width: 120px;
    white-space: nowrap;
  `;

  const slider = document.createElement('input');
  slider.type = 'range';
  slider.min = String(config.min);
  slider.max = String(config.max);
  slider.step = String(config.step);
  slider.value = String(paramStore.get()[config.key]);
  slider.style.cssText = `flex: 1;`;

  const numberInput = document.createElement('input');
  numberInput.type = 'number';
  numberInput.min = String(config.min);
  numberInput.max = String(config.max);
  numberInput.step = String(config.step);
  numberInput.value = String(paramStore.get()[config.key]);

  // Slider -> store + number
  slider.addEventListener('input', () => {
    const val = parseFloat(slider.value);
    numberInput.value = String(val);
    paramStore.update({ [config.key]: val } as Partial<ParamState>);
  });

  // Number -> store + slider
  numberInput.addEventListener('change', () => {
    let val = parseFloat(numberInput.value);
    if (isNaN(val)) val = config.min;
    val = Math.max(config.min, Math.min(config.max, val));
    numberInput.value = String(val);
    slider.value = String(val);
    paramStore.update({ [config.key]: val } as Partial<ParamState>);
  });

  // Store -> slider + number (external updates, e.g., localStorage restore)
  paramStore.subscribe((state) => {
    const storeVal = String(state[config.key]);
    if (slider.value !== storeVal) slider.value = storeVal;
    if (numberInput.value !== storeVal) numberInput.value = storeVal;
  });

  row.appendChild(label);
  row.appendChild(slider);
  row.appendChild(numberInput);

  return row;
}

export function createSliders(): HTMLElement {
  const container = document.createElement('div');
  container.style.cssText = `
    display: flex;
    flex-direction: column;
    gap: 10px;
  `;

  const headingRow = document.createElement('div');
  headingRow.style.cssText = `
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-bottom: 4px;
    border-bottom: 1px solid var(--border);
  `;

  const heading = document.createElement('div');
  heading.textContent = 'Parameters';
  heading.style.cssText = `
    font-family: var(--font-heading);
    font-size: 11px;
    font-weight: 600;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: var(--text-secondary);
  `;

  const resetBtn = document.createElement('button');
  resetBtn.textContent = 'Reset';
  resetBtn.title = 'Reset to defaults';
  resetBtn.style.cssText = `
    background: transparent;
    color: var(--text-secondary);
    font-family: var(--font-ui);
    font-size: 11px;
    padding: 0;
    border: none;
    cursor: pointer;
    opacity: 0.7;
  `;
  resetBtn.addEventListener('click', () => {
    paramStore.set({ ...DEFAULT_PARAMS });
  });

  headingRow.appendChild(heading);
  headingRow.appendChild(resetBtn);
  container.appendChild(headingRow);

  for (const config of SLIDER_CONFIGS) {
    container.appendChild(createSliderRow(config));
  }

  return container;
}
