import { ValidationError } from './types';

/**
 * Checks if an element is effectively visible by checking computed styles and dimensions.
 * @param el - The element to check
 * @returns True if the element is visible
 */
export function isVisible(el: Element): boolean {
  // Get computed styles
  const styles = window.getComputedStyle(el);
  
  // Check display
  if (styles.display === 'none') return false;
  
  // Check visibility
  if (styles.visibility === 'hidden' || styles.visibility === 'collapse') return false;
  
  // Check opacity
  if (parseFloat(styles.opacity) === 0) return false;
  
  // Check dimensions (getBoundingClientRect forces layout)
  const rect = el.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return false;
  
  return true;
}

/**
 * Checks if an element is inside a shadow root.
 * @param el - The element to check
 * @returns True if the element is inside a shadow root
 */
export function isInShadow(el: Element): boolean {
  return el.getRootNode() instanceof ShadowRoot;
}

/**
 * Creates a promise that resolves when layout is stable.
 * @param el - The element to monitor
 * @param stableForMs - Time window for stability in milliseconds
 * @returns Promise that resolves when layout is stable
 */
export function waitForStability(el: Element, stableForMs: number = 100): Promise<void> {
  return new Promise<void>((resolve) => {
    let timeout: number | undefined;
    let observer: MutationObserver | undefined;
    
    const resetTimer = () => {
      if (timeout) window.clearTimeout(timeout);
      timeout = window.setTimeout(() => {
        if (observer) observer.disconnect();
        resolve();
      }, stableForMs);
    };
    
    // Start observing layout-affecting mutations
    observer = new MutationObserver((mutations) => {
      const hasLayoutMutation = mutations.some(mutation => {
        // Check for layout-affecting attribute changes
        if (mutation.type === 'attributes') {
          const attr = mutation.attributeName;
          return attr === 'style' || 
                 attr === 'class' ||
                 attr?.startsWith('data-') ||
                 attr === 'hidden';
        }
        // All childList changes could affect layout
        return mutation.type === 'childList';
      });
      
      if (hasLayoutMutation) resetTimer();
    });
    
    // Observe the element and its ancestors
    let target: Node | null = el;
    while (target && target instanceof Element) {
      observer.observe(target, {
        attributes: true,
        childList: true,
        characterData: false,
        subtree: false
      });
      target = target.parentNode;
    }
    
    // Start initial timer
    resetTimer();
  });
}

/**
 * Validates an element against all specified criteria.
 * @param el - The element to validate
 * @param opts - Validation options
 * @returns Promise that resolves if validation passes
 * @throws ValidationError if validation fails
 */
export async function validateElement(
  el: Element,
  opts: {
    visible?: boolean;
    notInShadow?: boolean;
    ensureStable?: boolean;
    stableForMs?: number;
    validate?: (el: Element) => boolean;
  }
): Promise<void> {
  // Check visibility if required
  if (opts.visible && !isVisible(el)) {
    throw new ValidationError('Element is not visible');
  }
  
  // Check shadow DOM if required
  if (opts.notInShadow && isInShadow(el)) {
    throw new ValidationError('Element is inside shadow DOM');
  }
  
  // Run custom validation if provided
  if (opts.validate && !opts.validate(el)) {
    throw new ValidationError('Element failed custom validation');
  }
  
  // Wait for stability if required
  if (opts.ensureStable) {
    await waitForStability(el, opts.stableForMs);
  }
}