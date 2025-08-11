import { place } from '../src/placement';

describe('place', () => {
  let container: HTMLElement;
  let target: HTMLElement;
  let node: HTMLElement;

  beforeEach(() => {
    container = document.createElement('div');
    target = document.createElement('div');
    node = document.createElement('span');
    
    target.textContent = 'target';
    node.textContent = 'node';
    
    container.appendChild(target);
    document.body.appendChild(container);
  });

  it('places node before target', () => {
    place(target, 'before', node);
    expect(container.children[0]).toBe(node);
    expect(container.children[1]).toBe(target);
  });

  it('places node after target', () => {
    place(target, 'after', node);
    expect(container.children[0]).toBe(target);
    expect(container.children[1]).toBe(node);
  });

  it('places node as first child of target', () => {
    const child = document.createElement('div');
    target.appendChild(child);
    
    place(target, 'first', node);
    expect(target.children[0]).toBe(node);
    expect(target.children[1]).toBe(child);
  });

  it('places node as last child of target', () => {
    const child = document.createElement('div');
    target.appendChild(child);
    
    place(target, 'last', node);
    expect(target.children[0]).toBe(child);
    expect(target.children[1]).toBe(node);
  });

  it('replaces target with node', () => {
    place(target, 'replace', node);
    expect(container.children.length).toBe(1);
    expect(container.children[0]).toBe(node);
  });

  it('throws on invalid position', () => {
    expect(() => {
      // @ts-expect-error Testing invalid input
      place(target, 'invalid', node);
    }).toThrow('Invalid position: invalid');
  });
});