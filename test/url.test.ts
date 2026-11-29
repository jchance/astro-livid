import { describe, expect, it } from 'vitest';
import { PARAM_NAMES, type LividParams } from '../src/params';
import { buildEmbedUrl, parseVideoId } from '../src/url';

const ID = 'YEsVONDwAoi8';
const BASE = `https://livid.com/embed/${ID}`;

describe('parseVideoId', () => {
  it('accepts a bare ID and trims whitespace', () => {
    expect(parseVideoId(ID)).toBe(ID);
    expect(parseVideoId(`  ${ID}\n`)).toBe(ID);
    expect(parseVideoId('a_b-C9')).toBe('a_b-C9');
  });

  it.each([
    `https://livid.com/watch/${ID}`,
    `https://livid.com/embed/${ID}`,
    `https://www.livid.com/watch/${ID}`,
    `https://www.livid.com/embed/${ID}`,
    `http://livid.com/watch/${ID}`,
    `https://livid.com/watch/${ID}/`,
    `https://livid.com/watch/${ID}?autoplay=true&t=5`,
    `https://livid.com/embed/${ID}#t=30`,
    `  https://livid.com/watch/${ID}/?x=1#y  `,
  ])('extracts the ID from %s', (input) => {
    expect(parseVideoId(input)).toBe(ID);
  });

  it('throws on empty input', () => {
    expect(() => parseVideoId('')).toThrow(/^astro-livid:/);
    expect(() => parseVideoId('   ')).toThrow(/^astro-livid:/);
  });

  it('throws on a non-Livid URL', () => {
    expect(() => parseVideoId(`https://example.com/watch/${ID}`)).toThrow(/^astro-livid:.*livid\.com/);
    expect(() => parseVideoId(`https://evil-livid.com/watch/${ID}`)).toThrow(/^astro-livid:/);
    expect(() => parseVideoId(`https://livid.com.evil.com/watch/${ID}`)).toThrow(/^astro-livid:/);
  });

  it('throws on a Livid URL with the wrong path', () => {
    expect(() => parseVideoId('https://livid.com/')).toThrow(/^astro-livid:/);
    expect(() => parseVideoId(`https://livid.com/other/${ID}`)).toThrow(/^astro-livid:/);
    expect(() => parseVideoId(`https://livid.com/watch/${ID}/extra`)).toThrow(/^astro-livid:/);
  });

  it('throws on an invalid ID', () => {
    expect(() => parseVideoId('bad id')).toThrow(/^astro-livid:.*valid/);
    expect(() => parseVideoId('abc!')).toThrow(/^astro-livid:/);
    expect(() => parseVideoId('abc/def')).toThrow(/^astro-livid:/);
    expect(() => parseVideoId('https://livid.com/watch/bad%20id')).toThrow(/^astro-livid:/);
  });
});

describe('buildEmbedUrl', () => {
  it('returns the bare embed URL with no params and no "?"', () => {
    expect(buildEmbedUrl(ID)).toBe(BASE);
    expect(buildEmbedUrl(ID, {})).toBe(BASE);
    expect(buildEmbedUrl(ID, { autoplay: undefined })).toBe(BASE);
  });

  it('accepts a full Livid URL as the ID', () => {
    expect(buildEmbedUrl(`https://www.livid.com/watch/${ID}/?foo=1`, { loop: true })).toBe(`${BASE}?loop=true`);
  });

  it('throws on a bad ID', () => {
    expect(() => buildEmbedUrl('', {})).toThrow(/^astro-livid:/);
    expect(() => buildEmbedUrl('https://example.com/watch/x')).toThrow(/^astro-livid:/);
  });

  it('maps every PARAM_NAMES key to its snake_case name', () => {
    const sample: Record<string, string | boolean> = {
      color: 'ff0000',
      colors: 'aaa',
      playButtonPosition: 'center',
      preload: 'auto',
      minQuality: '240p',
      maxQuality: '4k',
      initialQuality: '720p',
      quality: '1080p',
    };
    for (const [prop, name] of Object.entries(PARAM_NAMES)) {
      const value = sample[prop] ?? true;
      const url = buildEmbedUrl(ID, { [prop]: value } as LividParams);
      expect(url).toBe(`${BASE}?${name}=${value}`);
    }
  });

  it('emits booleans as true and false, keeping false', () => {
    expect(buildEmbedUrl(ID, { controls: false })).toBe(`${BASE}?controls=false`);
    expect(buildEmbedUrl(ID, { autoplay: true, muted: false })).toBe(`${BASE}?autoplay=true&muted=false`);
  });

  it('emits params in PARAM_NAMES order regardless of input order', () => {
    const a = buildEmbedUrl(ID, { quality: '720p', loop: true, airplay: false, muted: true });
    const b = buildEmbedUrl(ID, { airplay: false, muted: true, loop: true, quality: '720p' });
    expect(a).toBe(b);
    expect(a).toBe(`${BASE}?airplay=false&loop=true&muted=true&quality=720p`);
  });

  it('skips undefined and null values', () => {
    const params = { autoplay: null, loop: true, muted: undefined } as unknown as LividParams;
    expect(buildEmbedUrl(ID, params)).toBe(`${BASE}?loop=true`);
  });

  it('ignores keys that are not in PARAM_NAMES', () => {
    const params = { loop: true, class: 'x', width: 640, 'data-foo': 'bar' } as unknown as LividParams;
    expect(buildEmbedUrl(ID, params)).toBe(`${BASE}?loop=true`);
  });

  describe('color and colors', () => {
    it('strips a leading # from color', () => {
      expect(buildEmbedUrl(ID, { color: '#ff0000' })).toBe(`${BASE}?color=ff0000`);
      expect(buildEmbedUrl(ID, { color: 'ff0000' })).toBe(`${BASE}?color=ff0000`);
    });

    it('accepts an array, stripping # and joining with a literal comma', () => {
      expect(buildEmbedUrl(ID, { colors: ['#111111', '222222', ' #333333 '] })).toBe(
        `${BASE}?colors=111111,222222,333333`,
      );
    });

    it('accepts a comma-separated string, trimming entries', () => {
      expect(buildEmbedUrl(ID, { colors: '#111111, #222222 ,333333' })).toBe(`${BASE}?colors=111111,222222,333333`);
    });

    it('never encodes the separator comma', () => {
      expect(buildEmbedUrl(ID, { colors: ['a', 'b'] })).not.toContain('%2C');
    });

    it('allows exactly four colors and throws on five', () => {
      expect(buildEmbedUrl(ID, { colors: ['1', '2', '3', '4'] })).toBe(`${BASE}?colors=1,2,3,4`);
      expect(() => buildEmbedUrl(ID, { colors: ['1', '2', '3', '4', '5'] })).toThrow(/^astro-livid:.*4/);
      expect(() => buildEmbedUrl(ID, { colors: '1,2,3,4,5' })).toThrow(/^astro-livid:/);
    });
  });

  it('URL-encodes other values', () => {
    const params = { preload: 'a b&c' } as unknown as LividParams;
    expect(buildEmbedUrl(ID, params)).toBe(`${BASE}?preload=a%20b%26c`);
  });

  describe('t', () => {
    it('adds #t=N with no query string', () => {
      expect(buildEmbedUrl(ID, { t: 90 })).toBe(`${BASE}#t=90`);
    });

    it('adds #t=N after the query string', () => {
      expect(buildEmbedUrl(ID, { autoplay: true, t: 90 })).toBe(`${BASE}?autoplay=true#t=90`);
    });

    it('floors to an integer', () => {
      expect(buildEmbedUrl(ID, { t: 12.9 })).toBe(`${BASE}#t=12`);
    });

    it('ignores 0, undefined and sub-second values', () => {
      expect(buildEmbedUrl(ID, { t: 0 })).toBe(BASE);
      expect(buildEmbedUrl(ID, { t: undefined })).toBe(BASE);
      expect(buildEmbedUrl(ID, { t: 0.5 })).toBe(BASE);
    });

    it('throws on negative or non-finite values', () => {
      expect(() => buildEmbedUrl(ID, { t: -1 })).toThrow(/^astro-livid:/);
      expect(() => buildEmbedUrl(ID, { t: NaN })).toThrow(/^astro-livid:/);
      expect(() => buildEmbedUrl(ID, { t: Infinity })).toThrow(/^astro-livid:/);
    });

    it('is not emitted as a query param', () => {
      expect(buildEmbedUrl(ID, { t: 5 })).not.toContain('?');
    });
  });
});
