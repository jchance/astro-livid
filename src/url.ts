import { PARAM_NAMES, type LividParams } from './params';

const ID_PATTERN = /^[A-Za-z0-9_-]+$/;
const LIVID_HOSTS = new Set(['livid.com', 'www.livid.com']);
const MAX_COLORS = 4;

/** Extract a Livid video ID from a bare ID or a livid.com watch/embed URL. */
export function parseVideoId(input: string): string {
  const value = String(input ?? '').trim();
  if (!value) throw new Error('astro-livid: a video ID or Livid URL is required.');

  let id = value;
  if (/^https?:\/\//i.test(value)) {
    let url: URL;
    try {
      url = new URL(value);
    } catch {
      throw new Error(`astro-livid: "${value}" is not a valid URL.`);
    }
    if (!LIVID_HOSTS.has(url.hostname.toLowerCase())) {
      throw new Error(`astro-livid: "${value}" is not a livid.com URL.`);
    }
    const match = url.pathname.match(/^\/(?:watch|embed)\/([^/]+)\/?$/);
    if (!match) {
      throw new Error(`astro-livid: "${value}" is not a Livid /watch/ or /embed/ URL.`);
    }
    id = match[1];
  }

  if (!ID_PATTERN.test(id)) {
    throw new Error(`astro-livid: "${id}" is not a valid Livid video ID.`);
  }
  return id;
}

function parseColors(colors: string | string[]): string[] {
  const list = (Array.isArray(colors) ? colors : colors.split(','))
    .map((c) => c.trim().replace(/^#/, ''))
    .filter(Boolean);
  if (list.length > MAX_COLORS) {
    throw new Error(`astro-livid: colors accepts at most ${MAX_COLORS} values, got ${list.length}.`);
  }
  return list;
}

/** Build the https://livid.com/embed/ID URL, with params as query string and `t` as a #t=N hash. */
export function buildEmbedUrl(id: string, params: LividParams = {}): string {
  const base = `https://livid.com/embed/${parseVideoId(id)}`;
  const query: string[] = [];

  for (const [prop, name] of Object.entries(PARAM_NAMES)) {
    const value = (params as Record<string, unknown>)[prop];
    if (value === undefined || value === null) continue;

    let encoded: string;
    if (prop === 'colors') {
      const list = parseColors(value as string | string[]);
      if (!list.length) continue;
      // Commas stay literal; Livid expects colors=aaa,bbb.
      encoded = list.map(encodeURIComponent).join(',');
    } else if (prop === 'color') {
      encoded = encodeURIComponent(String(value).trim().replace(/^#/, ''));
    } else {
      encoded = encodeURIComponent(String(value));
    }
    query.push(`${name}=${encoded}`);
  }

  let url = query.length ? `${base}?${query.join('&')}` : base;

  const t = params.t;
  if (t !== undefined && t !== null) {
    if (typeof t !== 'number' || !Number.isFinite(t) || t < 0) {
      throw new Error(`astro-livid: t must be a finite number of seconds, 0 or more (got ${String(t)}).`);
    }
    // Floors to whole seconds; anything under 1 second is treated as no start time.
    if (Math.floor(t) > 0) url += `#t=${Math.floor(t)}`;
  }
  return url;
}
