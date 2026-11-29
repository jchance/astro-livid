# Changelog

## 0.2.0

- `facade` prop: renders a poster and play button, and loads the player when the visitor clicks
- `poster` prop: your own poster image (also turns on facade mode)
- Poster and title come from Livid's oEmbed endpoint at build time; falls back to a plain iframe if the lookup fails
- Click loads the player with `autoplay=true` unless you pass `autoplay={false}`
- `noscript` fallback iframe, keyboard-accessible play button
- `--livid-facade-accent` CSS custom property (set from `color` when given)
- `fetchOembed` helper and `LividOembed` type
- Default mode is unchanged: same markup, no network request

## 0.1.0

- Initial release
- `<Livid id="VIDEO_ID" />` component with a responsive 16:9 iframe wrapper
- `id` accepts a video ID or a full Livid share URL
- Typed camelCase props for all Livid advanced embedding parameters
- `t` prop for a start position, added as a `#t=` hash fragment
- `iframeTitle`, `aspect` and `class` props
- Lazy-loading iframe, no client JavaScript
- `buildEmbedUrl` and `parseVideoId` helpers
- Works with Astro 6 and 7
