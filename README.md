# astro-livid

An Astro component for embedding [Livid](https://livid.com) videos. Livid is ad-free video hosting and a good Vimeo alternative. `<Livid />` renders a responsive, lazy-loaded iframe with typed props for every one of Livid's [advanced embedding parameters](https://support.livid.com/article/46-advanced-embedding-parameters). There's no client JavaScript and nothing to configure.

It works with Astro 6 and 7. If your site runs on Jekyll, see the sister project, [jekyll-livid](https://github.com/jchance/jekyll-livid).

## Install

```bash
npm install astro-livid
```

Or with pnpm:

```bash
pnpm add astro-livid
```

There's no integration to add to `astro.config.mjs`.

## Usage

### Basic embed

```astro
---
import { Livid } from 'astro-livid';
---

<Livid id="YEsVONDwAoi8" />
```

`id` takes the video ID or the full share URL, so both of these work:

```astro
<Livid id="YEsVONDwAoi8" />
<Livid id="https://livid.com/watch/YEsVONDwAoi8" />
```

### With parameters

Props are the camelCase versions of Livid's parameters (`livid_logo` becomes `lividLogo`, `quality_selector` becomes `qualitySelector`). They're typed, so your editor autocompletes them. Booleans work bare:

```astro
<Livid id="YEsVONDwAoi8" autoplay muted loop />
<Livid id="YEsVONDwAoi8" pip speed title={false} />
<Livid id="YEsVONDwAoi8" color="ff0000" controls={false} />
<Livid id="YEsVONDwAoi8" dnt />
```

### In MDX

The same import works in MDX files:

```mdx
import { Livid } from 'astro-livid';

Here's the walkthrough:

<Livid id="YEsVONDwAoi8" />
```

### Start time

`t` is the start position in seconds. It's added to the URL as a hash fragment (`#t=30`). Every other prop goes in the query string.

```astro
<Livid id="YEsVONDwAoi8" t={30} />
```

### Aspect ratio

The wrapper uses a `16/9` CSS `aspect-ratio` by default. Pass `aspect` to change it, for example for vertical video:

```astro
<Livid id="YEsVONDwAoi8" aspect="9/16" />
```

### Accessible name

`iframeTitle` sets the iframe's accessible name. It defaults to "Livid video". It's separate from `title`, which shows or hides the video's title inside the player.

```astro
<Livid id="YEsVONDwAoi8" iframeTitle="Board meeting, October 2026" />
```

## Props

Besides the embedding parameters below, the component takes `id` (required), `iframeTitle` (default `"Livid video"`), `aspect` (default `16/9`) and `class`.

Parameters marked Pro/Premium only take effect on videos from a Livid Pro or Premium account. The Livid default is the value the player uses when you leave the prop out. Livid's own [reference](https://support.livid.com/article/46-advanced-embedding-parameters) is the source of truth if something changes on their end.

| Prop | Values | Livid default | Notes |
|------|--------|---------------|-------|
| `airplay` | boolean | true | AirPlay button (Safari only). Pro/Premium. |
| `autoplay` | boolean | false | Start playing on load. Browsers usually require `muted` too. |
| `background` | boolean | false | Background mode: no controls, looped, autoplaying and muted. Pro/Premium. |
| `cc` | boolean | true | Closed captions button. Pro/Premium. |
| `chromecast` | boolean | true | Chromecast button. Pro/Premium. |
| `color` | hex code | | Player accent color, with or without the leading `#`. Pro/Premium. |
| `colors` | up to 4 hex codes | | An array or a comma-separated string. Pro/Premium. |
| `controls` | boolean | true | Show the player controls. Pro/Premium. |
| `customLogo` | boolean | the video's setting | Show your custom logo. Pro/Premium. |
| `dnt` | boolean | false | Do not track. Turns off analytics for this embed. |
| `fullscreen` | boolean | true | Fullscreen button. Pro/Premium. |
| `initialQuality` | `240p` to `4k` | | Quality the player starts at. Pro/Premium. |
| `keyboard` | boolean | true | Keyboard shortcuts. |
| `lividLogo` | boolean | true | Show the Livid logo. Pro/Premium. |
| `loop` | boolean | false | Loop the video. |
| `maxQuality` | `240p` to `4k` | | Highest quality the player may use. Pro/Premium. |
| `minQuality` | `240p` to `4k` | | Lowest quality the player may use. Pro/Premium. |
| `muted` | boolean | false | Start muted. |
| `pip` | boolean | true | Picture-in-picture button. Pro/Premium. |
| `playButtonPosition` | `auto`, `bottom`, `center` | auto | Where the play button sits. Pro/Premium. |
| `playsinline` | boolean | true | Play inline on mobile instead of going fullscreen. |
| `preload` | `auto`, `metadata`, `none` | none | How much of the video to load before play. |
| `progressBar` | boolean | true | Progress bar. Pro/Premium. |
| `quality` | `240p` to `4k` | | Fixed quality for the player. Pro/Premium. |
| `qualitySelector` | boolean | true | Quality selector menu. Pro/Premium. |
| `share` | boolean | true | Share button. Pro/Premium. |
| `speed` | boolean | true | Playback speed control. Pro/Premium. |
| `t` | seconds | 0 | Start position. Added to the URL as `#t=N`. |
| `timeDisplay` | boolean | false | Show the time display. Pro/Premium. |
| `title` | boolean | true | Show the video's title in the player. Pro/Premium. |
| `transparent` | boolean | true | Transparent player background. |
| `volume` | boolean | true | Volume control. Pro/Premium. |

The quality values are `240p`, `360p`, `540p`, `720p`, `1080p`, `2k` and `4k`.

## Styling

The component outputs a `div` with the class `livid-embed` around a responsive iframe. It adds no margin, on purpose: every site has its own spacing scale.

If the embed sits too close to the content below it, add a rule to your CSS:

```css
.livid-embed {
  margin-bottom: 32px; /* adjust to match your site's paragraph spacing */
}
```

Astro scopes component styles, so put this in a global stylesheet or a `<style is:global>` block.

## URL Helpers

If you want the embed URL without the component, the package also exports two functions:

```ts
import { buildEmbedUrl, parseVideoId } from 'astro-livid';

parseVideoId('https://livid.com/watch/YEsVONDwAoi8'); // 'YEsVONDwAoi8'

buildEmbedUrl('YEsVONDwAoi8', { autoplay: true, muted: true, t: 30 });
// 'https://livid.com/embed/YEsVONDwAoi8?autoplay=true&muted=true#t=30'
```

`buildEmbedUrl(id, params)` takes the same params as the component's props. The types `LividParams` and `LividQuality` are exported too.

## Development

The project uses Node 24 (see `.nvmrc`) and pnpm.

```bash
pnpm install
pnpm test
```

Run the demo site in `demo/`:

```bash
pnpm demo
```

## License

MIT. astro-livid isn't affiliated with Livid.
