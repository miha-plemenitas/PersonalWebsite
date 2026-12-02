import { allure } from "allure-playwright";
import { test } from "@playwright/test";
import { StampDashboardPage } from "./stamp-dashboard.page";
import { StampGoogleFixture } from "./stamp-google.fixture";

test.use({
  timezoneId: "Europe/Ljubljana",
  serviceWorkers: "block",
});

test("STAMP-001: estimate monthly earnings from a fictional timecard", async ({
  context,
  page,
  baseURL,
}, testInfo) => {
  await allure.label("scenario", "STAMP-001");
  await allure.feature("Stamp");
  await allure.story("Monthly earnings estimate");

  if (!baseURL) {
    throw new Error("Playwright baseURL must be configured");
  }

  const google = new StampGoogleFixture(context, baseURL);
  const browserErrors: string[] = [];
  page.on("pageerror", (error) => browserErrors.push(error.stack ?? error.message));
  page.on("console", (message) => {
    if (message.type() === "error") browserErrors.push(message.text());
  });
  const dashboard = new StampDashboardPage(page);

  try {
    await test.step(
      "Connect a fictional Google account and load the timecard",
      async () => {
        await dashboard.open();
        await page.clock.setFixedTime(new Date("2025-02-13T23:30:00Z"));
        await dashboard.connect();
      },
    );
    await test.step(
      "Verify the default estimate for 69h 30m at 7,73 €/hour",
      async () => dashboard.expectMonthlyEarnings("7,73", "537,24"),
    );
    await test.step(
      "Change the hourly rate to 10,00 and verify the updated estimate",
      async () => {
        await dashboard.changeRate("10,00");
        await dashboard.expectMonthlyEarnings("10,00", "695,00");
      },
    );
    await test.step("Reload and verify the updated rate persists", async () => {
      await dashboard.reload();
      await dashboard.expectMonthlyEarnings("10,00", "695,00");
    });
    await test.step(
      "Verify only the fictional Google fixtures were used",
      async () => google.expectOnlyFictionalGoogleTraffic(),
    );
  } catch (error) {
    if (google.blockedRequests().length > 0) {
      await testInfo.attach("Blocked browser requests", {
        body: google.blockedRequests().join("\n"),
        contentType: "text/plain",
      });
    }
    if (browserErrors.length > 0) {
      await testInfo.attach("Browser errors", {
        body: browserErrors.join("\n\n"),
        contentType: "text/plain",
      });
    }
    await testInfo.attach("Observed requests", {
      body: google.observedRequests().join("\n"),
      contentType: "text/plain",
    });
    try {
      await testInfo.attach("Failure screenshot", {
        body: await page.screenshot({ timeout: 5_000 }),
        contentType: "image/png",
      });
    } catch {
      // Preserve the original test failure if the page is no longer available.
    }
    throw error;
  }
});
