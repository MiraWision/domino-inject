import type { Dispose } from './types';

type HotkeyMap = Record<string, () => void>;

function normalizeKey(key: string): string {
  const parts = key.toLowerCase().split('+');
  const modifiers = parts.slice(0, -1).sort();
  const mainKey = parts[parts.length - 1];
  return [...modifiers, mainKey].join('+');
}

/**
 * Register keyboard shortcuts.
 * @param map - Object mapping hotkey strings to callback functions
 * @param options - Optional configuration
 * @param options.preventDefault - Whether to prevent default browser behavior (default: true)
 * @returns Cleanup function
 */
export function hotkeys(
  map: HotkeyMap,
  options: { preventDefault?: boolean } = {}
): Dispose {
  const { preventDefault = true } = options;

  // Normalize all hotkeys
  const normalizedMap = Object.entries(map).reduce<Record<string, () => void>>(
    (acc, [key, callback]) => {
      acc[normalizeKey(key)] = callback;
      return acc;
    },
    {}
  );

  const handleKeyDown = (event: KeyboardEvent) => {
    // Build key string from event
    const parts: string[] = [];
    if (event.ctrlKey || event.metaKey) parts.push('ctrl');
    if (event.altKey) parts.push('alt');
    if (event.shiftKey) parts.push('shift');
    parts.push(event.key.toLowerCase());

    const keyString = normalizeKey(parts.join('+'));
    const callback = normalizedMap[keyString];

    if (callback) {
      if (preventDefault) {
        event.preventDefault();
      }
      callback();
    }
  };

  document.addEventListener('keydown', handleKeyDown);

  return () => {
    document.removeEventListener('keydown', handleKeyDown);
  };
}