import { MirrorOptions, MirrorController, MirrorState } from './types';

/**
 * Default options for class mirroring
 */
const DEFAULT_MIRROR_OPTIONS: Required<MirrorOptions> = {
  debounceMs: 50,
  extraClasses: [],
  allow: () => true,
  deny: () => false,
  map: (cls) => cls,
  observeAncestors: true,
  ancestorDepth: 2,
  syncStateAttrs: true,
};

/**
 * Creates a new MirrorState with normalized options
 */
function createMirrorState(
  source: Element,
  target: HTMLElement,
  opts: MirrorOptions = {}
): MirrorState {
  return {
    source,
    target,
    managed: new Set<string>(),
    extra: new Set(opts.extraClasses || []),
    observers: [],
    opts: { ...DEFAULT_MIRROR_OPTIONS, ...opts },
  };
}

/**
 * Gets ancestor elements up to specified depth
 */
function getAncestors(el: Element, depth: number): Element[] {
  const ancestors: Element[] = [];
  let current = el.parentElement;
  let level = 0;

  while (current && level < depth) {
    ancestors.push(current);
    current = current.parentElement;
    level++;
  }

  return ancestors;
}

/**
 * Processes classes through the filter pipeline
 */
function processClasses(classes: string[], state: MirrorState): Set<string> {
  const { allow, map, deny } = state.opts;
  const processed = new Set<string>();

  for (const cls of classes) {
    if (!allow(cls)) continue;
    const mapped = map(cls);
    if (mapped === null || deny(mapped)) continue;
    processed.add(mapped);
  }

  return processed;
}

/**
 * Updates target element classes based on source
 */
function updateClasses(state: MirrorState) {
  const { source, target, managed, extra, opts } = state;

  // Get source classes and process through pipeline
  const sourceClasses = Array.from(source.classList);
  const processed = processClasses(sourceClasses, state);

  // Add extra classes
  for (const cls of extra) {
    processed.add(cls);
  }

  // Compute diff
  const toAdd = new Set(processed);
  const toRemove = new Set<string>();

  for (const cls of managed) {
    if (!processed.has(cls)) {
      toRemove.add(cls);
    }
    toAdd.delete(cls);
  }

  // Apply changes
  for (const cls of toRemove) {
    target.classList.remove(cls);
    managed.delete(cls);
  }

  for (const cls of toAdd) {
    target.classList.add(cls);
    managed.add(cls);
  }

  // Update state attributes if enabled
  if (opts.syncStateAttrs) {
    syncStateAttributes(state);
  }
}

/**
 * Syncs disabled and aria-disabled states
 */
function syncStateAttributes(state: MirrorState) {
  const { source, target } = state;
  
  // Only sync if target is a button or has role="button"
  const isButton = target instanceof HTMLButtonElement || 
                  target.getAttribute('role') === 'button';
  
  if (!isButton) return;

  // Sync disabled state
  const sourceDisabled = source.hasAttribute('disabled');
  const targetDisabled = target.hasAttribute('disabled');

  if (sourceDisabled !== targetDisabled) {
    if (sourceDisabled) {
      target.setAttribute('disabled', '');
    } else {
      target.removeAttribute('disabled');
    }
  }

  // Sync aria-disabled state
  const sourceAriaDisabled = source.getAttribute('aria-disabled');
  const targetAriaDisabled = target.getAttribute('aria-disabled');

  if (sourceAriaDisabled !== targetAriaDisabled) {
    if (sourceAriaDisabled) {
      target.setAttribute('aria-disabled', sourceAriaDisabled);
    } else {
      target.removeAttribute('aria-disabled');
    }
  }
}

/**
 * Creates a debounced version of a function
 */
function debounce<T extends (...args: any[]) => void>(
  fn: T,
  ms: number
): T {
  let timeoutId: ReturnType<typeof setTimeout>;
  
  return ((...args: Parameters<T>) => {
    clearTimeout(timeoutId);
    timeoutId = setTimeout(() => fn(...args), ms);
  }) as T;
}

/**
 * Mirrors classes from a source element to a target element
 */
export function mirrorClasses(
  source: Element,
  target: HTMLElement,
  opts?: MirrorOptions
): MirrorController {
  // Guard against source === target
  if (source === target) {
    return {
      resync: () => {},
      disconnect: () => {},
      isConnected: () => false,
    };
  }

  // Create state
  const state = createMirrorState(source, target, opts);
  let connected = true;

  // Initial sync
  updateClasses(state);

  // Create debounced update function
  const debouncedUpdate = debounce(
    () => updateClasses(state),
    state.opts.debounceMs
  );

  // Setup mutation observers
  const observer = new MutationObserver(debouncedUpdate);
  observer.observe(source, {
    attributes: true,
    attributeFilter: ['class', 'style', 'disabled', 'aria-disabled'],
  });
  state.observers.push(observer);

  // Setup ancestor observers if enabled
  if (state.opts.observeAncestors) {
    const ancestors = getAncestors(source, state.opts.ancestorDepth);
    for (const ancestor of ancestors) {
      const ancestorObserver = new MutationObserver(debouncedUpdate);
      ancestorObserver.observe(ancestor, {
        attributes: true,
        attributeFilter: ['class'],
      });
      state.observers.push(ancestorObserver);
    }
  }

  return {
    resync: () => updateClasses(state),
    disconnect: () => {
      state.observers.forEach(o => o.disconnect());
      state.observers = [];
      connected = false;
    },
    isConnected: () => connected,
  };
}

/**
 * Inject styles into Shadow or Light DOM.
 * For ShadowRoot: uses adoptedStyleSheets if available; falls back to <style>.
 * For Document/HTMLElement: appends <style>.
 * 
 * @param root - The root element to inject styles into
 * @param sheetsOrCss - Array of CSSStyleSheet objects or CSS strings
 */
export function injectStyles(
  root: ShadowRoot | Document | HTMLElement,
  sheetsOrCss: (CSSStyleSheet | string)[]
): void {
  if (!sheetsOrCss.length) return;

  // For ShadowRoot, try adoptedStyleSheets first
  if (root instanceof ShadowRoot && 'adoptedStyleSheets' in root) {
    try {
      const sheets = sheetsOrCss.map(sheet => {
        if (sheet instanceof CSSStyleSheet) return sheet;
        const newSheet = new CSSStyleSheet();
        newSheet.replaceSync(sheet);
        return newSheet;
      });
      root.adoptedStyleSheets = [...root.adoptedStyleSheets, ...sheets];
      return;
    } catch (e) {
      // Fall back to <style> elements if adoptedStyleSheets fails
      console.warn('Failed to use adoptedStyleSheets, falling back to <style> elements', e);
    }
  }

  // Fallback: create <style> elements
  sheetsOrCss.forEach(sheet => {
    const style = document.createElement('style');
    style.textContent = sheet instanceof CSSStyleSheet 
      ? Array.from(sheet.cssRules).map(rule => rule.cssText).join('\n')
      : sheet;
    root.appendChild(style);
  });
}