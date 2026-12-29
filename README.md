# ShopGuard E2E Regression Suite

Playwright UI and API regression tests for ShopGuard, a small demo shop. The shop is in `app/`, so the tests and the application they check live in the same repository.

## Run it locally

You need Node.js 22 or later.

```bash
npm ci
npx playwright install chromium
npx playwright test
```

Playwright starts the shop on http://localhost:3000 by itself. To open the shop by hand, run `npm start`.

| Command | What it runs |
|---|---|
| `npx playwright test --project api` | API tests in `tests/api` |
| `npx playwright test --project ui` | UI tests in `tests/ui` |
| `npm run typecheck` | TypeScript check |

## Test basis

Every test title starts with the ID of the requirement it checks. The requirements are in [docs/requirements.md](docs/requirements.md).

All data is synthetic. Shoppers check out as guests, so the tests use no credentials.
