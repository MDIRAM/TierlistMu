import { chromium, expect } from "@playwright/test";
import { preview } from "vite";
const server = await preview({
  preview: { host: "127.0.0.1", port: 4198, strictPort: true },
});
let browser;
try {
  browser = await chromium.launch({
    channel: process.env.BROWSER_CHANNEL || "msedge",
  });
  const p = await browser.newPage({ viewport: { width: 1360, height: 1020 } });
  p.setDefaultTimeout(4000);
  p.on("pageerror", console.error);
  await p.goto("http://127.0.0.1:4198");
  await p.getByText("Tersimpan lokal", { exact: false }).waitFor();
  if (process.argv.includes("--screenshot")) {
    await p.screenshot({ path: "docs/editor.png", fullPage: true });
  }
  const first = p.locator(".line").first();
  await p.locator(".pool .tile").first().hover();
  await p.mouse.down();
  const box = await first.locator(".zone").boundingBox();
  await p.mouse.move(box.x + 400, box.y + 35, { steps: 24 });
  await expect(first.locator(".over")).toBeVisible();
  await p.mouse.up();
  await expect(p.locator(".floating")).toHaveCount(0);
  await expect(first.locator(".tile")).toHaveCount(4);
  await p.getByTitle("Urungkan").click();
  await expect(first.locator(".tile")).toHaveCount(3);
  await p.getByTitle("Ulangi").click();
  await p.getByText("Tersimpan lokal", { exact: false }).waitFor();
  await p.reload();
  await expect(first.locator(".tile")).toHaveCount(4);
  const dl = p.waitForEvent("download");
  await p.getByText("Ekspor PNG").click();
  expect((await dl).suggestedFilename()).toMatch(/png$/);
  await p.setViewportSize({ width: 360, height: 780 });
  await p.getByText("Board saya").click();
  await p.getByText("Board baru").click();
  await p.getByPlaceholder("Nama").fill("Tes");
  await p.getByText("Simpan", { exact: true }).click();
  await expect(p.locator("h1")).toHaveText("Tes");
  await p.locator("input[type=file]").setInputFiles("docs/editor.png");
  await p.locator(".pool .tile").click();
  await p.locator("dialog").getByText("S", { exact: true }).click();
  await expect(first.locator(".tile")).toHaveCount(1);
  expect(await p.evaluate(() => document.body.scrollWidth)).toBe(360);
  await p.getByTitle("Atur tier S", { exact: true }).click();
  await p.getByTitle("Hapus tier").click();
  await expect(p.locator(".pool .tile")).toHaveCount(1);
  await p.getByTitle("Urungkan").click();
  await expect(first.locator(".tile")).toHaveCount(1);
  await p.getByText("Board saya").click();
  await p.getByText("Loot RPG Favorit").click();
  await expect(first.locator(".tile")).toHaveCount(4);
  await expect(p.getByTitle("Urungkan")).toBeDisabled();
  console.log("Browser checks passed");
} finally {
  await browser?.close();
  await server.close();
}
