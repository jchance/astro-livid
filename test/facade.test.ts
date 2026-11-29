import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import Livid from '../src/Livid.astro';
import { clearOembedCache } from '../src/oembed';

const ID = 'YEsVONDwAoi8';
const THUMB = 'https://api.livid.com/v1/thumbnails/abc.jpg';
const body = { title: 'Showcases', thumbnail_url: THUMB, thumbnail_width: 1920, thumbnail_height: 1080 };

async function render(props: Record<string, unknown>) {
  const container = await AstroContainer.create();
  return container.renderToString(Livid, { props });
}

describe('Livid.astro facade', () => {
  let fetchMock: ReturnType<typeof vi.fn>;
  beforeEach(() => {
    clearOembedCache();
    fetchMock = vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => body });
    vi.stubGlobal('fetch', fetchMock);
    vi.spyOn(console, 'warn').mockImplementation(() => {});
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('makes no requests in default mode', async () => {
    const html = await render({ id: ID });
    expect(fetchMock).not.toHaveBeenCalled();
    expect(html).not.toContain('livid-facade');
  });

  it('renders the facade from oEmbed data', async () => {
    const html = await render({ id: ID, facade: true });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(html).toContain('livid-embed livid-embed--facade');
    expect(html).toContain('aspect-ratio:16/9');
    expect(html).toContain('<livid-facade');
    expect(html).toContain('<button type="button"');
    expect(html).toContain('aria-label="Play video: Showcases"');
    expect(html).toContain(`src="${THUMB}"`);
    expect(html).toContain('alt=""');
    expect(html).toContain('loading="lazy"');
    expect(html).toContain('width="1920"');
    expect(html).toContain('<noscript>');
    expect(html).toMatch(/<noscript>\s*<iframe[^>]*title="Showcases"/);
    expect(html).toContain(`data-src="https://livid.com/embed/${ID}?autoplay=true"`);
  });

  it('keeps an explicit autoplay={false}', async () => {
    const html = await render({ id: ID, facade: true, autoplay: false });
    expect(html).toContain(`data-src="https://livid.com/embed/${ID}?autoplay=false"`);
  });

  it('uses the poster prop over the oEmbed thumbnail', async () => {
    const html = await render({ id: ID, poster: '/poster.jpg' });
    expect(html).toContain('src="/poster.jpg"');
    expect(html).not.toContain(THUMB);
    expect(html).toContain('livid-embed--facade');
  });

  it('makes no requests with poster and iframeTitle', async () => {
    const html = await render({ id: ID, poster: '/p.jpg', iframeTitle: 'My clip' });
    expect(fetchMock).not.toHaveBeenCalled();
    expect(html).toContain('aria-label="Play video: My clip"');
  });

  it('falls back to a plain iframe when the lookup fails and there is no poster', async () => {
    fetchMock.mockRejectedValue(new Error('offline'));
    const html = await render({ id: ID, facade: true });
    expect(html).toContain('class="livid-embed"');
    expect(html).not.toContain('livid-facade');
    expect(html).toContain(`src="https://livid.com/embed/${ID}"`);
  });

  it('sets the accent from color', async () => {
    const html = await render({ id: ID, facade: true, color: '#ff0000' });
    expect(html).toContain('--livid-facade-accent:#ff0000');
    expect(await render({ id: ID, facade: true })).not.toContain('--livid-facade-accent:');
  });
});
