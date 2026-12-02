# Replicate the TypeScript test setup

Use this guide to set up the browser tests in a fresh copy of the repository. For everyday tasks, use `testing/WORKFLOW.md`.

## Requirements

- An agent/code-editing environment with access to this repository and permission to run local commands.
- Node.js 22.x and npm.
- Git.
- Network access on first setup to install npm packages and browser binaries.
- Microsoft Edge is not required. The test runner and MCP investigation service use Playwright Chromium.

Playwright Test, Allure Playwright reporting, ZXing QR decoding, PNG parsing, and the website dependencies are declared in `package.json` and `package-lock.json`. The Maven/Java test runtime is no longer used.

## Install

From the repository root:

```powershell
npm ci
npx playwright install chromium
```

Verify Node and npm are available:

```powershell
node --version
npm --version
```

## Run

The Playwright configuration starts and stops the local website with the synthetic test client ID. Run tests from the repository root:

```powershell
npm test
```

For individual tests, use `npm run test:qr` or `npm run test:stamp`. Set `WEBSITE_BASE_URL` if the site is served from a different local URL.

## Optional: Playwright MCP locator investigation

Playwright MCP is not required to write tests or execute them. It is used to inspect the live local page when investigating a locator failure.

1. Start the website separately with `npm run dev:test`.
2. Run `npm run mcp:browser` from the repository root.
3. Configure the agent's MCP client to connect to `http://127.0.0.1:8931/mcp`.

The service is launched by the `mcp:browser` script in `package.json` and uses Chromium with TypeScript code generation. Its browser is separate from the test runner's browser.

## Important files

- `testing/AGENTS.md` — rules for agents working on tests.
- `testing/WORKFLOW.md` — everyday scenario, test, run, and repair instructions.
- `testing/scenarios/` — Markdown scenarios and the scenario template.
- `testing/tests/` — TypeScript specs, page objects, and synthetic fixtures.
- `testing/playwright.config.ts` — browser, reporting, and runner configuration.
- `package.json` and `package-lock.json` — dependencies and commands.
- `testing/playwright-mcp.jsonc` — shared MCP launch configuration reference.

## Reports

JUnit XML is written to `testing/results/junit.xml`; Allure results and Playwright artifacts are under `testing/results/`. Allure CLI is optional and must be installed separately to generate an HTML report.
