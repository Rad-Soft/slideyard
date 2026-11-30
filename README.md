# Slideyard

Slideyard is an open-source Next.js starter for presentations you can read, share, or present live. Build a deck with Markdown, MDX, and React in the same project.

[See the homepage](https://slideyard.radsoft.tech/) · [Open the demo deck](https://slideyard.radsoft.tech/demo) · [Try presenter view](https://slideyard.radsoft.tech/demo/presenter)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="public/product/presenter-dark.webp">
  <img src="public/product/presenter-light.webp" alt="Slideyard presenter view with current and next slide previews, a timer, and speaker notes." width="900">
</picture>

## Start a deck

```sh
bun install --frozen-lockfile
bun run dev
```

Open http://localhost:3000/deck and edit `content/deck.ts`. The starter opens with an empty deck. Once you add slides, the root URL opens your presentation directly.

1. Put `.md`, `.mdx`, or `.tsx` files in `content/` and import them into `content/deck.ts`. Use files you trust because MDX can execute React and JavaScript. A React slide should export a component. Add `"use client"` to the component file when it uses browser APIs, state, or event handlers.
2. Add each import to the `slides` array with an `id`, `title`, and `content` component. The array controls the order. IDs must be unique lowercase slugs such as `opening` and become links such as `/#opening`.
3. Set `layout` to `standard` for a padded slide, `title` for vertically centered content, or `canvas` to control the whole slide. Add an optional `notes` string for the presenter.
4. Customize the CSS variables in `app/globals.css`. Change the layouts in `components/slide-frame.tsx`, and register shared MDX components in `mdx-components.tsx`.

## Present

Click **Present** or press **P** to start from the selected slide. Use the arrow keys, Page Up, Page Down, Space, Home, or End. Press **Esc** to return to the deck. While fullscreen, the first press exits fullscreen. Interactive widgets that handle their own keys can set `data-slideyard-keys` on their wrapper.

Open **Presenter** for speaker notes, current and next previews, and an elapsed timer. Click **Open audience** to launch a synced audience window. Both windows must use the same browser profile and origin. Each presenter tab opens its own session and reconnects to it after a reload. Speaker notes render on the presenter route. Anyone with access to that route can read them, so use local hosting or protect the route for confidential notes.

## Check and build

```sh
bun run lint
bun run typecheck
bun run build
bun run start
```

Deploy the Next.js production build to a Next.js host. Use HTTPS so the presenter can create an audience session. Localhost also works.

## Dependency upgrades

Run `bun run deps:check` to see available releases and audit dependencies. Use `bun run deps:validate` before opening an upgrade PR. The [upgrade guide](docs/dependency-upgrades.md) covers which packages to update together and what to test.

## Brand

See the [brand guidelines](docs/brand-guidelines.md) for the logo, type, and palette.

## License

MIT.
