import type { Controller, LightMountOptions } from './types';
import { place } from './placement';
import { matchClasses } from './classes';

/**
 * Insert into existing DOM, optionally adopt classes/theme from the site.
 * @param target - Element to mount relative to
 * @param options - Mount configuration
 * @param render - Callback to render content
 * @returns Controller object with element, root, and cleanup
 */
export function mountLight(
  target: Element,
  options: LightMountOptions = {},
  render: (root: Element) => void
): Controller {
  const {
    position = 'after',
    adopt = 'none',
    classes = [],
    attrs = {},
    style
  } = options;

  // Create container
  const container = document.createElement('div');

  // Apply classes
  if (adopt === 'clone-classes') {
    const targetClasses = Array.from(target.classList);
    container.classList.add(...targetClasses);
  }

  if (classes.length > 0) {
    container.classList.add(...classes);
  }

  // Apply attributes
  Object.entries(attrs).forEach(([key, value]) => {
    container.setAttribute(key, value);
  });

  // Apply inline styles
  if (style) {
    Object.assign(container.style, style);
  }

  // Copy computed styles if requested
  if (adopt === 'copy-computed') {
    const computed = getComputedStyle(target);
    const properties = [
      'font-family',
      'font-size',
      'font-weight',
      'line-height',
      'color',
      'background-color',
      'border-radius',
      'padding',
      'margin'
    ];

    properties.forEach(prop => {
      const value = computed.getPropertyValue(prop);
      if (value) {
        container.style.setProperty(prop, value);
      }
    });
  }

  // Place container
  place(target, position, container);

  // Render content
  render(container);

  return {
    el: container,
    root: container,
    destroy: () => container.remove()
  };
}