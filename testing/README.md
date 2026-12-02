# Browser tests

The test suite uses Playwright Test with TypeScript. Markdown scenarios in `testing/scenarios/` are the source of truth; Allure records scenario IDs and test evidence.

## Quick start

Install dependencies from the repository root:

```powershell
npm ci
npx playwright install chromium
```

The Playwright configuration starts the local website with the synthetic Stamp OAuth client. Run:

```powershell
npm test
```

Run a focused test with `npm run test:qr` or `npm run test:stamp`. Use `npm run test:headed` to show Chromium while the suite runs.

## Reports

JUnit XML is written to `testing/results/junit.xml`; Allure results and Playwright artifacts are under `testing/results/`. If Allure CLI is installed, generate an HTML report:

```powershell
allure generate .\testing\results\allure --clean -o .\testing\results\allure-report
```

## Playwright MCP

For locator investigation, run `npm run mcp:browser` (the site must be running). Connect an MCP-compatible agent to `http://127.0.0.1:8931/mcp`. MCP is only for inspecting the live page; the TypeScript Playwright Test runner executes the tests.

See `testing/WORKFLOW.md` for scenario authoring, test implementation, locator repair, and other commands.
