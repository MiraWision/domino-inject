import { observe } from '@mirawision/domino';

/**
 * Maintain element order if the site re-renders.
 * @param container - The container element to monitor
 * @param selector - CSS selector to match elements
 * @param keyFn - Function to get a unique key for each element
 * @returns Cleanup function
 */
export function ensureOrder(
  container: Element,
  selector: string,
  keyFn: (el: Element) => string
): () => void {
  const keys = new Map<string, number>();
  let isReordering = false;

  function updateOrder() {
    if (isReordering) return;
    isReordering = true;

    const elements = Array.from(container.querySelectorAll(selector));
    const orderedKeys = elements
      .map(el => keyFn(el))
      .filter(key => keys.has(key))
      .sort((a, b) => (keys.get(a) || 0) - (keys.get(b) || 0));

    let lastEl: Element | null = null;
    for (const key of orderedKeys) {
      const el = elements.find(e => keyFn(e) === key);
      if (el && lastEl?.nextSibling !== el) {
        container.insertBefore(el, lastEl?.nextSibling || container.firstChild);
      }
      lastEl = el || lastEl;
    }

    isReordering = false;
  }

  // Store initial order
  Array.from(container.querySelectorAll(selector))
    .forEach((el, index) => keys.set(keyFn(el), index));

  // Watch for changes
  const dispose = observe(container, {
    childList: true,
    subtree: true
  }, updateOrder);

  return () => {
    dispose();
    keys.clear();
  };
}