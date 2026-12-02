import { expect, type Locator, type Page } from "@playwright/test";

declare global {
  interface Window {
    __stampTestOAuthState?: string;
  }
}

export class StampDashboardPage {
  private readonly sections: Locator;
  private readonly earnings: Locator;

  constructor(private readonly page: Page) {
    this.sections = page.getByRole("navigation", {
      name: "Stamp sections",
      exact: true,
    });
    this.earnings = page.getByRole("region", {
      name: "Earnings this month",
      exact: true,
    });
  }

  async open(): Promise<void> {
    await this.page.goto("/stamp");
    await this.page.waitForFunction(
      () => window.__stampTestOAuthState !== undefined,
      undefined,
      { timeout: 10_000 },
    );
    expect(
      await this.page.evaluate(() => window.__stampTestOAuthState),
      "Start the site with the synthetic NEXT_PUBLIC_GOOGLE_CLIENT_ID from STAMP-001",
    ).toBe("ready");
  }

  async connect(): Promise<void> {
    await this.page
      .getByRole("button", { name: "Continue with Google", exact: true })
      .click();
  }

  async expectMonthlyEarnings(rate: string, total: string): Promise<void> {
    await expect(
      this.earnings.getByText(`Estimate · 69h 30m at ${rate} €/hour`, {
        exact: true,
      }),
    ).toBeVisible();
    await expect(this.earnings.getByText(`${total} €`, { exact: true })).toBeVisible();
  }

  async changeRate(rate: string): Promise<void> {
    await this.openSection("Settings");
    const settings = this.page.getByRole("region", {
      name: "Earnings",
      exact: true,
    });
    const hourlyRate = settings.getByRole("textbox", {
      name: /^Hourly rate\b/,
    });
    await hourlyRate.fill(rate);
    await hourlyRate.press("Enter");
    await this.openSection("Overview");
  }

  async reload(): Promise<void> {
    await this.page.reload();
  }

  private async openSection(name: string): Promise<void> {
    await this.sections.getByRole("button", { name, exact: true }).click();
  }
}
