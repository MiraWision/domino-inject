import type { Theme } from './types';

const COLOR_PROPERTIES = [
  'color',
  'background-color',
  'border-color',
  'outline-color',
  'text-decoration-color'
];

const FONT_PROPERTIES = [
  'font-family',
  'font-size',
  'font-weight',
  'font-style',
  'line-height',
  'letter-spacing'
];

const SIZE_PROPERTIES = [
  'padding',
  'margin',
  'border-width',
  'border-radius',
  'gap',
  'height',
  'width'
];

/**
 * Extract theme values from an element using getComputedStyle.
 * @param el - Element to extract theme from
 * @param options - Optional configuration
 * @param options.prefix - Prefix for CSS variable names (default: '--theme')
 * @returns Theme object with colors, fonts, and sizes
 */
export function themeFrom(
  el: Element,
  options: { prefix?: string } = {}
): Theme {
  const { prefix = '--theme' } = options;
  const computed = getComputedStyle(el);
  
  const theme: Theme = {
    colors: {},
    fonts: {},
    sizes: {}
  };

  // Extract colors
  COLOR_PROPERTIES.forEach(prop => {
    const value = computed.getPropertyValue(prop);
    if (value && value !== 'none') {
      const name = prop.replace(/-([a-z])/g, g => g[1].toUpperCase());
      theme.colors[name] = value;
    }
  });

  // Extract fonts
  FONT_PROPERTIES.forEach(prop => {
    const value = computed.getPropertyValue(prop);
    if (value && value !== 'none') {
      const name = prop.replace(/-([a-z])/g, g => g[1].toUpperCase());
      theme.fonts[name] = value;
    }
  });

  // Extract sizes
  SIZE_PROPERTIES.forEach(prop => {
    const value = computed.getPropertyValue(prop);
    if (value && value !== 'none' && value !== '0px') {
      const name = prop.replace(/-([a-z])/g, g => g[1].toUpperCase());
      theme.sizes[name] = value;
    }
  });

  return theme;
}

/**
 * Apply theme values as CSS variables.
 * @param root - Element or shadow root to apply theme to
 * @param theme - Theme object with colors, fonts, and sizes
 * @param options - Optional configuration
 * @param options.prefix - Prefix for CSS variable names (default: '--theme')
 */
export function applyTheme(
  root: Element | ShadowRoot,
  theme: Theme,
  options: { prefix?: string } = {}
): void {
  const { prefix = '--theme' } = options;
  const style = document.createElement('style');
  
  const rules: string[] = [];

  // Colors
  Object.entries(theme.colors).forEach(([name, value]) => {
    const varName = `${prefix}-color-${name}`;
    rules.push(`${varName}: ${value};`);
  });

  // Fonts
  Object.entries(theme.fonts).forEach(([name, value]) => {
    const varName = `${prefix}-font-${name}`;
    rules.push(`${varName}: ${value};`);
  });

  // Sizes
  Object.entries(theme.sizes).forEach(([name, value]) => {
    const varName = `${prefix}-size-${name}`;
    rules.push(`${varName}: ${value};`);
  });

  if (rules.length > 0) {
    style.textContent = `:host, :root { ${rules.join(' ')} }`;
    root.appendChild(style);
  }
}