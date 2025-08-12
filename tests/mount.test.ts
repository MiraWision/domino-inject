import { mountNode, mountLight, mountShadow, injectStyles } from '../src';

describe('mountNode', () => {
  let anchor: HTMLDivElement;
  let node: HTMLButtonElement;

  beforeEach(() => {
    anchor = document.createElement('div');
    document.body.appendChild(anchor);
    node = document.createElement('button');
    node.textContent = 'Test';
  });

  afterEach(() => {
    document.body.innerHTML = '';
  });

  test('mounts before anchor', () => {
    mountNode(anchor, 'before', node);
    expect(anchor.previousSibling).toBe(node);
  });

  test('mounts after anchor', () => {
    mountNode(anchor, 'after', node);
    expect(anchor.nextSibling).toBe(node);
  });

  test('mounts as first child', () => {
    mountNode(anchor, 'first', node);
    expect(anchor.firstChild).toBe(node);
  });

  test('mounts as last child', () => {
    mountNode(anchor, 'last', node);
    expect(anchor.lastChild).toBe(node);
  });

  test('replaces anchor', () => {
    const parent = anchor.parentElement!;
    mountNode(anchor, 'replace', node);
    expect(parent.contains(anchor)).toBe(false);
    expect(parent.contains(node)).toBe(true);
  });

  test('preserves focus', () => {
    node.focus();
    mountNode(anchor, 'last', node);
    expect(document.activeElement).toBe(node);
  });
});

describe('mountLight', () => {
  let anchor: HTMLDivElement;

  beforeEach(() => {
    anchor = document.createElement('div');
    document.body.appendChild(anchor);
  });

  afterEach(() => {
    document.body.innerHTML = '';
  });

  test('creates wrapper with options', () => {
    const controller = mountLight(
      anchor,
      {
        tag: 'section',
        classes: ['test-class'],
        attrs: { 'data-test': 'value' },
        style: { color: 'red' }
      },
      root => {
        const btn = document.createElement('button');
        root.appendChild(btn);
      }
    );

    expect(controller.el.tagName).toBe('SECTION');
    expect(controller.el.classList.contains('test-class')).toBe(true);
    expect(controller.el.getAttribute('data-test')).toBe('value');
    expect(controller.el.style.color).toBe('red');
    expect(controller.el.querySelector('button')).toBeTruthy();
  });

  test('calls cleanup on destroy', () => {
    const cleanup = jest.fn();
    const controller = mountLight(anchor, {}, () => cleanup);

    controller.destroy();
    expect(cleanup).toHaveBeenCalled();
    expect(document.body.contains(controller.el)).toBe(false);
  });
});

describe('mountShadow', () => {
  let anchor: HTMLDivElement;

  beforeEach(() => {
    anchor = document.createElement('div');
    document.body.appendChild(anchor);
  });

  afterEach(() => {
    document.body.innerHTML = '';
  });

  test('creates shadow root with options', () => {
    const controller = mountShadow(
      anchor,
      {
        tag: 'section',
        mode: 'open',
        className: 'host-class',
        styles: [':host { display: block; }']
      },
      root => {
        const div = document.createElement('div');
        root.appendChild(div);
      }
    );

    expect(controller.el.tagName).toBe('SECTION');
    expect(controller.el.className).toBe('host-class');
    expect(controller.root.mode).toBe('open');
    expect(controller.root.querySelector('div')).toBeTruthy();
    expect(controller.root.querySelector('style')).toBeTruthy();
  });

  test('calls cleanup on destroy', () => {
    const cleanup = jest.fn();
    const controller = mountShadow(anchor, {}, () => cleanup);

    controller.destroy();
    expect(cleanup).toHaveBeenCalled();
    expect(document.body.contains(controller.el)).toBe(false);
  });
});

describe('injectStyles', () => {
  test('injects styles into shadow root', () => {
    const host = document.createElement('div');
    const root = host.attachShadow({ mode: 'open' });
    const styles = [
      ':host { display: block; }',
      new CSSStyleSheet()
    ];

    injectStyles(root, styles);
    
    if ('adoptedStyleSheets' in root) {
      expect(root.adoptedStyleSheets.length).toBe(1);
    }
    expect(root.querySelector('style')).toBeTruthy();
  });

  test('injects styles into document', () => {
    const styles = ['.test { color: red; }'];
    injectStyles(document, styles);
    expect(document.querySelector('style')).toBeTruthy();
  });
});