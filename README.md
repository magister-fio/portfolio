# Juan Paolo Ramos — Full-Stack & AI Engineer Portfolio

An original portfolio inspired by the clarity and two-column navigation style of modern engineering portfolios. It is not a pixel-for-pixel copy of any existing website.

## Included

- Responsive sticky profile panel and scrollable content
- Active-section navigation
- Mouse spotlight effect
- About, experience, projects, capabilities, and contact sections
- Professional placeholder content for Juan Paolo Ramos
- Local portfolio-assistant demo with canned answers
- Downloadable placeholder résumé
- Accessible markup, keyboard focus, and reduced-motion handling

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Production build

```bash
npm run build
npm start
```

## Replace placeholders

Search the project for these values:

- `juan@example.com`
- `https://github.com/`
- `https://www.linkedin.com/`
- Placeholder experience and project content in `components/Portfolio.tsx`
- `public/resume-placeholder.txt`

## Add a real AI assistant

The current assistant is intentionally local and requires no API key. Replace `answerPortfolioQuestion()` with a request to a secure server-side API route. Never expose an OpenAI or Anthropic secret directly in browser code.

## Deployment

This project can be deployed to a Node.js host or a Next.js-compatible platform. Add your own domain after deployment.

## Job bid tracker

The portfolio includes a Neon PostgreSQL-backed job tracker at:

```text
/bid
```

Features include:

- Create and edit jobs from one shared dialog
- Delete jobs
- Search across all job fields
- Sort every data column in descending/ascending order
- Automatic creation of the PostgreSQL `jobs` table on first use

Create `.env.local` from `.env.example` and set `DATABASE_URL` to your Neon pooled connection string.
