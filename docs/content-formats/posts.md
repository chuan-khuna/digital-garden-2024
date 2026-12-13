# How to Manage Posts and Notes

Both collections (`posts` and `notes`) use the **same schema** (`articleSchema`).
The only difference is where files live.

| Collection | Source directory                  |
| ---------- | --------------------------------- |
| `posts`    | `src/content/posts/**/*.{md,mdx}` |
| `notes`    | `src/content/notes/**/*.{md,mdx}` |

---

## Frontmatter schema

Defined in: `src/content/collection-definitions/common-fields/_article.ts`

```yaml
---
title: string # required
description: string # optional
date: string # optional — created date, format: YYYY-MM-DD (UK display: DD/MM/YYYY)
updated: string # optional — last updated date, same format
aliases: [string, ...] # optional — alternative names for backlink matching
tags: [string, ...] # optional
stage: seedling | budding | evergreen # optional
ogStyle: default | default-dark | particle # optional, default: 'default'
llmAssistedLevel: assist | generate # optional — omit for no AI label
---
```

### Field notes

- **`updated`** — Shown as "Updated …" on the garden card and in the post header, but only when it differs from `date`; set to the same day, it is hidden.
- **`stage`** — Evergreen note maturity level. Use `seedling` for new drafts, `budding` for developing ideas, `evergreen` for polished notes.
- **`aliases`** — Used by the bidirectional link system (`src/utils/bidirectional-link.ts`) to match `[[wiki-links]]` that reference this note by a different name.
- **`ogStyle`** — Controls the OG image style. `default` is light, `default-dark` is dark, `particle` is animated particles.
- **`llmAssistedLevel`** — Shows an AI label under the title. `assist`: an LLM helped rephrase, paraphrase and summarise my own notes ("Written with AI assistance"). `generate`: an LLM summarised the material and I posted it, with no personal opinion of mine ("Summarised by AI"); it is not auto-generated content. Omit the field for no label. Replaces the old boolean `llmAssisted`.

---

## Example frontmatter

```yaml
---
title: 'Monads in Haskell'
description: 'A gentle introduction to monads through Haskell examples'
date: '2024-12-10'
updated: '2025-01-15'
tags: ['haskell', 'functional-programming', 'monads']
stage: 'budding'
aliases: ['monad', 'haskell-monad']
ogStyle: 'default'
llmAssistedLevel: 'assist'
---
```

---

## Wiki links in content

Use `[[note-title]]` or `[[note-title:custom display text]]` within the MDX body.
The remark-wiki-link plugin resolves them to `/posts/{slug}`.

```mdx
See also [[monads in haskell]] or [[monads in haskell:this post about monads]].
```

---

## Table of contents

Every post gets a table of contents built from its `##` and `###` headings
(`TableOfContents.astro`, fed by the `headings` from `render(entry)`). At `xl`
and wider it is a sticky list in the right gutter that highlights the section
in view; below that it is a collapsible "Contents" block under the post header.
A post with fewer than two such headings shows none.

---

## Diagrams

Write a Mermaid diagram with the `Mermaid` component (MDX only). It is
rendered to SVG by [Pele](https://pele.run) at build time, so a broken diagram
fails the build with Pele's error. Colours follow the colour preset and the
theme toggle. The toolbar zooms, fits, copies the Mermaid source, downloads SVG
or PNG and expands the diagram to the full page.

```mdx
import Mermaid from '@/components/Mermaid.astro'

<Mermaid
  title="OG image pipeline"
  code={`flowchart LR
  post[Post frontmatter] --> png[og/posts/<id>.png]
  class png accent`}
/>
```

`title` (optional) shows in the toolbar and names the downloaded file;
`height` (optional, default 640) caps the inline height in px.
`class <node> accent` highlights a node.

---

## Photo galleries

Show several photos together with the `Gallery` component (MDX only). It shows
one large photo with its description as plain text under it, a `<` and a `>`
button on each side, a `01 / 03` counter, and a strip of thumbnails below that
works like pagination. Click a button or a thumbnail, or press the Left and
Right arrow keys on a thumbnail, to change the photo. The strip scrolls to keep
the shown photo in view, and it scrolls sideways when it is wider than the
page. Click the large photo to see it full size in a modal; click outside the
photo, press Esc or use the close button to go back. Put the image files next to the post, import each one, and pass them as
`images`. Astro optimises imported images at build time.

```mdx
import Gallery from '@/components/Gallery.astro'
import bowl from './matcha-bowl.jpg'
import pouch from './matcha-pouch.jpg'

<Gallery
  title="Matcha"
  images={[
    { path: bowl, description: 'A bowl of matcha with a small sweet.' },
    { path: pouch, description: 'A pouch of MTCH matcha.' },
  ]}
/>
```

`title` (optional) shows above the photo. Each item in `images` has `path` (an
imported image, or a URL string) and `description` (the alt text, and the
caption under the photo). For a URL string, also give `width` and `height` (the
photo's size in px); an imported image knows its own size. The photo shows
whole, up to 36rem tall. Without JavaScript the first photo shows.
Photos load lazily. While a photo loads, a tinted box the size of the photo
holds its place, so the gallery does not shrink and the thumbnails do not jump;
a URL photo without `width` and `height` gets no box. The photos next to the
shown one start loading when the gallery comes near the screen, so the arrows
usually show a photo that has already arrived. The modal opens with the photo
already on the page and swaps in the full size file when it is ready.
Resize phone photos first (about 1400 px wide) and strip their metadata, which
can hold GPS coordinates.

---

## Highlights

Draw attention to a phrase with the `Highlight` component (MDX only). It uses
[Rough Notation](https://roughnotation.com) to draw a hand-made mark over the
text when the text scrolls into view. The mark uses the accent colour of the
colour preset. With reduced motion the mark appears at once, without the drawing.

```mdx
import Highlight from '@/components/Highlight.astro'

It is <Highlight>high in umami and sweet</Highlight>, and <Highlight type="underline">worth it</Highlight>.
```

`type` (optional, default `highlight`) is a Rough Notation type: `highlight`,
`underline`, `box`, `circle`, `strike-through`, `crossed-off` or `bracket`.
`strength` (optional, default 35) is how strong the colour is, in percent of the
accent colour. `animate` (optional, default `true`) set to `false` shows the mark at
once, without the drawing. Use it sparingly: a few marks in a post.

---

## Keyboard shortcuts

Write a key combination with the `Kbd` component (MDX only). Each key renders
as a `<kbd>` styled with the theme colours, joined by `+`.

```mdx
import Kbd from '@/components/Kbd.astro'

Press <Kbd keys={['Ctrl', 'P']} /> (<Kbd keys={['⌘', 'P']} /> on the Mac).
```

Keep shortcuts out of `title` and headings: those are plain text.
