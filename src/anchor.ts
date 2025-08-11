import { waitFor } from '@mirawision/domino';
import { AnchorTarget, FindAnchorOptions, AnchorController, UniquenessError } from './types';
import { validateElement } from './validation';
import { dedupeRegistry, findNextAvailable, generateDedupeKey } from './dedupe';
import { AnchorControllerImpl } from './controller';

/**
 * Finds and returns a reliable injection point in the DOM.
 * Validates suitability and maintains stability across re-renders.
 * 
 * @param target - CSS selector or function to find the anchor
 * @param options - Configuration options
 * @returns Promise resolving to an AnchorController
 * 
 * @throws {TimeoutError} No candidate found within timeout
 * @throws {UniquenessError} Multiple matches found when uniqueness:'single'
 * @throws {ValidationError} Element fails validation checks
 * @throws {DeduplicationError} All candidates occupied by dedupeKey
 * @throws {AbortError} Operation was aborted via signal
 */
export async function findAnchor(
  target: AnchorTarget,
  options: FindAnchorOptions = {}
): Promise<AnchorController> {
  const {
    root = document,
    timeout,
    signal,
    subtree = true,
    uniqueness = 'first',
    dedupeKey
  } = options;

  // Ensure root is an Element or Document
  const rootElement = root instanceof Element ? root : document;

  // Convert target to a function for waitFor
  const targetFn = typeof target === 'string'
    ? (el: Element) => el.matches(target)
    : (el: Element) => target(root) === el;

  // Find initial candidate
  let element = await waitFor(targetFn, { root: rootElement, timeout, signal, subtree });
  if (!element) {
    throw new Error(`Failed to find anchor element${typeof target === 'string' ? `: ${target}` : ''}`);
  }

  // Check uniqueness if required
  if (uniqueness === 'single') {
    const allMatches = typeof target === 'string'
      ? rootElement.querySelectorAll(target)
      : Array.from(rootElement.querySelectorAll('*')).filter(el => target(root) === el);

    if (allMatches.length > 1) {
      throw new UniquenessError('Multiple elements match the target (uniqueness:"single")');
    }
  }

  // Handle deduplication
  if (dedupeKey) {
    const key = generateDedupeKey(element, dedupeKey);
    if (dedupeRegistry.isUsed(key)) {
      // Try to find next available
      const next = findNextAvailable(rootElement, target.toString(), dedupeKey);
      if (!next) {
        throw new Error('All candidate elements are already in use');
      }
      element = next;
    }
  }

  // Validate the element
  await validateElement(element, options);

  // Create and return controller
  return new AnchorControllerImpl(element, target, options);
}