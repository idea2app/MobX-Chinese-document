# MobX documentation

The MobX documentation site, adapted to the Vite + Vinext/App Router and MDX architecture used by [Idea React's document app][1].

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

English documentation is sourced from [mobxjs/mobx][2]. Chinese translations are sourced from [mobxjs/zh.mobx.js.org][3]. See the upstream repositories for their licensing and attribution.

Each documentation Markdown file is exposed as an App Router `page.mdx` route under `app/`; the source `README.md` is the site home page. Documentation illustrations and logos are referenced directly from the official MobX website rather than copied into `public/assets/`. The imported English source snapshot is `mobxjs/mobx@781f621`, and the translation snapshot is `mobxjs/zh.mobx.js.org@08a9397`. The Chinese pages preserve the official translations where applicable and include translations of newer English content, including `migrating-from-6-to-7` and `react-compiler`.

[1]: https://github.com/idea2app/Idea-React/tree/docs/overlay-example-docs/document
[2]: https://github.com/mobxjs/mobx/tree/main/docs
[3]: https://github.com/mobxjs/zh.mobx.js.org/tree/main/docs
