# @mirawision/domino-inject

A utility library for Chrome Extension content scripts to inject custom UI elements into existing page layouts. Supports both Shadow DOM (for style isolation) and Light DOM (for native look) injection strategies.

## Installation

```bash
npm install @mirawision/domino-inject
```

## Features

### Anchor & Placement
- `findAnchor`: Wait for and locate anchor elements in the DOM
- `place`: Insert nodes relative to target elements
- `ensureOrder`: Maintain element order during site re-renders

### Shadow DOM Mount
```typescript
const { el, root, destroy } = mountShadow(target, {
  position: 'after',
  mode: 'open',
  styles: ['button { color: blue }']
}, (root) => {
  const button = document.createElement('button');
  root.appendChild(button);
});
```

### Light DOM Mount
```typescript
const { el, root, destroy } = mountLight(target, {
  position: 'before',
  adopt: 'clone-classes',
  classes: ['site-button']
}, (root) => {
  const div = document.createElement('div');
  root.appendChild(div);
});
```

### Theme & Style
```typescript
// Extract theme from site
const theme = themeFrom(document.body);

// Apply theme to injected content
applyTheme(root, theme);

// Find matching site classes
const classes = matchClasses(siteButton, ['btn-*', '*-primary']);

// Inject styles
injectStyles(root, [
  'button { padding: 8px }',
  new CSSStyleSheet()
]);
```

### Toolbar/Button Injection
```typescript
const { destroy } = addToolbarButton(toolbar, {
  label: 'My Button',
  icon: '🚀',
  onClick: () => console.log('clicked'),
  hotkey: 'Ctrl+B'
});
```

### Utility Helpers
```typescript
// Handle outside clicks
const dispose = onOutsideClick(dropdown, () => dropdown.hide());

// Register hotkeys
const dispose = hotkeys({
  'Ctrl+S': () => save(),
  'Esc': () => cancel()
});

// Group cleanup
const disposer = createDisposer();
disposer.add(() => cleanup());
disposer.dispose();
```

## License

MIT