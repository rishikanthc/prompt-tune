export interface LayoutElements {
  leftPanel: HTMLElement;
  rightPanel: HTMLElement;
}

export function createLayout(root: HTMLElement): LayoutElements {
  root.textContent = '';

  const leftPanel = document.createElement('div');
  leftPanel.className = 'panel panel-left';
  leftPanel.style.cssText = `
    width: 45%;
    min-width: 340px;
    height: 100%;
    overflow-y: auto;
    padding: 20px;
    border-right: 1px solid var(--border);
    display: flex;
    flex-direction: column;
    gap: 16px;
  `;

  const rightPanel = document.createElement('div');
  rightPanel.className = 'panel panel-right';
  rightPanel.style.cssText = `
    flex: 1;
    height: 100%;
    overflow-y: auto;
    padding: 20px;
    display: flex;
    flex-direction: column;
    position: relative;
  `;

  root.appendChild(leftPanel);
  root.appendChild(rightPanel);

  return { leftPanel, rightPanel };
}
