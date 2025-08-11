import { createDisposer } from '../src/disposer';

describe('createDisposer', () => {
  it('runs cleanup functions on dispose', () => {
    const cleanup1 = jest.fn();
    const cleanup2 = jest.fn();
    
    const disposer = createDisposer();
    disposer.add(cleanup1);
    disposer.add(cleanup2);
    
    disposer.dispose();
    
    expect(cleanup1).toHaveBeenCalled();
    expect(cleanup2).toHaveBeenCalled();
  });

  it('runs cleanup functions in order', () => {
    const order: number[] = [];
    const cleanup1 = () => order.push(1);
    const cleanup2 = () => order.push(2);
    
    const disposer = createDisposer();
    disposer.add(cleanup1);
    disposer.add(cleanup2);
    
    disposer.dispose();
    
    expect(order).toEqual([1, 2]);
  });

  it('clears cleanup functions after dispose', () => {
    const cleanup = jest.fn();
    
    const disposer = createDisposer();
    disposer.add(cleanup);
    
    disposer.dispose();
    cleanup.mockClear();
    
    disposer.dispose();
    expect(cleanup).not.toHaveBeenCalled();
  });

  it('handles empty disposer', () => {
    const disposer = createDisposer();
    expect(() => disposer.dispose()).not.toThrow();
  });

  it('handles adding cleanup after dispose', () => {
    const cleanup1 = jest.fn();
    const cleanup2 = jest.fn();
    
    const disposer = createDisposer();
    disposer.add(cleanup1);
    disposer.dispose();
    
    disposer.add(cleanup2);
    disposer.dispose();
    
    expect(cleanup1).toHaveBeenCalledTimes(1);
    expect(cleanup2).toHaveBeenCalledTimes(1);
  });
});