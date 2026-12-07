# Calculator-only blog drafts

`npm run blog:calculator:draft` creates one **draft** in the CMS. It does not publish a page, invalidate the live website, add a sitemap URL, or request Google indexing.

The workflow runs every day at 9:30 AM India time (04:00 UTC) and can also be started manually from GitHub Actions. A dry run selects and reports the next calculator topic without calling the writing model or touching the database.

## Topic rules

The generator can create only two article types:

- A practical guide for one existing published calculator.
- A comparison between two existing published calculators only when the pair is explicitly configured as related.

It reads the calculator name, description, formula data and existing FAQ data from Turso. It rejects a topic if its generated slug already exists as a draft or published blog. It never selects general news, companies, celebrities, unrelated trends, or a topic without a DevCalc calculator link.

## Editorial safeguards

The writer receives only calculator facts and is instructed not to invent rates, laws, statistics, accuracy claims, company announcements or sources. Generated content must pass deterministic checks for unique headings, 2,000-3,500 useful words and 6-12 substantial sections. Comparisons must contain one clear, fact-based side-by-side table. FAQ blocks are intentionally not generated. A failed draft is not stored.

Every successful result is stored with `status = 'draft'`. Before saving it, the workflow creates one original topic illustration with Cloudflare Workers AI FLUX.1 Schnell and stores that JPEG in the existing private CMS image storage. Review the article and image in the CMS, correct or replace either if necessary, then publish it yourself. Only publishing makes the article visible on DevCalc and eligible for the sitemap.

## Required repository secrets

- `GROQ_API_KEY` (recommended for the current writer), or `NVIDIA_API_KEY`
- `TURSO_DATABASE_URL`
- `TURSO_AUTH_TOKEN`
- `CLOUDFLARE_ACCOUNT_ID`
- `CLOUDFLARE_AI_TOKEN`

Add keys only as GitHub Actions secrets or local environment variables. Never place an API key in a source file, CMS field, browser JavaScript, or Git commit. The workflow uses Groq when `GROQ_API_KEY` exists and otherwise falls back to NVIDIA.

The image prompt forbids text, numbers, fake interfaces, logos and claims. The generated illustration is never treated as evidence; upload a real editorial image through the CMS if the article needs a factual screenshot or source document.
