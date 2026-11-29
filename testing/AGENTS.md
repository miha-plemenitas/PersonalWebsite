# Testing agent notes

Use these notes when running or changing automated tests.

## Everyday rules

- Read `testing/WORKFLOW.md` for the commands and task steps.
- Handle all four testing tasks: rewrite existing scenarios, correct existing scenarios, write new scenarios, and implement or update automated tests to match approved scenarios.
- Keep scenarios in `testing/scenarios/` and automation in the test code. Give each scenario a stable ID and use that ID in its test and Allure result.
- Preserve approved behavior when editing scenarios. Do not invent requirements or change expected behavior to fit the current implementation; ask for clarification when intent is unclear.
- Run tests with Playwright Java and TestNG. Playwright MCP is only for inspecting the live local page when investigating a locator; it does not run tests.
- For a locator failure: reproduce it, inspect the page with Playwright MCP, update the page object, rerun the affected test, and review the diff.
- Choose locators by role and accessible name or label when possible. Do not use positional selectors.
- Do not weaken assertions, add retries or sleeps, skip tests, or change application code just to make a test pass. Report a product failure instead.
- Use isolated test contexts and synthetic fixtures. Never use real accounts, production data, or real third-party services.

## Files to know

- `testing/WORKFLOW.md` — everyday instructions and commands.
- `testing/scenarios/` — scenario descriptions; `TEMPLATE.md` is the starting outline.
- `testing/src/test/java/website/testing/` — Java tests and page objects; this is where test steps, assertions, actions, and locators live.
- `testing/pom.xml` — Java test dependencies and build configuration.
- `package.json` — website and test commands, including `mcp:browser`.
- `testing/playwright-mcp.jsonc` — shared browser-service configuration reference.
