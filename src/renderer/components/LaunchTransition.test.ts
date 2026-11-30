import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

import { LaunchTransition } from './LaunchTransition';

describe('LaunchTransition', () => {
  it('renders the New Game handoff using the ocean island assembly atlas', () => {
    const markup = renderToStaticMarkup(createElement(LaunchTransition, { phase: 'running' }));

    expect(markup).toContain('正在建立 New Game');
    expect(markup).toContain('像素树海岛正在成形');
    expect(markup).toContain('merry-island-assembly-60');
    expect(markup).toContain('merry-island-atlas');
    expect(markup).not.toContain('launch-transition-runner');
  });
});
