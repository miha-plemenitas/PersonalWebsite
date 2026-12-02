import { readFile } from "node:fs/promises";
import {
  BinaryBitmap,
  HybridBinarizer,
  QRCodeReader,
  RGBLuminanceSource,
} from "@zxing/library";
import { PNG } from "pngjs";
import { allure } from "allure-playwright";
import { expect, test } from "@playwright/test";
import { QrDownloadPage } from "./qr-download.page";

const payload = "https://example.com/qr-pilot?case=QR-001";
const expectedFilename = "qr-code.png";
const pngSignature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

test("QR-001: downloaded PNG encodes the entered content", async ({
  page,
}, testInfo) => {
  await allure.label("scenario", "QR-001");
  await allure.feature("QR Code Generator");
  await allure.story("Download a PNG");

  const qr = new QrDownloadPage(page);

  await test.step("Open the generator with its default QR preview", async () => {
    await qr.open();
    await qr.expectDownloadEnabled();
  });

  await test.step("Whitespace-only input disables Download PNG", async () => {
    await qr.enterContent(" \t\n ");
    await qr.expectDownloadDisabled();
  });

  await test.step("Entering content re-enables Download PNG", async () => {
    await qr.enterContent(`  ${payload} \t`);
    await qr.expectDownloadEnabled();
  });

  const download = await test.step(
    "Save the browser download with the expected PNG filename",
    async () => {
      const receivedDownload = await qr.downloadPng();
      expect(receivedDownload.suggestedFilename()).toBe(expectedFilename);
      expect(await receivedDownload.failure()).toBeNull();
      await receivedDownload.saveAs(testInfo.outputPath(expectedFilename));
      return receivedDownload;
    },
  );

  await test.step("Decode the PNG and verify the exact trimmed content", async () => {
    const imageBytes = await readFile(testInfo.outputPath(expectedFilename));
    expect(imageBytes.subarray(0, pngSignature.length)).toEqual(pngSignature);
    expect(decodePng(imageBytes)).toBe(payload);
  });

  expect(download.suggestedFilename()).toBe(expectedFilename);
});

function decodePng(bytes: Buffer): string {
  const image = PNG.sync.read(bytes);
  const packedPixels = new Int32Array(image.width * image.height);

  for (let pixel = 0; pixel < packedPixels.length; pixel += 1) {
    const offset = pixel * 4;
    packedPixels[pixel] =
      (image.data[offset] << 16) |
      (image.data[offset + 1] << 8) |
      image.data[offset + 2];
  }

  const source = new RGBLuminanceSource(
    packedPixels,
    image.width,
    image.height,
  );
  const bitmap = new BinaryBitmap(new HybridBinarizer(source));
  return new QRCodeReader().decode(bitmap).getText();
}
