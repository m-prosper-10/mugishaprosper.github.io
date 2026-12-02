# Mugisha Prosper — Portfolio

A minimal personal site for projects, research papers, and technical writing. Built as a static Next.js app with monochrome styling, dark and light themes, and Markdown + LaTeX math support.

## Stack

- **Next.js 16** — App Router with static export (`output: "export"`)
- **React 19** & **TypeScript**
- **Tailwind CSS v4** — Monochrome theme tokens and fluid typography
- **Framer Motion** — Subtle page and navigation transitions
- **KaTeX** — Inline and block math rendering for essays and papers
- **SN Pro** — Primary typeface

## Structure

```text
content/
├── blogs/                      # Technical essays (.mdx)
└── research/                   # Research papers (.mdx)

src/
├── app/
│   ├── blogs/                  # Writing archive and article pages
│   ├── projects/               # Projects listing
│   ├── research/               # Research listing and paper pages
│   ├── globals.css             # Theme variables, typography scale, scrollbar
│   ├── layout.tsx              # Root layout, header/footer shell, theme init
│   └── page.tsx                # Index page
├── components/
│   ├── sections/               # Hero, HomeTabs, Footer
│   ├── BlogsArchiveClient.tsx  # Topic filter and date sort
│   ├── Header.tsx              # Navigation and mobile drawer
│   ├── MarkdownRenderer.tsx    # Markdown, tables, code blocks, and math
│   ├── MathFormula.tsx         # KaTeX formula wrapper
│   └── ThemeToggle.tsx         # Light/dark toggle
├── contexts/
│   └── theme-context.tsx       # System-aware theme state
└── lib/
    ├── blogs.ts                # Blog loaders
    ├── content.ts              # Shared frontmatter, date, and reading-time helpers
    ├── data.ts                 # Site metadata, contact links, and projects
    └── research.ts             # Research loaders
```

## Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command | Purpose |
| :--- | :--- |
| `npm run dev` | Start the local dev server |
| `npm run build` | Generate the static production build in `out/` |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |

## Adding Content

- **Writing:** Add a `.mdx` file in `content/blogs/` with `title`, `date`, `summary`, `tags`, and `published` frontmatter.
- **Research:** Add a `.mdx` file in `content/research/` with paper metadata and body content.
- **Projects & Links:** Edit `src/lib/data.ts`.

## Deployment

Configured for static export (`out/`) via GitHub Pages (`.github/workflows/nextjs.yml`) or Vercel.

## License

[MIT](LICENSE)
