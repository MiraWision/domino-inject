import { injectStyles, mirrorClasses } from '../src/styles';

describe('injectStyles', () => {
  let root: HTMLElement;

  beforeEach(() => {
    root = document.createElement('div');
    document.body.appendChild(root);
  });

  afterEach(() => {
    root.remove();
  });

  it('should inject style elements for strings', () => {
    const css = '.test { color: red; }';
    injectStyles(root, [css]);

    const style = root.querySelector('style');
    expect(style).toBeTruthy();
    expect(style?.textContent).toBe(css);
  });

  it('should handle CSSStyleSheet objects', () => {
    const sheet = new CSSStyleSheet();
    sheet.replaceSync('.test { color: blue; }');
    injectStyles(root, [sheet]);

    const style = root.querySelector('style');
    expect(style).toBeTruthy();
    expect(style?.textContent).toContain('color: blue');
  });

  it('should handle empty input', () => {
    injectStyles(root, []);
    expect(root.querySelector('style')).toBeFalsy();
  });

  it('should handle multiple styles', () => {
    const css1 = '.test1 { color: red; }';
    const css2 = '.test2 { color: blue; }';
    injectStyles(root, [css1, css2]);

    const styles = root.querySelectorAll('style');
    expect(styles.length).toBe(2);
    expect(styles[0].textContent).toBe(css1);
    expect(styles[1].textContent).toBe(css2);
  });
});

describe('mirrorClasses', () => {
  let source: HTMLElement;
  let target: HTMLElement;

  beforeEach(() => {
    source = document.createElement('button');
    target = document.createElement('button');
    document.body.appendChild(source);
    document.body.appendChild(target);
  });

  afterEach(() => {
    source.remove();
    target.remove();
  });

  it('should mirror initial classes', () => {
    source.classList.add('btn', 'primary');
    const controller = mirrorClasses(source, target);
    
    expect(target.classList.contains('btn')).toBe(true);
    expect(target.classList.contains('primary')).toBe(true);
    
    controller.disconnect();
  });

  it('should handle extra classes', () => {
    source.classList.add('btn');
    const controller = mirrorClasses(source, target, {
      extraClasses: ['custom']
    });
    
    expect(target.classList.contains('btn')).toBe(true);
    expect(target.classList.contains('custom')).toBe(true);
    
    controller.disconnect();
  });

  it('should apply class filters', () => {
    source.classList.add('btn', 'primary', 'custom');
    const controller = mirrorClasses(source, target, {
      allow: (cls) => cls.startsWith('btn'),
      deny: (cls) => cls === 'btn-danger',
      map: (cls) => cls === 'primary' ? 'btn-primary' : cls
    });
    
    expect(target.classList.contains('btn')).toBe(true);
    expect(target.classList.contains('btn-primary')).toBe(true);
    expect(target.classList.contains('custom')).toBe(false);
    
    controller.disconnect();
  });

  it('should sync state attributes for buttons', () => {
    source.setAttribute('disabled', '');
    source.setAttribute('aria-disabled', 'true');
    
    const controller = mirrorClasses(source, target);
    
    expect(target.hasAttribute('disabled')).toBe(true);
    expect(target.getAttribute('aria-disabled')).toBe('true');
    
    controller.disconnect();
  });

  it('should handle live class updates', (done) => {
    const controller = mirrorClasses(source, target, {
      debounceMs: 10
    });
    
    source.classList.add('new-class');
    
    setTimeout(() => {
      expect(target.classList.contains('new-class')).toBe(true);
      controller.disconnect();
      done();
    }, 20);
  });

  it('should handle ancestor class changes', (done) => {
    const parent = document.createElement('div');
    parent.appendChild(source);
    document.body.appendChild(parent);
    
    const controller = mirrorClasses(source, target, {
      observeAncestors: true,
      debounceMs: 10
    });
    
    parent.classList.add('theme-dark');
    
    setTimeout(() => {
      expect(target.classList.contains('theme-dark')).toBe(true);
      parent.remove();
      controller.disconnect();
      done();
    }, 20);
  });

  it('should handle source removal and reattachment', (done) => {
    const controller = mirrorClasses(source, target, {
      debounceMs: 10
    });
    
    source.classList.add('initial');
    source.remove();
    
    setTimeout(() => {
      document.body.appendChild(source);
      source.classList.add('after-reattach');
      
      setTimeout(() => {
        expect(target.classList.contains('initial')).toBe(true);
        expect(target.classList.contains('after-reattach')).toBe(true);
        controller.disconnect();
        done();
      }, 20);
    }, 20);
  });

  it('should handle resync call', () => {
    const controller = mirrorClasses(source, target);
    
    source.classList.add('new-class');
    controller.resync();
    
    expect(target.classList.contains('new-class')).toBe(true);
    controller.disconnect();
  });

  it('should report connection status correctly', () => {
    const controller = mirrorClasses(source, target);
    
    expect(controller.isConnected()).toBe(true);
    controller.disconnect();
    expect(controller.isConnected()).toBe(false);
  });

  it('should be a no-op when source equals target', () => {
    const controller = mirrorClasses(source, source);
    
    expect(controller.isConnected()).toBe(false);
    controller.disconnect(); // Should not throw
  });
});