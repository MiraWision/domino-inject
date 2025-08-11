import { themeFrom, applyTheme } from '../src/theme';

describe('themeFrom', () => {
  let element: HTMLElement;

  beforeEach(() => {
    element = document.createElement('div');
    document.body.appendChild(element);
  });

  afterEach(() => {
    element.remove();
  });

  it('extracts color properties', () => {
    Object.assign(element.style, {
      color: 'red',
      backgroundColor: 'blue',
      borderColor: 'green'
    });

    const theme = themeFrom(element);

    expect(theme.colors).toEqual({
      color: 'red',
      backgroundColor: 'blue',
      borderColor: 'green'
    });
  });

  it('extracts font properties', () => {
    Object.assign(element.style, {
      fontFamily: 'Arial',
      fontSize: '16px',
      fontWeight: '700'
    });

    const theme = themeFrom(element);

    expect(theme.fonts).toEqual({
      fontFamily: 'Arial',
      fontSize: '16px',
      fontWeight: '700'
    });
  });

  it('extracts size properties', () => {
    Object.assign(element.style, {
      padding: '10px',
      margin: '20px',
      borderRadius: '5px'
    });

    const theme = themeFrom(element);

    expect(theme.sizes).toEqual({
      padding: '10px',
      margin: '20px',
      borderRadius: '5px'
    });
  });

  it('ignores empty or none values', () => {
    Object.assign(element.style, {
      color: 'none',
      padding: '0px',
      fontFamily: ''
    });

    const theme = themeFrom(element);

    expect(theme.colors.color).toBeUndefined();
    expect(theme.sizes.padding).toBeUndefined();
    expect(theme.fonts.fontFamily).toBeUndefined();
  });
});

describe('applyTheme', () => {
  let container: HTMLElement;
  let shadowRoot: ShadowRoot;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    shadowRoot = container.attachShadow({ mode: 'open' });
  });

  afterEach(() => {
    container.remove();
  });

  it('applies theme as CSS variables to light DOM', () => {
    const theme = {
      colors: { color: 'red', backgroundColor: 'blue' },
      fonts: { fontFamily: 'Arial', fontSize: '16px' },
      sizes: { padding: '10px', margin: '20px' }
    };

    applyTheme(container, theme);

    const style = container.querySelector('style');
    expect(style?.textContent).toContain('--theme-color-color: red;');
    expect(style?.textContent).toContain('--theme-color-backgroundColor: blue;');
    expect(style?.textContent).toContain('--theme-font-fontFamily: Arial;');
    expect(style?.textContent).toContain('--theme-font-fontSize: 16px;');
    expect(style?.textContent).toContain('--theme-size-padding: 10px;');
    expect(style?.textContent).toContain('--theme-size-margin: 20px;');
  });

  it('applies theme as CSS variables to shadow DOM', () => {
    const theme = {
      colors: { color: 'red' },
      fonts: { fontFamily: 'Arial' },
      sizes: { padding: '10px' }
    };

    applyTheme(shadowRoot, theme);

    const style = shadowRoot.querySelector('style');
    expect(style?.textContent).toContain('--theme-color-color: red;');
    expect(style?.textContent).toContain('--theme-font-fontFamily: Arial;');
    expect(style?.textContent).toContain('--theme-size-padding: 10px;');
  });

  it('uses custom prefix', () => {
    const theme = {
      colors: { color: 'red' },
      fonts: {},
      sizes: {}
    };

    applyTheme(container, theme, { prefix: '--custom' });

    const style = container.querySelector('style');
    expect(style?.textContent).toContain('--custom-color-color: red;');
  });

  it('handles empty theme', () => {
    const theme = {
      colors: {},
      fonts: {},
      sizes: {}
    };

    applyTheme(container, theme);

    const style = container.querySelector('style');
    expect(style).toBeNull();
  });
});