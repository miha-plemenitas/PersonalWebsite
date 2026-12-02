# Test workflow

Use this guide to write scenarios, implement or repair tests, and run the TypeScript Playwright suite.

## What the tools do

- **Playwright Test + TypeScript** run the automated tests.
- **Playwright MCP** lets an agent inspect the live local site when investigating a locator. It does not execute the test suite.
- **Scenarios** describe expected user-visible behavior. **Page objects** hold browser actions and locators. **Test specs** perform steps and assertions. **Fixtures** provide deterministic test data and mocks.

## Run tests

From the repository root, run:

```powershell
npm test
```

The Playwright configuration starts the site with the synthetic Stamp test client ID and stops it after the run. You do not need to start a separate website process for the tests.

Useful commands:

| Goal | Command |
|---|---|
| Run QR test | `npm run test:qr` |
| Run Stamp test | `npm run test:stamp` |
| Run all tests with a visible Chromium window | `npm run test:headed` |
| Generate an Allure HTML report (if Allure CLI is installed) | `allure generate .\testing\results\allure --clean -o .\testing\results\allure-report` |

Set `WEBSITE_BASE_URL` if testing a site at a different URL; in that case, the test runner will not start the local site. The test runner launches its own isolated Chromium context and does not need Playwright MCP.

## Starting from scratch as a new agent

1. Read `testing/AGENTS.md` and this workflow.
2. Read the relevant scenario in `testing/scenarios/`.
3. Find its matching `testing/tests/*.spec.ts` and related page object or fixture. Follow their setup, assertions, naming, and cleanup patterns.
4. Check `testing/playwright.config.ts` for runner settings and `package.json` for available commands.
5. Run the relevant existing test before making changes; the default configuration starts the local site automatically.

When adding a test, confirm the expected user-visible behavior and exact test data first. Ask for clarification rather than inventing requirements.

## Scenario and test tasks

### Rewrite an existing scenario

- Keep its stable ID and approved behavior.
- Make preconditions, test data, actions, and expected results clear and specific.
- Keep locators and implementation details out of the scenario.
- Check that the linked test still verifies the same behavior.

### Correct an existing scenario

- Correct inaccurate, incomplete, or contradictory wording without silently changing expected behavior.
- Keep its ID and compare it with the linked test.
- Ask for clarification if the intended behavior is uncertain.

### Write a new scenario

- Confirm the intended behavior and data first.
- Create `testing/scenarios/{ID}.md` from `testing/scenarios/TEMPLATE.md`.
- Assign a unique stable ID and document preconditions, test data, observable steps, expected results, and the planned TypeScript test file.

### Write or update an automated test

- Treat the scenario as the specification; do not weaken or invent expected results.
- Implement browser actions and locators in a page object under `testing/tests/`.
- Implement test steps and assertions in a `*.spec.ts` file. Use the same scenario ID in its Allure label.
- Keep external services mocked with synthetic data and use isolated browser contexts.
- Run the focused test, then related tests where relevant. Review the diff and report failures honestly.

## Investigate a locator failure

1. Reproduce the failure by running the focused test.
2. If the failure is a locator issue, inspect the live local page using Playwright MCP and a page snapshot.
3. Identify the control by accessible role/name, label, or text. Do not search application source code for selectors.
4. Update the TypeScript page object's locator. Prefer semantic locators; use CSS only when necessary and XPath as a last resort. Never guess a selector if the page does not provide enough information—report the blocker.
5. Rerun the affected test and related tests. Report the old locator, new locator, and result.

If the control works but its result is wrong, leave the test failing and report the product issue. Do not weaken assertions, add retries or sleeps, skip tests, or change application behavior to make it pass.

### Start Playwright MCP when needed

Run this from the repository root:

```powershell
npm run mcp:browser
```

The service opens an isolated visible Chromium browser on port `8931`. Connect an MCP-compatible client to `http://127.0.0.1:8931/mcp`. The MCP service is for local inspection only; the test runner uses its own browser.

## When a test is done

- The scenario and TypeScript test describe the same behavior and use the same ID.
- The relevant tests pass, or any product failure is clearly reported.
- Test data and external-service behavior are isolated and synthetic.
- The diff contains only changes needed for the task.
