/**
 * Find matching site classes based on patterns.
 * @param el - Element to get classes from
 * @param patterns - Array of glob patterns to match against
 * @returns Array of matching class names
 */
export function matchClasses(el: Element, patterns: string[]): string[] {
  const classes = Array.from(el.classList);
  
  return patterns.reduce<string[]>((matches, pattern) => {
    const regex = new RegExp(
      '^' + pattern.replace(/\*/g, '.*') + '$'
    );

    const matching = classes.filter(cls => regex.test(cls));
    return [...matches, ...matching];
  }, []);
}