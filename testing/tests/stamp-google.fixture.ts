import { expect, type BrowserContext, type Route } from "@playwright/test";

const googleApi = "https://www.googleapis.com";
const sheetsApi = "https://sheets.googleapis.com";
const oauthScriptUrl = "https://accounts.google.com/gsi/client";
const sheetPath = "/v4/spreadsheets/stamp-fictional-file";
const token = "stamp-fictional-access-token";

const endpoints = [
  "oauth-script",
  "profile",
  "drive",
  "spreadsheet",
  "header",
  "rows",
] as const;
type Endpoint = (typeof endpoints)[number];

const header = ["DATE", "DAY", "START", "END", "HOURS WORKED", "NOTE"];
const rows = [
  header,
  ["2025-01-31", "petek", "09:00", "17:00", 8, "Previous month"],
  ["2025-02-03", "ponedeljek", "09:00", "17:00", 8],
  ["2025-02-04", "torek", "09:00", "17:00", 8],
  ["2025-02-05", "sreda", "09:00", "17:00", 8],
  ["2025-02-06", "četrtek", "09:00", "17:00", 8],
  ["2025-02-07", "petek", "09:00", "17:00", 8],
  ["2025-02-10", "ponedeljek", "09:00", "17:00", 8],
  ["2025-02-11", "torek", "09:00", "17:00", "8,0"],
  ["2025-02-12", "sreda", "09:00", "17:00"],
  ["2025-02-13", "četrtek", "09:00", "14:00", 5],
  [45702, "petek", "00:00", "00:30", 0.5, "14 February 2025"],
  ["2025-02-17", "ponedeljek", "09:00", "17:00", 8, "Future shift"],
];

export class StampGoogleFixture {
  private readonly siteOrigin: string;
  private readonly served = new Set<Endpoint>();
  private readonly blocked: string[] = [];
  private readonly observed: string[] = [];

  constructor(context: BrowserContext, baseURL: string) {
    const localUrl = new URL(baseURL);
    if (
      !["http:", "https:"].includes(localUrl.protocol) ||
      !["127.0.0.1", "localhost", "[::1]"].includes(localUrl.hostname) ||
      localUrl.username ||
      localUrl.password
    ) {
      throw new Error("STAMP-001 requires a loopback website.baseUrl");
    }

    this.siteOrigin = localUrl.origin;
    void context.route("**/*", (route) => this.handleRoute(route));
  }

  async expectOnlyFictionalGoogleTraffic(): Promise<void> {
    expect(this.blocked, "No unexpected external requests should be made").toEqual(
      [],
    );
    expect([...this.served].sort()).toEqual([...endpoints].sort());
  }

  blockedRequests(): string[] {
    return [...this.blocked];
  }

  observedRequests(): string[] {
    return [...this.observed];
  }

  private async handleRoute(route: Route): Promise<void> {
    const request = route.request();
    this.observed.push(`${request.method()} ${request.url()}`);
    let url: URL;
    try {
      url = new URL(request.url());
    } catch {
      await this.deny(route);
      return;
    }

    if (url.origin === this.siteOrigin) {
      await route.continue();
      return;
    }

    if (url.origin === "https://fonts.googleapis.com" && url.pathname === "/css2") {
      await route.fulfill({
        status: 200,
        contentType: "text/css",
        body: "",
      });
      return;
    }

    const endpoint = this.endpoint(url);
    if (!endpoint) {
      await this.deny(route);
      return;
    }

    if (endpoint !== "oauth-script" && request.method() === "OPTIONS") {
      await route.fulfill({
        status: 204,
        headers: this.corsHeaders(),
      });
      return;
    }

    if (
      request.method() !== "GET" ||
      (endpoint !== "oauth-script" &&
        request.headers().authorization !== `Bearer ${token}`)
    ) {
      await this.deny(route);
      return;
    }

    if (endpoint === "oauth-script") {
      await route.fulfill({
        status: 200,
        contentType: "application/javascript",
        body: this.oauthScript(),
      });
    } else {
      await route.fulfill({
        status: 200,
        headers: this.corsHeaders(),
        contentType: "application/json; charset=utf-8",
        body: JSON.stringify(this.json(endpoint)),
      });
    }
    this.served.add(endpoint);
  }

  private endpoint(url: URL): Endpoint | undefined {
    if (url.toString() === oauthScriptUrl) return "oauth-script";
    const path = decodeURIComponent(url.pathname);

    if (url.origin === googleApi) {
      if (path === "/oauth2/v3/userinfo") return "profile";
      if (
        path === "/drive/v3/files" &&
        url.searchParams.get("q") ===
          "name = 'Triglav_Delovne_Ure' and mimeType = 'application/vnd.google-apps.spreadsheet' and trashed = false"
      ) {
        return "drive";
      }
    }

    if (url.origin === sheetsApi) {
      if (path === sheetPath) return "spreadsheet";
      if (
        path === `${sheetPath}/values/'Fixture Timecard'!A1:F1` &&
        url.searchParams.get("valueRenderOption") === "FORMATTED_VALUE"
      ) {
        return "header";
      }
      if (
        path === `${sheetPath}/values/'Fixture Timecard'!A:F` &&
        url.searchParams.get("valueRenderOption") === "UNFORMATTED_VALUE"
      ) {
        return "rows";
      }
    }
    return undefined;
  }

  private json(endpoint: Exclude<Endpoint, "oauth-script">): unknown {
    switch (endpoint) {
      case "profile":
        return { email: "stamp-fixture@example.invalid" };
      case "drive":
        return {
          files: [
            {
              id: "stamp-fictional-file",
              name: "Triglav_Delovne_Ure",
              mimeType: "application/vnd.google-apps.spreadsheet",
            },
          ],
        };
      case "spreadsheet":
        return {
          properties: { title: "Triglav_Delovne_Ure" },
          sheets: [{ properties: { sheetId: 1, title: "Fixture Timecard" } }],
        };
      case "header":
        return { values: [header] };
      case "rows":
        return { values: rows };
    }
  }

  private oauthScript(): string {
    return `window.google = {
      accounts: { oauth2: {
        initTokenClient(config) {
          const ready = config.client_id === 'stamp-test-only.apps.googleusercontent.com';
          window.__stampTestOAuthState = ready ? 'ready' : 'unexpected-client-id';
          return {
            requestAccessToken() {
              if (ready) queueMicrotask(() => config.callback({
                access_token: '${token}', expires_in: 3600
              }));
            }
          };
        }
      } }
    };`;
  }

  private corsHeaders(): Record<string, string> {
    return {
      "Access-Control-Allow-Origin": this.siteOrigin,
      "Access-Control-Allow-Methods": "GET, OPTIONS",
      "Access-Control-Allow-Headers": "authorization",
    };
  }

  private async deny(route: Route): Promise<void> {
    this.blocked.push(
      `${route.request().method()} ${route.request().url()}`,
    );
    await route.abort();
  }
}
