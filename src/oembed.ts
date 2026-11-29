import { parseVideoId } from './url';

export interface LividOembed {
  title?: string;
  thumbnailUrl?: string;
  thumbnailWidth?: number;
  thumbnailHeight?: number;
}

const TIMEOUT_MS = 5000;
const cache = new Map<string, Promise<LividOembed | null>>();

function positiveInt(value: unknown): number | undefined {
  return typeof value === 'number' && Number.isFinite(value) && value > 0 ? Math.round(value) : undefined;
}

async function request(id: string): Promise<LividOembed> {
  const endpoint = `https://livid.com/oembed?url=${encodeURIComponent(`https://livid.com/watch/${id}`)}`;
  const response = await fetch(endpoint, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const data: unknown = await response.json();
  if (!data || typeof data !== 'object') throw new Error('unexpected response');
  const raw = data as Record<string, unknown>;

  const result: LividOembed = {};
  if (typeof raw.title === 'string' && raw.title.trim()) result.title = raw.title.trim();
  if (typeof raw.thumbnail_url === 'string') {
    try {
      if (new URL(raw.thumbnail_url).protocol === 'https:') {
        result.thumbnailUrl = raw.thumbnail_url;
        result.thumbnailWidth = positiveInt(raw.thumbnail_width);
        result.thumbnailHeight = positiveInt(raw.thumbnail_height);
      }
    } catch {
      // Not a URL: ignore the thumbnail.
    }
  }
  return result;
}

/**
 * Look up a video's title and thumbnail through Livid's oEmbed endpoint.
 * Returns null if the lookup fails. Each ID is fetched once per process.
 */
export function fetchOembed(id: string): Promise<LividOembed | null> {
  const key = parseVideoId(id);
  let pending = cache.get(key);
  if (!pending) {
    pending = request(key).catch((error: unknown) => {
      const reason = error instanceof Error ? error.message : String(error);
      console.warn(
        `astro-livid: could not load oEmbed data for video "${key}" (${reason}). Falling back to a plain iframe embed.`,
      );
      return null;
    });
    cache.set(key, pending);
  }
  return pending;
}

/** Empty the oEmbed cache. For tests. */
export function clearOembedCache(): void {
  cache.clear();
}
