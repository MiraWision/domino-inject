import { matchClasses } from '../src/classes';

describe('matchClasses', () => {
  let element: HTMLElement;

  beforeEach(() => {
    element = document.createElement('div');
    element.className = 'btn btn-primary theme-dark custom-class';
  });

  it('matches exact class names', () => {
    const matches = matchClasses(element, ['btn', 'theme-dark']);
    expect(matches).toEqual(['btn', 'theme-dark']);
  });

  it('matches wildcard patterns', () => {
    const matches = matchClasses(element, ['btn-*', 'theme-*']);
    expect(matches).toEqual(['btn-primary', 'theme-dark']);
  });

  it('matches mixed patterns', () => {
    const matches = matchClasses(element, ['btn', 'theme-*', 'custom-*']);
    expect(matches).toEqual(['btn', 'theme-dark', 'custom-class']);
  });

  it('handles multiple wildcards', () => {
    const matches = matchClasses(element, ['*-*']);
    expect(matches).toEqual(['btn-primary', 'theme-dark', 'custom-class']);
  });

  it('returns empty array for no matches', () => {
    const matches = matchClasses(element, ['not-found', 'also-*']);
    expect(matches).toEqual([]);
  });

  it('handles element with no classes', () => {
    const emptyElement = document.createElement('div');
    const matches = matchClasses(emptyElement, ['*']);
    expect(matches).toEqual([]);
  });
});