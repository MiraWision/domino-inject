import type { Dispose } from './types';

/**
 * Create a disposer to group cleanup functions.
 * @returns Disposer object with add and dispose methods
 */
export function createDisposer() {
  const cleanups: Dispose[] = [];

  return {
    /**
     * Add a cleanup function to the group.
     * @param cleanup - Function to call during cleanup
     */
    add(cleanup: Dispose) {
      cleanups.push(cleanup);
    },

    /**
     * Run all cleanup functions and clear the group.
     */
    dispose() {
      cleanups.forEach(cleanup => cleanup());
      cleanups.length = 0;
    }
  };
}