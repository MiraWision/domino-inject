export type Position = 'before' | 'after' | 'first' | 'last' | 'replace';

export type Theme = {
  colors: Record<string, string>;
  fonts: Record<string, string>;
  sizes: Record<string, string>;
};

export type Controller = {
  el: Element;
  root: Element | ShadowRoot;
  destroy: () => void;
};

export type ShadowMountOptions = {
  position?: Position;
  mode?: 'open' | 'closed';
  styles?: (CSSStyleSheet | string)[];
  className?: string;
};

export type LightMountOptions = {
  position?: Position;
  adopt?: 'clone-classes' | 'copy-computed' | 'none';
  classes?: string[];
  attrs?: Record<string, string>;
  style?: Partial<CSSStyleDeclaration>;
};

export type ToolbarButton = {
  label: string;
  icon?: string;
  onClick: () => void;
  ariaLabel?: string;
  classes?: string[];
  attrs?: Record<string, string>;
};

export type ToolbarOptions = {
  position?: 'first' | 'last' | 'before' | 'after';
  mode?: 'shadow' | 'light';
  hotkey?: string;
};

export type Dispose = () => void;

export type AnchorTarget = string | ((root: Node) => Element | null | undefined);

export type Position = 'before' | 'after' | 'first' | 'last' | 'replace';

export interface FindAnchorOptions {
  /** Root element to search within (default: document) */
  root?: Node;
  
  /** Maximum time to wait in milliseconds (forwarded to domino.waitFor) */
  timeout?: number;
  
  /** Signal for cancellation */
  signal?: AbortSignal;
  
  /** Whether to search in subtrees (forwarded to domino.waitFor) */
  subtree?: boolean;

  /** Require element to be visible (display/visibility/opacity/size) */
  visible?: boolean;
  
  /** Exclude elements inside ShadowRoot */
  notInShadow?: boolean;
  
  /** Wait for layout stability before returning */
  ensureStable?: boolean;
  
  /** Time window for layout stability in ms (default: 100) */
  stableForMs?: number;
  
  /** Uniqueness requirement ('first', 'last', 'single') */
  uniqueness?: 'first' | 'last' | 'single';
  
  /** Key for deduplication to avoid returning anchors already in use */
  dedupeKey?: string | ((el: Element) => string);

  /** Re-establish anchor on DOM rebuilds */
  observeRebuild?: boolean;
  
  /** Debounce time for rebuild checks in ms (default: 120) */
  rebuildDebounceMs?: number;
  
  /** Additional custom validation function */
  validate?: (el: Element) => boolean;
}

export interface AnchorController {
  /** The current anchor element (may change after rebuild) */
  el: Element;

  /** Place a node relative to the anchor */
  place(position: Position, node: Node): void;

  /** Subscribe to anchor swaps (when SPA rebuilds) */
  onSwap(cb: (prev: Element, next: Element) => void): () => void;

  /** Manually re-scan for a better anchor (uses same options) */
  rescan(): Promise<Element>;

  /** Stop all observers and mark dedupe entry as free */
  destroy(): void;
}

/** Registry for tracking used anchor keys */
export interface DedupeRegistry {
  /** Check if a key is in use */
  isUsed(key: string): boolean;
  
  /** Mark a key as in use */
  use(key: string): void;
  
  /** Release a key */
  release(key: string): void;
}

/** Custom error types for findAnchor */
export class TimeoutError extends Error {
  name = 'TimeoutError';
}

export class UniquenessError extends Error {
  name = 'UniquenessError';
}

export class ValidationError extends Error {
  name = 'ValidationError';
}

export class DeduplicationError extends Error {
  name = 'DeduplicationError';
}

export class AbortError extends Error {
  name = 'AbortError';
}