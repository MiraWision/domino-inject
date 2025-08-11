import type { Position } from './types';

/**
 * Insert a node relative to a target element.
 * @param target - The reference element
 * @param position - Where to place the node relative to target
 * @param node - The node to insert
 */
export function place(target: Element, position: Position, node: Node): void {
  switch (position) {
    case 'before':
      target.parentNode?.insertBefore(node, target);
      break;
    case 'after':
      target.parentNode?.insertBefore(node, target.nextSibling);
      break;
    case 'first':
      target.insertBefore(node, target.firstChild);
      break;
    case 'last':
      target.appendChild(node);
      break;
    case 'replace':
      target.parentNode?.replaceChild(node, target);
      break;
    default:
      throw new Error(`Invalid position: ${position}`);
  }
}