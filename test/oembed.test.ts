import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { clearOembedCache, fetchOembed } from '../src/oembed';

const ID = 'YEsVONDwAoi8';
const GOOD = {
  type: 'video',
  title: 'Showcases',
  thumbnail_url: 'https://api.livid.com/v1/thumbnails/abc.jpg',
  thumbnail_width: 1920,
  thumbnail_height: 1080,
};

const ok = (body: unknown) => ({ ok: true, status: 200, json: async () => body });

describe('fetchOembed', () => {
  let warn: ReturnType<typeof vi.spyOn>;
  beforeEach(() => {
    clearOembedCache();
    warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    warn.mockRestore();
  });

  it('returns title and thumbnail data', async () => {
    const fetchMock = vi.fn().mockResolvedValue(ok(GOOD));
    vi.stubGlobal('fetch', fetchMock);
    expect(await fetchOembed(ID)).toEqual({
      title: 'Showcases',
      thumbnailUrl: GOOD.thumbnail_url,
      thumbnailWidth: 1920,
      thumbnailHeight: 1080,
    });
    expect(String(fetchMock.mock.calls[0][0])).toBe(
      `https://livid.com/oembed?url=${encodeURIComponent(`https://livid.com/watch/${ID}`)}`,
    );
    expect(warn).not.toHaveBeenCalled();
  });

  it('returns null and warns once on an HTTP error', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: false, status: 404, json: async () => ({}) }));
    expect(await fetchOembed(ID)).toBeNull();
    expect(warn).toHaveBeenCalledTimes(1);
    const message = String(warn.mock.calls[0][0]);
    expect(message.startsWith('astro-livid:')).toBe(true);
    expect(message).toContain(ID);
    expect(message).toContain('plain iframe');
  });

  it('returns null on a network error', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    expect(await fetchOembed(ID)).toBeNull();
    expect(warn).toHaveBeenCalledTimes(1);
  });

  it('returns null on bad JSON', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({ ok: true, status: 200, json: async () => { throw new SyntaxError('bad'); } }));
    expect(await fetchOembed(ID)).toBeNull();
    expect(warn).toHaveBeenCalledTimes(1);
  });

  it('ignores a non-https thumbnail and a non-string title', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(ok({ ...GOOD, title: 42, thumbnail_url: 'http://api.livid.com/x.jpg' })));
    expect(await fetchOembed(ID)).toEqual({});
  });

  it('caches per ID, failures included', async () => {
    const fetchMock = vi.fn().mockResolvedValue(ok(GOOD));
    vi.stubGlobal('fetch', fetchMock);
    await fetchOembed(ID);
    await fetchOembed(ID);
    expect(fetchMock).toHaveBeenCalledTimes(1);

    const failing = vi.fn().mockRejectedValue(new Error('x'));
    vi.stubGlobal('fetch', failing);
    await fetchOembed('other');
    await fetchOembed('other');
    expect(failing).toHaveBeenCalledTimes(1);
    expect(warn).toHaveBeenCalledTimes(1);
  });
});
