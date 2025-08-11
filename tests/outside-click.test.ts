import { onOutsideClick } from '../src/outside-click';

describe('onOutsideClick', () => {
  let container: HTMLElement;
  let element: HTMLElement;
  let callback: jest.Mock;

  beforeEach(() => {
    container = document.createElement('div');
    element = document.createElement('div');
    container.appendChild(element);
    document.body.appendChild(container);
    callback = jest.fn();
  });

  afterEach(() => {
    container.remove();
    jest.clearAllMocks();
  });

  it('calls callback when clicking outside', () => {
    onOutsideClick(element, callback);
    container.click();
    expect(callback).toHaveBeenCalled();
  });

  it('does not call callback when clicking inside', () => {
    onOutsideClick(element, callback);
    element.click();
    expect(callback).not.toHaveBeenCalled();
  });

  it('does not call callback when clicking child elements', () => {
    const child = document.createElement('div');
    element.appendChild(child);
    
    onOutsideClick(element, callback);
    child.click();
    expect(callback).not.toHaveBeenCalled();
  });

  it('stops listening after cleanup', () => {
    const dispose = onOutsideClick(element, callback);
    dispose();
    
    container.click();
    expect(callback).not.toHaveBeenCalled();
  });
});