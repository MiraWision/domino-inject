import { mountShadow } from '../src/shadow';

describe('mountShadow', () => {
  let target: HTMLElement;

  beforeEach(() => {
    target = document.createElement('div');
    document.body.appendChild(target);
  });

  it('creates shadow root with default options', () => {
    const { el, root, destroy } = mountShadow(target, {}, root => {
      const div = document.createElement('div');
      div.textContent = 'test';
      root.appendChild(div);
    });

    expect(el).toBeInstanceOf(HTMLElement);
    expect(root).toBeInstanceOf(ShadowRoot);
    expect(root.mode).toBe('open');
    expect(root.querySelector('div')?.textContent).toBe('test');

    destroy();
    expect(document.body.contains(el)).toBe(false);
  });

  it('applies className to container', () => {
    const { el } = mountShadow(target, {
      className: 'test-class'
    }, () => {});

    expect(el.className).toBe('test-class');
  });

  it('injects string styles', () => {
    const { root } = mountShadow(target, {
      styles: ['div { color: red; }']
    }, root => {
      const div = document.createElement('div');
      root.appendChild(div);
    });

    const style = root.querySelector('style');
    expect(style?.textContent).toBe('div { color: red; }');
  });

  it('injects CSSStyleSheet', () => {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync('div { color: blue; }');

    const { root } = mountShadow(target, {
      styles: [sheet]
    }, root => {
      const div = document.createElement('div');
      root.appendChild(div);
    });

    expect(root.adoptedStyleSheets).toContain(sheet);
  });

  it('places container relative to target', () => {
    const { el } = mountShadow(target, {
      position: 'before'
    }, () => {});

    expect(el.nextSibling).toBe(target);
  });

  it('creates closed shadow root', () => {
    const { root } = mountShadow(target, {
      mode: 'closed'
    }, () => {});

    expect(root.mode).toBe('closed');
  });
});