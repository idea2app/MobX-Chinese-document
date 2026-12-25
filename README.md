# MobX documentation

The MobX documentation site, adapted to the Vite + Vinext/App Router and MDX architecture used by [Idea React's document app](https://github.com/idea2app/Idea-React/tree/docs/overlay-example-docs/document).

## Development

```sh
pnpm install
pnpm dev
```

Build and preview the static site with:

```sh
pnpm build
pnpm start
```

English documentation is sourced from [mobxjs/mobx](https://github.com/mobxjs/mobx/tree/main/docs). Chinese translations are sourced from [mobxjs/zh.mobx.js.org](https://github.com/mobxjs/zh.mobx.js.org/tree/main/docs). See the upstream repositories for their licensing and attribution.

Each documentation Markdown file is exposed as an App Router `page.mdx` route under `app/`; the source `README.md` is the site home page. Documentation illustrations and logos are referenced directly from the official MobX website rather than copied into `public/assets/`. The imported English source snapshot is `mobxjs/mobx@781f621`, and the translation snapshot is `mobxjs/zh.mobx.js.org@08a9397`. The translation source contains 51 matching pages; `migrating-from-6-to-7` and `react-compiler` remain in English because no same-name Chinese pages exist.
