import { addToolbarButton } from '../src/toolbar';

describe('addToolbarButton', () => {
  let toolbar: HTMLElement;
  let onClick: jest.Mock;

  beforeEach(() => {
    toolbar = document.createElement('div');
    toolbar.className = 'site-toolbar';
    document.body.appendChild(toolbar);
    onClick = jest.fn();
  });

  afterEach(() => {
    toolbar.remove();
    jest.clearAllMocks();
  });

  it('creates button in light DOM by default', () => {
    const { el, root } = addToolbarButton(toolbar, {
      label: 'Test Button',
      onClick
    });

    expect(el).toBeInstanceOf(HTMLElement);
    expect(root).toBe(el);
    
    const button = root.querySelector('.toolbar-button');
    expect(button).toBeTruthy();
    expect(button?.textContent).toBe('Test Button');
  });

  it('creates button in shadow DOM when specified', () => {
    const { el, root } = addToolbarButton(toolbar, {
      label: 'Test Button',
      onClick
    }, {
      mode: 'shadow'
    });

    expect(root).toBeInstanceOf(ShadowRoot);
    const button = root.querySelector('.toolbar-button');
    expect(button).toBeTruthy();
    expect(button?.textContent).toBe('Test Button');
  });

  it('adds icon when specified', () => {
    const { root } = addToolbarButton(toolbar, {
      label: 'Test Button',
      icon: '🚀',
      onClick
    });

    const button = root.querySelector('.toolbar-button');
    expect(button?.getAttribute('data-icon')).toBe('');
    
    const icon = button?.querySelector('.toolbar-button-icon');
    expect(icon?.textContent).toBe('🚀');
  });

  it('applies custom classes and attributes', () => {
    const { root } = addToolbarButton(toolbar, {
      label: 'Test Button',
      onClick,
      classes: ['custom-class'],
      attrs: {
        'data-test': 'value'
      }
    });

    const button = root.querySelector('.toolbar-button');
    expect(button?.classList.contains('custom-class')).toBe(true);
    expect(button?.getAttribute('data-test')).toBe('value');
  });

  it('sets aria-label when specified', () => {
    const { root } = addToolbarButton(toolbar, {
      label: 'Test Button',
      ariaLabel: 'Accessible Label',
      onClick
    });

    const button = root.querySelector('.toolbar-button');
    expect(button?.getAttribute('aria-label')).toBe('Accessible Label');
  });

  it('handles click events', () => {
    const { root } = addToolbarButton(toolbar, {
      label: 'Test Button',
      onClick
    });

    const button = root.querySelector('.toolbar-button');
    button?.click();
    expect(onClick).toHaveBeenCalled();
  });

  it('cleans up on destroy', () => {
    const { el, destroy } = addToolbarButton(toolbar, {
      label: 'Test Button',
      onClick
    });

    destroy();
    expect(document.body.contains(el)).toBe(false);
  });

  it('positions button correctly', () => {
    const existing = document.createElement('div');
    toolbar.appendChild(existing);

    const { el } = addToolbarButton(toolbar, {
      label: 'Test Button',
      onClick
    }, {
      position: 'first'
    });

    expect(toolbar.firstChild).toBe(el);
  });

  // Note: Hotkey testing would require more complex setup with keyboard events
  // and is typically tested in the hotkeys module itself
});