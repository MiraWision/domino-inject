import { AnchorController, AnchorTarget, FindAnchorOptions, Position } from './types';
import { dedupeRegistry, generateDedupeKey } from './dedupe';
import { validateElement } from './validation';
import { waitFor } from '@mirawision/domino';

/**
 * Implementation of the AnchorController interface.
 * Manages an anchor element and provides methods for placement and monitoring.
 */
export class AnchorControllerImpl implements AnchorController {
  private swapCallbacks: ((prev: Element, next: Element) => void)[] = [];
  private observer: MutationObserver | null = null;
  private dedupeKey: string | null = null;
  private destroyed = false;
  private rebuildTimer: number | undefined;

  constructor(
    public el: Element,
    private target: AnchorTarget,
    private options: FindAnchorOptions = {}
  ) {
    if (options.dedupeKey) {
      this.dedupeKey = generateDedupeKey(el, options.dedupeKey);
      dedupeRegistry.use(this.dedupeKey);
    }

    if (options.observeRebuild) {
      this.startObserving();
    }
  }

  /**
   * Places a node relative to the anchor element.
   * @param position - Where to place the node
   * @param node - The node to place
   */
  place(position: Position, node: Node): void {
    if (this.destroyed) {
      throw new Error('Controller has been destroyed');
    }

    switch (position) {
      case 'before':
        this.el.parentNode?.insertBefore(node, this.el);
        break;
      case 'after':
        this.el.parentNode?.insertBefore(node, this.el.nextSibling);
        break;
      case 'first':
        this.el.insertBefore(node, this.el.firstChild);
        break;
      case 'last':
        this.el.appendChild(node);
        break;
      case 'replace':
        this.el.parentNode?.replaceChild(node, this.el);
        break;
    }
  }

  /**
   * Subscribes to anchor swap events.
   * @param cb - Callback to invoke when anchor changes
   * @returns Unsubscribe function
   */
  onSwap(cb: (prev: Element, next: Element) => void): () => void {
    if (this.destroyed) {
      throw new Error('Controller has been destroyed');
    }

    this.swapCallbacks.push(cb);
    return () => {
      this.swapCallbacks = this.swapCallbacks.filter(fn => fn !== cb);
    };
  }

  /**
   * Re-scans for a better anchor using original options.
   * @returns Promise resolving to the new anchor element
   */
  async rescan(): Promise<Element> {
    if (this.destroyed) {
      throw new Error('Controller has been destroyed');
    }

    const newEl = await waitFor(this.target, {
      root: this.options.root,
      timeout: this.options.timeout,
      signal: this.options.signal,
      subtree: this.options.subtree
    });

    if (!newEl) {
      throw new Error('Failed to find new anchor element');
    }

    // Validate the new element
    await validateElement(newEl, {
      visible: this.options.visible,
      notInShadow: this.options.notInShadow,
      ensureStable: this.options.ensureStable,
      stableForMs: this.options.stableForMs,
      validate: this.options.validate
    });

    // Update deduplication if needed
    if (this.dedupeKey) {
      dedupeRegistry.release(this.dedupeKey);
      this.dedupeKey = generateDedupeKey(newEl, this.options.dedupeKey);
      dedupeRegistry.use(this.dedupeKey);
    }

    // Notify subscribers
    const prevEl = this.el;
    this.el = newEl;
    this.swapCallbacks.forEach(cb => cb(prevEl, newEl));

    return newEl;
  }

  /**
   * Stops all observers and releases resources.
   */
  destroy(): void {
    if (this.destroyed) return;

    this.destroyed = true;
    this.observer?.disconnect();
    this.observer = null;
    this.swapCallbacks = [];

    if (this.dedupeKey) {
      dedupeRegistry.release(this.dedupeKey);
      this.dedupeKey = null;
    }

    if (this.rebuildTimer) {
      window.clearTimeout(this.rebuildTimer);
      this.rebuildTimer = undefined;
    }
  }

  /**
   * Starts observing for DOM rebuilds.
   * @private
   */
  private startObserving(): void {
    // Find a stable container to observe
    const container = this.findStableContainer();
    if (!container) return;

    this.observer = new MutationObserver((mutations) => {
      const needsRebuild = mutations.some(mutation => {
        // Check for removal
        if (mutation.type === 'childList' && 
            Array.from(mutation.removedNodes).includes(this.el)) {
          return true;
        }

        // Check for detachment/reattachment
        if (mutation.type === 'childList' && 
            !document.contains(this.el)) {
          return true;
        }

        // Check for wholesale container rebuild
        if (mutation.type === 'childList' && 
            mutation.target === container &&
            mutation.addedNodes.length > 0 &&
            mutation.removedNodes.length > 0) {
          return true;
        }

        return false;
      });

      if (needsRebuild) {
        // Debounce rebuild
        if (this.rebuildTimer) {
          window.clearTimeout(this.rebuildTimer);
        }
        this.rebuildTimer = window.setTimeout(() => {
          this.rescan().catch(() => {
            // If rescan fails, we might want to notify somehow
            // For now, just swallow the error as the anchor might
            // reappear later
          });
        }, this.options.rebuildDebounceMs ?? 120);
      }
    });

    this.observer.observe(container, {
      childList: true,
      subtree: true
    });
  }

  /**
   * Finds a stable container for rebuild observation.
   * @private
   * @returns The stable container element or null
   */
  private findStableContainer(): Element | null {
    let current: Element | null = this.el;
    
    while (current && current !== document.body) {
      // Prefer elements with IDs
      if (current.id) return current;
      
      // Or semantic containers
      if (/^(section|main|header|footer|article|aside|nav)$/i.test(current.tagName)) {
        return current;
      }
      
      current = current.parentElement;
    }
    
    return document.body;
  }
}