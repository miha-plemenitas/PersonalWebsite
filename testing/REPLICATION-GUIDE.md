# Replicate the test setup

Use this guide to set up the automated browser tests in a fresh copy of the project or a similar environment. For normal test work, use `testing/WORKFLOW.md` instead.

## What must be installed or available

### Required for local scenario and test work

- **An agent/code-editing environment** with access to this repository's files and permission to run local commands.
- **Node.js 22.x and npm**, to install dependencies and start the website.
- **JDK 17**, to compile and run the Java tests.
- **Git**, to review changes and keep the scenario/test diff controlled.
- **Network access** to download npm and Maven dependencies on the first setup.
- The checked-in **Maven Wrapper** in `testing/`. A separate Maven installation is not needed when using the wrapper.
- **Playwright Chromium**, installed once for Java test execution (see setup below).

The Java test libraries (Playwright Java, TestNG, Allure TestNG, and ZXing) are declared in `testing/pom.xml`; npm packages are declared in `package.json` and `package-lock.json`. They are installed by the setup commands below, not separately.

### Required only for locator investigation with Playwright MCP

- **Playwright Chromium**, used by the MCP service for live-page inspection. This is the same browser engine used by the Java tests; Microsoft Edge is not required.
- The project's **Playwright MCP service**, launched with `npm run mcp:browser`. It is downloaded on demand by `npx`; a separate global MCP package install is not required.
- An **MCP-capable agent/client** configured to connect to the running local service. The service is for live-page inspection, not test execution.

### Optional

- **Allure CLI**, only if you want to generate an HTML report locally. Test execution still writes Allure results without the CLI.
- **Azure DevOps MCP/API access and authorization**, only if the agent must read or write Azure Test Plans. The local test setup does not configure this connection.
- **Jenkins build/log access**, if the agent is asked to investigate a Jenkins failure. Automatic invocation of the agent from Jenkins requires a separate integration; it is not configured by this guide.

## Setup and run

From the repository root, install the website dependencies:

```powershell
npm ci
```

Verify the runtime installations:

```powershell
node --version
npm --version
java -version
git --version
```

If Playwright Chromium has not already been installed for this setup, install it from `testing`:

```powershell
cd testing
.\mvnw.cmd exec:java "-Dexec.classpathScope=test" "-Dexec.mainClass=com.microsoft.playwright.CLI" "-Dexec.args=install chromium"
cd ..
```

Start the website in one terminal:

```powershell
npm run dev
```

In another terminal, run the tests:

```powershell
npm test
```

For a feature that requires the synthetic Stamp client ID, use `npm run dev:test` instead of `npm run dev`. For specific test commands and the locator-repair process, see `testing/WORKFLOW.md`.

## Optional: Playwright MCP for investigation

Playwright MCP is not required to write scenarios, write tests, or run tests. It is needed only when the agent must inspect a live page to investigate a locator:

1. Start the website.
2. From the repository root, run `npm run mcp:browser`.
3. Ensure the agent's MCP client is configured for the local Playwright service on port `8931` (the documented endpoint is `http://127.0.0.1:8931/mcp`).

The launch command is maintained in `package.json`; `testing/playwright-mcp.jsonc` is a configuration reference. Use this service only with the local test site. The Java tests continue to run in their own Chromium browser.

## Important files

- `testing/WORKFLOW.md` — commands and everyday test tasks.
- `testing/AGENTS.md` — short rules for agents working on tests.
- `testing/scenarios/TEMPLATE.md` — outline for adding a scenario.
- `testing/scenarios/` — expected behavior and test data.
- `testing/src/test/java/website/testing/` — Java test classes, page objects, and fixtures.
- `testing/pom.xml` — Java and test dependencies.
- `package.json` — commands for the website, tests, and MCP service.
- `testing/playwright-mcp.jsonc` — MCP launch configuration reference.

## Reports

TestNG/Surefire writes test reports under `testing/target/surefire-reports`; Allure results are under `testing/target/allure-results`. If Allure CLI is installed, generate an HTML report with:

```powershell
cd testing
allure generate .\target\allure-results --clean -o .\target\allure-report
```
