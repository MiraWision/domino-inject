import { findAnchor } from '../src/anchor';
import { dedupeRegistry } from '../src/dedupe';
import {
  TimeoutError,
  UniquenessError,
  ValidationError,
  DeduplicationError,
  AbortError
} from '../src/types';

describe('findAnchor', () => {
  let container: HTMLElement;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
  });

  afterEach(() => {
    container.remove();
    jest.clearAllMocks();
  });

  describe('Basic functionality', () => {
    it('finds element by selector', async () => {
      container.innerHTML = '<div class="target"></div>';
      const controller = await findAnchor('.target');
      expect(controller.el).toBe(container.querySelector('.target') as Element);
    });

    it('finds element by function', async () => {
      container.innerHTML = '<div data-test="target"></div>';
      const controller = await findAnchor(
        root => (root as Element).querySelector('[data-test="target"]')
      );
      expect(controller.el).toBe(container.querySelector('[data-test="target"]') as Element);
    });

    it('throws TimeoutError when element not found', async () => {
      await expect(findAnchor('.not-found', { timeout: 100 }))
        .rejects
        .toThrow(TimeoutError);
    });
  });

  describe('Validation', () => {
    it('validates visibility', async () => {
      container.innerHTML = '<div class="target" style="display: none;"></div>';
      await expect(findAnchor('.target', { visible: true }))
        .rejects
        .toThrow(ValidationError);
    });

    it('validates shadow DOM', async () => {
      const host = document.createElement('div');
      const shadow = host.attachShadow({ mode: 'open' });
      const target = document.createElement('div');
      target.className = 'target';
      shadow.appendChild(target);
      container.appendChild(host);

      await expect(findAnchor('.target', { notInShadow: true }))
        .rejects
        .toThrow(ValidationError);
    });

    it('validates custom predicate', async () => {
      container.innerHTML = '<div class="target"></div>';
      await expect(findAnchor('.target', {
        validate: el => el.hasAttribute('data-valid')
      }))
        .rejects
        .toThrow(ValidationError);
    });
  });

  describe('Stability', () => {
    it('waits for layout stability', async () => {
      container.innerHTML = '<div class="target"></div>';
      const target = container.querySelector('.target') as HTMLElement;
      
      // Create a promise that resolves after mutations
      const mutationPromise = new Promise<void>(resolve => {
        setTimeout(() => {
          target.style.width = '100px';
          setTimeout(resolve, 50);
        }, 10);
      });

      const controllerPromise = findAnchor('.target', {
        ensureStable: true,
        stableForMs: 100
      });

      await Promise.all([mutationPromise, controllerPromise]);
      expect(target.style.width).toBe('100px');
    });
  });

  describe('Uniqueness', () => {
    it('throws UniquenessError when multiple elements match', async () => {
      container.innerHTML = `
        <div class="target"></div>
        <div class="target"></div>
      `;

      await expect(findAnchor('.target', { uniqueness: 'single' }))
        .rejects
        .toThrow(UniquenessError);
    });

    it('returns first match with uniqueness: "first"', async () => {
      container.innerHTML = `
        <div class="target" id="first"></div>
        <div class="target" id="second"></div>
      `;

      const controller = await findAnchor('.target', { uniqueness: 'first' });
      expect(controller.el.id).toBe('first');
    });
  });

  describe('Deduplication', () => {
    it('uses deduplication key', async () => {
      container.innerHTML = `
        <div class="target" id="first"></div>
        <div class="target" id="second"></div>
      `;

      const key = 'test-key';
      const controller1 = await findAnchor('.target', { dedupeKey: key });
      const controller2 = await findAnchor('.target', { dedupeKey: key });

      expect(controller1.el.id).toBe('first');
      expect(controller2.el.id).toBe('second');
    });

    it('throws DeduplicationError when all elements are used', async () => {
      container.innerHTML = `
        <div class="target" id="first"></div>
        <div class="target" id="second"></div>
      `;

      const key = 'test-key';
      await findAnchor('.target', { dedupeKey: key });
      await findAnchor('.target', { dedupeKey: key });

      await expect(findAnchor('.target', { dedupeKey: key }))
        .rejects
        .toThrow(DeduplicationError);
    });

    it('releases key on destroy', async () => {
      container.innerHTML = '<div class="target"></div>';
      const controller = await findAnchor('.target', { dedupeKey: 'test-key' });
      controller.destroy();

      // Should be able to reuse the key
      await expect(findAnchor('.target', { dedupeKey: 'test-key' }))
        .resolves
        .toBeDefined();
    });
  });

  describe('Controller', () => {
    it('places elements relative to anchor', async () => {
      container.innerHTML = '<div class="target">anchor</div>';
      const controller = await findAnchor('.target');
      
      const before = document.createElement('div');
      before.textContent = 'before';
      controller.place('before', before);

      const after = document.createElement('div');
      after.textContent = 'after';
      controller.place('after', after);

      const first = document.createElement('div');
      first.textContent = 'first';
      controller.place('first', first);

      const last = document.createElement('div');
      last.textContent = 'last';
      controller.place('last', last);

      expect(container.innerHTML).toMatchSnapshot();
    });

    it('notifies on anchor swap', async () => {
      container.innerHTML = '<div class="target" id="original"></div>';
      const controller = await findAnchor('.target', { observeRebuild: true });
      
      const swapCallback = jest.fn();
      controller.onSwap(swapCallback);

      // Simulate SPA rebuild
      const original = container.querySelector('.target')!;
      original.remove();
      
      const replacement = document.createElement('div');
      replacement.className = 'target';
      replacement.id = 'replacement';
      container.appendChild(replacement);

      // Wait for rebuild detection
      await new Promise(resolve => setTimeout(resolve, 150));

      expect(swapCallback).toHaveBeenCalledWith(original, replacement);
      expect(controller.el).toBe(replacement);
    });

    it('rescans for better anchor', async () => {
      container.innerHTML = '<div class="target" data-score="1"></div>';
      const controller = await findAnchor('.target');

      // Add a "better" target
      const better = document.createElement('div');
      better.className = 'target';
      better.dataset.score = '2';
      container.appendChild(better);

      const newEl = await controller.rescan();
      expect((newEl as HTMLElement).dataset.score).toBe('2');
    });
  });

  describe('Abort signal', () => {
    it('aborts operation', async () => {
      const controller = new AbortController();
      const promise = findAnchor('.target', { signal: controller.signal });
      
      controller.abort();
      
      await expect(promise).rejects.toThrow(AbortError);
    });
  });
});