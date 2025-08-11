import { DedupeRegistry, DeduplicationError } from './types';

/**
 * Module-level registry for tracking used anchor keys.
 * This helps prevent multiple components from using the same anchor point.
 */
class AnchorDedupeRegistry implements DedupeRegistry {
  private usedKeys = new Set<string>();

  /**
   * Check if a key is currently in use.
   * @param key - The key to check
   * @returns True if the key is in use
   */
  isUsed(key: string): boolean {
    return this.usedKeys.has(key);
  }

  /**
   * Mark a key as in use.
   * @param key - The key to mark as used
   * @throws DeduplicationError if key is already in use
   */
  use(key: string): void {
    if (this.isUsed(key)) {
      throw new DeduplicationError(`Anchor key "${key}" is already in use`);
    }
    this.usedKeys.add(key);
  }

  /**
   * Release a key so it can be used again.
   * @param key - The key to release
   */
  release(key: string): void {
    this.usedKeys.delete(key);
  }
}

// Singleton instance for global deduplication
export const dedupeRegistry = new AnchorDedupeRegistry();

/**
 * Generates a deduplication key for an element.
 * @param el - The element to generate a key for
 * @param keyFn - Optional custom key generation function
 * @returns A unique key for the element
 */
export function generateDedupeKey(
  el: Element,
  keyFn?: string | ((el: Element) => string)
): string {
  if (typeof keyFn === 'function') {
    return keyFn(el);
  }
  
  if (typeof keyFn === 'string') {
    return keyFn;
  }
  
  // Default key generation strategy
  const id = el.id ? `#${el.id}` : '';
  const classes = Array.from(el.classList).map(c => `.${c}`).join('');
  const tag = el.tagName.toLowerCase();
  const path = [];
  let current: Element | null = el;
  
  // Build path up to 3 levels
  let depth = 0;
  while (current && depth < 3) {
    const index = Array.from(current.parentElement?.children || [])
      .filter(c => c.tagName === current?.tagName)
      .indexOf(current);
      
    path.unshift(`${current.tagName.toLowerCase()}${index >= 0 ? `:nth-of-type(${index + 1})` : ''}`);
    current = current.parentElement;
    depth++;
  }
  
  return `${path.join('>')}${id}${classes}`;
}

/**
 * Finds the next available element that satisfies deduplication requirements.
 * @param root - The root element to search within
 * @param selector - CSS selector to find candidates
 * @param keyFn - Function to generate deduplication keys
 * @returns The next available element or null if none found
 */
export function findNextAvailable(
  root: Node,
  selector: string,
  keyFn: string | ((el: Element) => string)
): Element | null {
  const candidates = Array.from((root as Element).querySelectorAll(selector));
  
  for (const candidate of candidates) {
    const key = generateDedupeKey(candidate, keyFn);
    if (!dedupeRegistry.isUsed(key)) {
      return candidate;
    }
  }
  
  return null;
}