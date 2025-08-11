import { mountLight } from '../src/light';

describe('mountLight', () => {
  let target: HTMLElement;

  beforeEach(() => {
    target = document.createElement('div');
    target.className = 'target-class theme-dark';
    document.body.appendChild(target);
  });

  it('creates light DOM element with default options', () => {
    const { el, root, destroy } = mountLight(target, {}, root => {
      const div = document.createElement('div');
      div.textContent = 'test';
      root.appendChild(div);
    });

    expect(el).toBeInstanceOf(HTMLElement);
    expect(root).toBe(el);
    expect(root.querySelector('div')?.textContent).toBe('test');

    destroy();
    expect(document.body.contains(el)).toBe(false);
  });

  it('clones classes when adopt is clone-classes', () => {
    const { el } = mountLight(target, {
      adopt: 'clone-classes'
    }, () => {});

    expect(el.classList.contains('target-class')).toBe(true);
    expect(el.classList.contains('theme-dark')).toBe(true);
  });

  it('applies custom classes', () => {
    const { el } = mountLight(target, {
      classes: ['custom-class', 'another-class']
    }, () => {});

    expect(el.classList.contains('custom-class')).toBe(true);
    expect(el.classList.contains('another-class')).toBe(true);
  });

  it('applies attributes', () => {
    const { el } = mountLight(target, {
      attrs: {
        'data-test': 'value',
        'aria-label': 'Test'
      }
    }, () => {});

    expect(el.getAttribute('data-test')).toBe('value');
    expect(el.getAttribute('aria-label')).toBe('Test');
  });

  it('applies inline styles', () => {
    const { el } = mountLight(target, {
      style: {
        color: 'red',
        backgroundColor: 'blue'
      }
    }, () => {});

    expect(el.style.color).toBe('red');
    expect(el.style.backgroundColor).toBe('blue');
  });

  it('copies computed styles when adopt is copy-computed', () => {
    // Set some computed styles on target
    Object.assign(target.style, {
      fontFamily: 'Arial',
      fontSize: '16px',
      color: 'blue'
    });

    const { el } = mountLight(target, {
      adopt: 'copy-computed'
    }, () => {});

    const computed = getComputedStyle(el);
    expect(computed.fontFamily).toBe('Arial');
    expect(computed.fontSize).toBe('16px');
    expect(computed.color).toBe('blue');
  });

  it('places element relative to target', () => {
    const { el } = mountLight(target, {
      position: 'before'
    }, () => {});

    expect(el.nextSibling).toBe(target);
  });
});