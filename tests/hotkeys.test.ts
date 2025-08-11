import { hotkeys } from '../src/hotkeys';

describe('hotkeys', () => {
  let callback: jest.Mock;

  beforeEach(() => {
    callback = jest.fn();
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('handles simple key press', () => {
    hotkeys({ 'a': callback });
    
    document.dispatchEvent(new KeyboardEvent('keydown', {
      key: 'a'
    }));

    expect(callback).toHaveBeenCalled();
  });

  it('handles modifier keys', () => {
    hotkeys({ 'ctrl+s': callback });
    
    document.dispatchEvent(new KeyboardEvent('keydown', {
      key: 's',
      ctrlKey: true
    }));

    expect(callback).toHaveBeenCalled();
  });

  it('handles multiple modifiers', () => {
    hotkeys({ 'ctrl+shift+a': callback });
    
    document.dispatchEvent(new KeyboardEvent('keydown', {
      key: 'a',
      ctrlKey: true,
      shiftKey: true
    }));

    expect(callback).toHaveBeenCalled();
  });

  it('normalizes key order', () => {
    hotkeys({ 'shift+ctrl+a': callback });
    
    document.dispatchEvent(new KeyboardEvent('keydown', {
      key: 'a',
      ctrlKey: true,
      shiftKey: true
    }));

    expect(callback).toHaveBeenCalled();
  });

  it('prevents default behavior by default', () => {
    hotkeys({ 'ctrl+s': callback });
    
    const event = new KeyboardEvent('keydown', {
      key: 's',
      ctrlKey: true
    });
    event.preventDefault = jest.fn();
    
    document.dispatchEvent(event);
    expect(event.preventDefault).toHaveBeenCalled();
  });

  it('allows default behavior when specified', () => {
    hotkeys({ 'ctrl+s': callback }, { preventDefault: false });
    
    const event = new KeyboardEvent('keydown', {
      key: 's',
      ctrlKey: true
    });
    event.preventDefault = jest.fn();
    
    document.dispatchEvent(event);
    expect(event.preventDefault).not.toHaveBeenCalled();
  });

  it('stops listening after cleanup', () => {
    const dispose = hotkeys({ 'a': callback });
    dispose();
    
    document.dispatchEvent(new KeyboardEvent('keydown', {
      key: 'a'
    }));

    expect(callback).not.toHaveBeenCalled();
  });
});