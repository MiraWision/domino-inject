import { injectStyles } from '../src/styles';

describe('injectStyles', () => {
  let container: HTMLElement;
  let shadowRoot: ShadowRoot;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    shadowRoot = container.attachShadow({ mode: 'open' });
  });

  it('injects string styles into light DOM', () => {
    injectStyles(container, [
      'div { color: red; }',
      'span { color: blue; }'
    ]);

    const styles = container.querySelectorAll('style');
    expect(styles).toHaveLength(2);
    expect(styles[0].textContent).toBe('div { color: red; }');
    expect(styles[1].textContent).toBe('span { color: blue; }');
  });

  it('injects string styles into shadow DOM', () => {
    injectStyles(shadowRoot, [
      'div { color: red; }',
      'span { color: blue; }'
    ]);

    const styles = shadowRoot.querySelectorAll('style');
    expect(styles).toHaveLength(2);
    expect(styles[0].textContent).toBe('div { color: red; }');
    expect(styles[1].textContent).toBe('span { color: blue; }');
  });

  it('injects CSSStyleSheet into shadow DOM', () => {
    const sheet1 = new CSSStyleSheet();
    const sheet2 = new CSSStyleSheet();
    sheet1.replaceSync('div { color: red; }');
    sheet2.replaceSync('span { color: blue; }');

    injectStyles(shadowRoot, [sheet1, sheet2]);

    expect(shadowRoot.adoptedStyleSheets).toContain(sheet1);
    expect(shadowRoot.adoptedStyleSheets).toContain(sheet2);
  });

  it('converts CSSStyleSheet to style element in light DOM', () => {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync('div { color: red; }');

    injectStyles(container, [sheet]);

    const style = container.querySelector('style');
    expect(style?.textContent).toBe('div { color: red; }');
  });

  it('handles mixed style types', () => {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync('div { color: red; }');

    injectStyles(shadowRoot, [
      sheet,
      'span { color: blue; }'
    ]);

    expect(shadowRoot.adoptedStyleSheets).toContain(sheet);
    const style = shadowRoot.querySelector('style');
    expect(style?.textContent).toBe('span { color: blue; }');
  });
});