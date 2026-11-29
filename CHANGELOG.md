# Changelog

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
