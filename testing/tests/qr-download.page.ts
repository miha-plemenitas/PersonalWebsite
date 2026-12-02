import { expect, type Download, type Page } from "@playwright/test";

export class QrDownloadPage {
  private readonly content: ReturnType<Page["getByRole"]>;
  private readonly downloadButton: ReturnType<Page["getByRole"]>;
  private readonly preview: ReturnType<Page["getByLabel"]>;

  constructor(private readonly page: Page) {
    this.content = page.getByRole("textbox", {
      name: "Text or URL",
      exact: true,
    });
    this.downloadButton = page.getByRole("button", {
      name: "Download PNG",
      exact: true,
    });
    this.preview = page.getByLabel("Generated QR code", { exact: true });
  }

  async open(): Promise<void> {
    await this.page.goto("/toolbox/qr-code-generator");
    await this.expectPreviewRendered();
  }

  async enterContent(value: string): Promise<void> {
    await this.content.fill(value);
  }

  async expectDownloadDisabled(): Promise<void> {
    await expect(this.downloadButton).toBeDisabled();
  }

  async expectDownloadEnabled(): Promise<void> {
    await expect(this.downloadButton).toBeEnabled();
  }

  async downloadPng(): Promise<Download> {
    await this.expectPreviewRendered();
    const [download] = await Promise.all([
      this.page.waitForEvent("download"),
      this.downloadButton.click(),
    ]);
    return download;
  }

  private async expectPreviewRendered(): Promise<void> {
    await expect(this.preview).toHaveAttribute("width", /^[1-9]\d*$/, {
      timeout: 10_000,
    });
  }
}
