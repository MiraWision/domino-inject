/**
 * Valid positions for mounting elements relative to an anchor
 */
export type MountPosition = 'before' | 'after' | 'first' | 'last' | 'replace';

/**
 * Options for mounting elements in Light DOM
 */
export interface MountLightOptions {
  /** Position relative to anchor (default: 'last') */
  position?: MountPosition;
  /** HTML tag for wrapper element (default: 'div') */
  tag?: keyof HTMLElementTagNameMap;
  /** CSS classes to apply to wrapper */
  classes?: string[];
  /** HTML attributes to apply to wrapper */
  attrs?: Record<string, string>;
  /** Inline styles to apply to wrapper */
  style?: Partial<CSSStyleDeclaration>;
}

/**
 * Controller for Light DOM mounted elements
 */
export interface LightController {
  /** The wrapper element */
  el: HTMLElement;
  /** Removes wrapper and calls cleanup function */
  destroy(): void;
}

/**
 * Options for mounting elements in Shadow DOM
 */
export interface MountShadowOptions {
  /** Position relative to anchor (default: 'last') */
  position?: MountPosition;
  /** HTML tag for host element (default: 'div') */
  tag?: keyof HTMLElementTagNameMap;
  /** Shadow root mode (default: 'open') */
  mode?: 'open' | 'closed';
  /** Styles to inject (adoptedStyleSheets or <style>) */
  styles?: (CSSStyleSheet | string)[];
  /** Class name to apply to host element */
  className?: string;
}

/**
 * Controller for Shadow DOM mounted elements
 */
export interface ShadowController {
  /** The host element */
  el: HTMLElement;
  /** The shadow root */
  root: ShadowRoot;
  /** Removes host element and calls cleanup function */
  destroy(): void;
}

/** Render function type that may return a cleanup function */
export type RenderFn<T> = (root: T) => void | (() => void);

/**
 * Options for class mirroring behavior
 */
export interface MirrorOptions {
  /** Debounce time in milliseconds for class updates (default: 50) */
  debounceMs?: number;
  /** Additional classes to append to target (never removed by mirror) */
  extraClasses?: string[];
  /** Whitelist filter that runs before map/deny */
  allow?: (cls: string) => boolean;
  /** Blacklist filter */
  deny?: (cls: string) => boolean;
  /** Transform or drop class; null → drop */
  map?: (cls: string) => string | null;
  /** Whether to observe ancestor elements for class changes (default: true) */
  observeAncestors?: boolean;
  /** Number of ancestor levels to observe (default: 2) */
  ancestorDepth?: number;
  /** Whether to sync disabled and aria-disabled states (default: true) */
  syncStateAttrs?: boolean;
}

/**
 * Controller for managing class mirroring
 */
export interface MirrorController {
  /** Recompute and apply classes immediately */
  resync(): void;
  /** Remove observers and stop syncing */
  disconnect(): void;
  /** Check if observers are still active */
  isConnected(): boolean;
}

/**
 * Internal state for class mirroring
 * @internal
 */
export interface MirrorState {
  /** Element receiving mirrored classes */
  target: HTMLElement;
  /** Element being mirrored */
  source: Element;
  /** Set of classes applied by mirror */
  managed: Set<string>;
  /** Set of extra classes from options */
  extra: Set<string>;
  /** Active mutation observers */
  observers: MutationObserver[];
  /** Normalized options */
  opts: Required<MirrorOptions>;
}