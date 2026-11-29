# Test workflow

Use this guide for everyday test work: running tests, adding a test, or investigating a failure.

## What the tools do

- **Playwright Java + TestNG** run the automated tests.
- **Playwright MCP** is an optional browser service for an agent to inspect the live local site, mainly when a locator fails. It does not run the Java tests.
- **Scenarios** describe expected behavior. **Page objects** hold browser actions and locators. **Test classes** perform steps and assertions.

## Starting from scratch as a new agent

Before changing tests, get oriented in this order:

1. Read `testing/AGENTS.md` for the safety rules and `testing/README.md` for a quick setup overview.
2. Read this workflow, then open the relevant scenario in `testing/scenarios/`.
3. Find the matching Java test and page object under `testing/src/test/java/website/testing/`. Use them as the working example for browser setup, assertions, locators, and cleanup.
4. Check `testing/pom.xml` for Java test dependencies and `package.json` for the commands this project actually provides.
5. Start the site and run the relevant existing test before making changes. This confirms the environment works and gives you a baseline.

When adding a test, first agree on the user-visible behavior and test data. Write the scenario, then implement its page object and TestNG test by following the nearest existing example. Keep the scenario ID consistent across the scenario and Allure label. Run the new test, then related tests, and report what passed or failed.

If setup fails, check that Node.js/npm and JDK 17 are available, install npm dependencies with `npm ci`, and install Playwright Chromium using the command in the setup section of `testing/REPLICATION-GUIDE.md`. Do not invent new scripts or configuration before checking the existing files listed above.

## Run tests

From the repository root, start the site in one terminal:

```powershell
npm run dev
```

For tests that need the synthetic Stamp client ID, start it with:

```powershell
npm run dev:test
```

Then, in another terminal, run:

```powershell
npm test
```

Useful alternatives:

| Goal | Command |
|---|---|
| Run QR tests | `npm run test:qr` |
| Run one Java test class | `cd testing; .\mvnw.cmd -Dtest=ClassName test` |
| Show the browser while a test runs | Add `-Dheaded=true` to the Maven command |
| Generate an Allure report (if Allure CLI is installed) | `cd testing; allure generate .\target\allure-results --clean -o .\target\allure-report` |

The test suite launches its own Chromium browser. Start the website first; the Java tests do not need Playwright MCP.

## Scenario and test tasks

The testing agent is responsible for these related tasks:

### Rewrite an existing scenario

- Keep its stable ID and preserve the approved user-visible behavior.
- Make the preconditions, test data, actions, and expected results clear and specific.
- Keep implementation details and locators out of the scenario.
- Check that its linked Java test still represents the same behavior. Update the test only if needed to reflect the scenario, and do not silently change the approved behavior.

### Correct an existing scenario

- Fix inaccurate, incomplete, or contradictory wording while preserving the intended behavior and ID.
- Compare the correction with the linked automated test so the two remain consistent.
- If the intended behavior is uncertain or the correction would change expected behavior, ask for clarification instead of guessing.

### Write a new scenario

- Confirm the expected user-visible behavior and test data first. Ask for clarification if requirements are missing or ambiguous.
- Create a file in `testing/scenarios/` using `TEMPLATE.md`.
- Assign a unique stable ID. Include preconditions, exact test data where relevant, observable action/expected-result steps, and the planned Java test reference.
- Describe behavior, not selectors or implementation details.

### Write or update an automated test from a scenario

- Use the scenario as the behavioral specification; do not invent or weaken expected results.
- Find the closest existing Java test and page object, and follow their setup, isolation, cleanup, and naming patterns.
- Put locators and browser actions in the page object; put test steps and assertions in the TestNG test.
- Use the same scenario ID in the scenario file and the test's Allure label.
- Run the focused test, then related tests when relevant. Report failures honestly.

For any of these tasks, review the diff and keep it limited to the requested scenario and test work. A scenario-only edit does not require changing a test unless the test no longer matches the approved scenario.

### Useful file outlines

- `testing/scenarios/TEMPLATE.md` — outline for a scenario: ID/title, preconditions, test data, action/expected-result steps, and automation reference.
- `testing/src/test/java/website/testing/*Page.java` — page object outline: page reference, locators, navigation, user actions, and focused expectations.
- `testing/src/test/java/website/testing/*Tests.java` — test outline: create an isolated browser context, create the page object, execute readable steps, assert results, and close resources.
- `testing/src/test/java/website/testing/*Fixture.java` — optional outline for deterministic mocks of external services.

Follow the nearest existing test and page object when adding files; they contain the project's working Java setup and conventions.

## Investigate a locator failure

1. Run the specific failing test and confirm it fails at the locator.
2. If the failure is a locator issue, inspect the live local page with Playwright MCP. Use a page snapshot to identify the control by role/name, label, or text.
3. Do not search application source code for selectors. The rendered page is the source of truth for a locator.
4. Update the page object's locator, preferring an exact role/name or label. Use CSS only when semantic locators are not available; XPath is a last resort.
5. Rerun the same test and relevant related tests. Check that the change is limited to the intended locator.
6. Report the old locator, new locator, and test result.

If the control works but its result is wrong, leave the test failing and report the product issue. Do not change assertions, add retries or sleeps, skip the test, or modify application behavior to make it pass.

### Start Playwright MCP when needed

Start the site first, then run this from the repository root in another terminal:

```powershell
npm run mcp:browser
```

The service opens an isolated, visible Playwright Chromium browser on port `8931`. Connect an MCP-compatible client to:

```text
http://127.0.0.1:8931/mcp
```

The service is for local investigation only; the Java test runner uses its own browser. Its launch command is in `package.json`; `testing/playwright-mcp.jsonc` documents the shared configuration.

## When a test is done

- The scenario and Java test describe the same behavior and share the same ID.
- The relevant tests pass, or any remaining product failure is clearly reported.
- Test data and external-service behavior are isolated and synthetic.
- The diff contains only changes needed for the task.
