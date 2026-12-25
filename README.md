# pranavsricharan.github.io

Source for [pranavsricharan.github.io](https://pranavsricharan.github.io/), a static site built with [Astro](https://astro.build/) and deployed to GitHub Pages by GitHub Actions.

## Requirements

- Node.js 22.23.4 or newer. The repo pins Node 24 in `.nvmrc`, so `nvm use` picks the right version.
- npm (ships with Node).
- Google Chrome at `/usr/bin/google-chrome`, only for the browser checks.

## Run it locally

```sh
nvm use
npm install
npm run dev
```

The dev server runs at http://localhost:4321 and reloads on save.

## Build

```sh
npm run build      # type-check with astro check, then build into dist/
npm run preview    # serve dist/ at http://localhost:4321
```

`dist/` is the whole site, plain HTML, CSS, and JS. It's git-ignored; CI builds its own copy.

## Test

The browser checks load the built site in headless Chrome. They cover the layout at several widths, both themes, the topic filter, links, the 404 page, and console errors.

```sh
npm run build && npm run preview    # in one terminal
npm run test:site                   # in another; checks http://localhost:4321
npm run test:site -- https://pranavsricharan.github.io   # check the live site
```

It prints a `PASS` or `FAIL` line per check and ends with `ALL PASSED` or the number that failed. Some checks expect the current note count, topic counts, and years, so update `tests/regression.cjs` when notes are added or removed.

## Project layout

```
src/data/notes.json          the notes, one entry per post
src/content.config.ts        schema for notes
src/lib/topics.ts            topic list, labels, and hero cycle order
src/lib/notes.ts             social links, note sorting and date formatting
src/layouts/Base.astro       page shell: <head>, theme script, masthead, footer
src/components/              Masthead, Footer, Avatar, NoteItem, TopicFilter
src/pages/                   index (home), notes/index (archive), 404
src/scripts/                 browser code: theme, hats, filter, parallax, nav
src/styles/global.css        all styles
public/                      copied to the site root as-is (favicon)
tests/regression.cjs         browser checks
.github/workflows/deploy.yml build and deploy workflow
```

## Add a note

Add an entry to `src/data/notes.json`:

```json
{
  "id": "2027-01-short-slug",
  "date": "2027-01-15",
  "topic": "backend",
  "title": "Cover line of the post",
  "summary": "One sentence about it.",
  "instagram": "https://www.instagram.com/p/SHORTCODE/",
  "threads": "https://www.threads.com/@anotheraveragedev/post/CODE"
}
```

- `id` must be unique. Use `YYYY-MM-` plus a short slug.
- `topic` must be one of `general`, `backend`, `ai`, `devops`, or `security`. The build fails on anything else.
- `instagram` and `threads` are optional. Without `instagram`, the note links to the Instagram profile.
- Order in the file doesn't matter. The site sorts by date, and the note count and "since" year update on their own.

## Deploy

Pushing to `main` deploys the site. The workflow in `.github/workflows/deploy.yml` has two jobs:

1. **build**: `withastro/action` installs dependencies with the lockfile, runs `npm run build`, and uploads `dist/` as a Pages artifact.
2. **deploy**: `actions/deploy-pages` publishes that artifact.

A full run takes about 30 seconds. To redeploy without a new commit, use **Actions → Deploy to GitHub Pages → Run workflow**, or run `gh workflow run deploy.yml`.

## GitHub settings

These are set once. Check them if a deploy fails or the repo is recreated.

| Setting | Where | Value |
|---|---|---|
| Pages source | Settings → Pages → Build and deployment | **GitHub Actions** (not "Deploy from a branch") |
| Default branch | Settings → General | `main` |
| `github-pages` environment | Settings → Environments → github-pages | Deployment branches limited to `main` |
| Enforce HTTPS | Settings → Pages | On |

The workflow asks for only the permissions it needs (`contents: read`, `pages: write`, `id-token: write`), so the repo's default workflow permissions don't matter here.

If the deploy branch changes, update both the `branches` list in `deploy.yml` and the `github-pages` environment's branch rule. Otherwise the deploy job is rejected.

The site is served from the domain root, so `astro.config.mjs` sets `site` and no `base`.

### Custom domain (not set up)

1. Add the domain under **Settings → Pages → Custom domain**, and set up DNS as described in [GitHub's guide](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site).
2. Change `site` in `astro.config.mjs` to the new URL.

With an Actions deploy, the domain is stored in the Pages settings, so a `CNAME` file isn't needed.

## Costs and limits

This all runs on GitHub's free tier. Actions minutes are free for public repositories. Pages allows up to 1 GB per published site and has a soft limit of 100 GB of bandwidth a month; this site is under 100 KB. See [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits).
