// SSR smoke test: renders the full App module graph to surface any
// import-time or first-render runtime crash (blank-page debugging).
// @vitest-environment jsdom
import { describe, it, expect } from 'vitest';
import React from 'react';
import { renderToString } from 'react-dom/server';

describe('App SSR smoke', () => {
  it('renders the home page without throwing', async () => {
    const { default: App } = await import('../src/App.jsx');
    const html = renderToString(React.createElement(App));
    expect(html.length).toBeGreaterThan(100);
  });
});
