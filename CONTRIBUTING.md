# Contributing

Thanks for your interest in improving `astro-livid`.

## Before submitting changes

1. Keep the scope narrow and focused on Livid video embedding.
2. Add or update tests for behavior changes.
3. Run the test suite before opening a pull request.

## Local development

You'll need Node 24 (see `.nvmrc`) and pnpm.

```bash
pnpm install
pnpm test
```

To try changes in a real Astro site, run the demo in `demo/`:

```bash
pnpm demo
```

## Design philosophy

- One component, one job: embed Livid videos cleanly
- Every advanced parameter is a typed prop and gets passed through to the iframe src
- No client JavaScript and no dependencies beyond Astro itself
