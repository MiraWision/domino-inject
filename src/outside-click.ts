import type { Dispose } from './types';

/**
 * Handle clicks outside of an element.
 * @param el - Element to monitor clicks outside of
 * @param callback - Function to call when click occurs outside
 * @returns Cleanup function
 */
export function onOutsideClick(el: Element, callback: () => void): Dispose {
  const handleClick = (event: MouseEvent) => {
    const target = event.target as Node;
    if (!el.contains(target)) {
      callback();
    }
  };

  // Use capture phase to handle clicks before they reach other handlers
  document.addEventListener('click', handleClick, true);

  return () => {
    document.removeEventListener('click', handleClick, true);
  };
}