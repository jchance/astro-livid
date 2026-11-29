import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { describe, expect, it } from 'vitest';
import Livid from '../src/Livid.astro';

const ID = 'YEsVONDwAoi8';

async function render(props: Record<string, unknown>) {
  const container = await AstroContainer.create();
  return container.renderToString(Livid, { props });
}

describe('Livid.astro', () => {
  it('renders the wrapper with default class and aspect ratio', async () => {
    const html = await render({ id: ID });
    expect(html).toContain('class="livid-embed"');
    expect(html).toContain('aspect-ratio:16/9');
    expect(html).toContain(`src="https://livid.com/embed/${ID}"`);
    expect(html).toContain('loading="lazy"');
    expect(html).toContain('allowfullscreen');
    expect(html).toContain('referrerpolicy="strict-origin-when-cross-origin"');
    expect(html).toContain('web-share');
  });

  it('uses a default and a custom iframe title', async () => {
    expect(await render({ id: ID })).toContain('title="Livid video"');
    expect(await render({ id: ID, iframeTitle: 'Demo reel' })).toContain('title="Demo reel"');
  });

  it('puts title={false} in the URL, not the iframe title', async () => {
    const html = await render({ id: ID, title: false });
    expect(html).toContain('title=false');
    expect(html).toContain('title="Livid video"');
    expect(html).not.toContain('title="false"');
  });

  it('supports bare boolean props', async () => {
    const html = await render({ id: ID, pip: true, speed: true });
    expect(html).toContain('pip=true');
    expect(html).toContain('speed=true');
  });

  it('accepts a Livid URL as id', async () => {
    const html = await render({ id: `https://livid.com/watch/${ID}` });
    expect(html).toContain(`src="https://livid.com/embed/${ID}"`);
  });

  it('appends a custom class and applies a custom aspect', async () => {
    const html = await render({ id: ID, class: 'mine', aspect: '1/1' });
    expect(html).toContain('class="livid-embed mine"');
    expect(html).toContain('aspect-ratio:1/1');
  });

  it('turns t into a hash', async () => {
    const html = await render({ id: ID, t: 30 });
    expect(html).toContain('#t=30"');
    expect(html).not.toContain('?t=');
  });

  it('does not leak non-param props onto the URL', async () => {
    const html = await render({ id: ID, aspect: '1/1', class: 'x' });
    expect(html).not.toContain('aspect=');
    expect(html).not.toContain('class=x');
  });

  it('throws on an invalid id', async () => {
    await expect(render({ id: 'not a valid id!' })).rejects.toThrow();
  });
});
