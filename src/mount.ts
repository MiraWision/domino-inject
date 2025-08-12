import type { MountPosition, MountLightOptions, LightController, MountShadowOptions, ShadowController, RenderFn } from './types';
import { injectStyles } from './styles';

/**
 * Mount an existing DOM node at a specific position relative to an anchor element
 */
export function mountNode(anchor: Element, position: MountPosition, node: Node): void {
  // Save focused element to restore focus if needed
  const focused = document.activeElement;
  
  // Handle each position type
  switch (position) {
    case 'before':
      anchor.parentNode?.insertBefore(node, anchor);
      break;
    case 'after':
      anchor.parentNode?.insertBefore(node, anchor.nextSibling);
      break;
    case 'first':
      anchor.insertBefore(node, anchor.firstChild);
      break;
    case 'last':
      anchor.appendChild(node);
      break;
    case 'replace':
      anchor.parentNode?.replaceChild(node, anchor);
      break;
  }

  // Restore focus if it was on the mounted node
  if (focused === node && node instanceof HTMLElement) {
    node.focus();
  }
}

/**
 * Mount a controlled wrapper in Light DOM and render inside it
 */
export function mountLight(
  anchor: Element,
  opts: MountLightOptions = {},
  render: RenderFn<HTMLElement>
): LightController {
  const {
    position = 'last',
    tag = 'div',
    classes = [],
    attrs = {},
    style = {}
  } = opts;

  // Create wrapper element
  const el = document.createElement(tag);
  
  // Apply classes
  if (classes.length) {
    el.classList.add(...classes);
  }

  // Apply attributes
  Object.entries(attrs).forEach(([key, value]) => {
    el.setAttribute(key, value);
  });

  // Apply styles
  Object.assign(el.style, style);

  // Mount wrapper
  mountNode(anchor, position, el);

  // Call render and store cleanup
  const cleanup = render(el) || (() => {});

  return {
    el,
    destroy() {
      cleanup();
      el.remove();
    }
  };
}

/**
 * Mount a controlled wrapper with Shadow DOM isolation
 */
export function mountShadow(
  anchor: Element,
  opts: MountShadowOptions = {},
  render: RenderFn<ShadowRoot>
): ShadowController {
  const {
    position = 'last',
    tag = 'div',
    mode = 'open',
    styles = [],
    className
  } = opts;

  // Create host element
  const el = document.createElement(tag);
  if (className) {
    el.className = className;
  }

  // Create shadow root
  const root = el.attachShadow({ mode });

  // Mount host
  mountNode(anchor, position, el);

  // Inject styles
  if (styles.length) {
    injectStyles(root, styles);
  }

  // Call render and store cleanup
  const cleanup = render(root) || (() => {});

  return {
    el,
    root,
    destroy() {
      cleanup();
      el.remove();
    }
  };
}