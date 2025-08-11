import { ensureOrder } from '../src/order';

describe('ensureOrder', () => {
  let container: HTMLElement;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
  });

  it('maintains element order during re-renders', () => {
    // Initial setup
    const items = ['A', 'B', 'C'].map(id => {
      const el = document.createElement('div');
      el.setAttribute('data-id', id);
      container.appendChild(el);
      return el;
    });

    const dispose = ensureOrder(
      container,
      'div[data-id]',
      el => el.getAttribute('data-id') || ''
    );

    // Simulate re-render by removing and re-adding elements in different order
    items.forEach(el => el.remove());
    container.appendChild(items[2]); // C
    container.appendChild(items[0]); // A
    container.appendChild(items[1]); // B

    // Let mutation observer run
    jest.runAllTimers();

    // Check order is restored
    const elements = container.querySelectorAll('div[data-id]');
    expect(Array.from(elements).map(el => el.getAttribute('data-id')))
      .toEqual(['A', 'B', 'C']);

    dispose();
  });

  it('handles new elements', () => {
    // Initial setup
    ['A', 'B'].forEach(id => {
      const el = document.createElement('div');
      el.setAttribute('data-id', id);
      container.appendChild(el);
    });

    ensureOrder(
      container,
      'div[data-id]',
      el => el.getAttribute('data-id') || ''
    );

    // Add new element
    const newEl = document.createElement('div');
    newEl.setAttribute('data-id', 'C');
    container.insertBefore(newEl, container.firstChild);

    // Let mutation observer run
    jest.runAllTimers();

    // New element should be at the end since it wasn't in initial order
    const elements = container.querySelectorAll('div[data-id]');
    expect(Array.from(elements).map(el => el.getAttribute('data-id')))
      .toEqual(['A', 'B', 'C']);
  });

  it('cleans up on dispose', () => {
    const dispose = ensureOrder(
      container,
      'div[data-id]',
      el => el.getAttribute('data-id') || ''
    );

    dispose();

    // After dispose, order changes should not be corrected
    const el1 = document.createElement('div');
    const el2 = document.createElement('div');
    el1.setAttribute('data-id', 'A');
    el2.setAttribute('data-id', 'B');

    container.appendChild(el2);
    container.appendChild(el1);

    jest.runAllTimers();

    const elements = container.querySelectorAll('div[data-id]');
    expect(Array.from(elements).map(el => el.getAttribute('data-id')))
      .toEqual(['B', 'A']);
  });
});