/**
 * Inject styles into Shadow or Light DOM.
 * @param root - The root element or shadow root to inject styles into
 * @param sheetsOrCss - Array of CSSStyleSheet objects or CSS strings
 */
export function injectStyles(
  root: Element | ShadowRoot,
  sheetsOrCss: (CSSStyleSheet | string)[]
): void {
  for (const style of sheetsOrCss) {
    if (style instanceof CSSStyleSheet) {
      if (root instanceof ShadowRoot) {
        root.adoptedStyleSheets = [...root.adoptedStyleSheets, style];
      } else {
        // For Light DOM, convert CSSStyleSheet to <style> element
        const styleEl = document.createElement('style');
        styleEl.textContent = Array.from(style.cssRules)
          .map(rule => rule.cssText)
          .join('\n');
        root.appendChild(styleEl);
      }
    } else {
      const styleEl = document.createElement('style');
      styleEl.textContent = style;
      root.appendChild(styleEl);
    }
  }
}