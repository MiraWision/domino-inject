import type { Controller, ShadowMountOptions } from './types';
import { place } from './placement';
import { injectStyles } from './styles';

/**
 * Create a container, attach ShadowRoot, apply styles, and run render callback.
 * @param target - Element to mount relative to
 * @param options - Mount configuration
 * @param render - Callback to render content into shadow root
 * @returns Controller object with element, root, and cleanup
 */
export function mountShadow(
  target: Element,
  options: ShadowMountOptions = {},
  render: (root: ShadowRoot) => void
): Controller {
  const {
    position = 'after',
    mode = 'open',
    styles = [],
    className
  } = options;

  // Create container
  const container = document.createElement('div');
  if (className) {
    container.className = className;
  }

  // Create shadow root
  const root = container.attachShadow({ mode });

  // Place container
  place(target, position, container);

  // Apply styles
  if (styles.length > 0) {
    injectStyles(root, styles);
  }

  // Render content
  render(root);

  return {
    el: container,
    root,
    destroy: () => container.remove()
  };
}