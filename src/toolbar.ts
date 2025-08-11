import type { Controller, ToolbarButton, ToolbarOptions } from './types';
import { mountLight } from './light';
import { mountShadow } from './shadow';
import { hotkeys } from './hotkeys';

const defaultStyles = `
.toolbar-button {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 12px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font: inherit;
  background: transparent;
  transition: background-color 0.2s;
}

.toolbar-button:hover {
  background-color: rgba(0, 0, 0, 0.05);
}

.toolbar-button:active {
  background-color: rgba(0, 0, 0, 0.1);
}

.toolbar-button[data-icon] {
  padding: 6px;
}
`;

/**
 * Quickly insert a button into a toolbar.
 * @param anchor - Toolbar or container element
 * @param button - Button configuration
 * @param options - Optional configuration
 * @returns Controller object with element, root, and cleanup
 */
export function addToolbarButton(
  anchor: Element,
  button: ToolbarButton,
  options: ToolbarOptions = {}
): Controller {
  const {
    position = 'last',
    mode = 'light',
    hotkey
  } = options;

  // Create mount options
  const mountOptions = mode === 'shadow'
    ? {
        position,
        styles: [defaultStyles],
        className: 'toolbar-button-container'
      }
    : {
        position,
        adopt: 'clone-classes' as const,
        classes: ['toolbar-button-container'],
        attrs: {}
      };

  // Create button element
  const createButton = (root: Element | ShadowRoot) => {
    const btn = document.createElement('button');
    btn.className = 'toolbar-button';
    
    if (button.classes) {
      btn.classList.add(...button.classes);
    }

    if (button.attrs) {
      Object.entries(button.attrs).forEach(([key, value]) => {
        btn.setAttribute(key, value);
      });
    }

    if (button.ariaLabel) {
      btn.setAttribute('aria-label', button.ariaLabel);
    }

    if (button.icon) {
      btn.setAttribute('data-icon', '');
      const icon = document.createElement('span');
      icon.className = 'toolbar-button-icon';
      icon.textContent = button.icon;
      btn.appendChild(icon);
    }

    const label = document.createElement('span');
    label.className = 'toolbar-button-label';
    label.textContent = button.label;
    btn.appendChild(label);

    btn.addEventListener('click', button.onClick);
    root.appendChild(btn);
  };

  // Mount button
  const controller = mode === 'shadow'
    ? mountShadow(anchor, mountOptions, createButton)
    : mountLight(anchor, mountOptions, createButton);

  // Add hotkey if specified
  if (hotkey) {
    const dispose = hotkeys({ [hotkey]: button.onClick });
    const originalDestroy = controller.destroy;
    controller.destroy = () => {
      dispose();
      originalDestroy();
    };
  }

  return controller;
}