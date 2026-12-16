import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const paths = [
  "/",
  "/projets",
  "/profil",
  "/veille-technologique",
  "/ecole",
  "/contact",
  "/projets/password-checker",
  "/projets/cisco-rip",
  "/projets/system-network-diagnostic",
  "/projets/network-monitor",
  "/projets/linux-diagnostic",
  "/projets/vigilflow",
  "/projets/bash-user-manager",
  "/projets/biovision",
];

for (const path of paths) {
  test(`${path} has no automated accessibility violations`, async ({ page }) => {
    await page.goto(path);
    const results = await new AxeBuilder({ page }).analyze();

    expect(results.violations).toEqual([]);
  });
}

test("reduced motion is respected without hiding route content", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/projets");

  await expect(
    page.getByRole("heading", { name: "Des idées mises à l’épreuve." }),
  ).toBeVisible();
  await expect(page.getByRole("link", { name: "Profil", exact: true })).toBeVisible();
});

for (const viewport of [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
]) {
  test(`the open enlarged view has no automated accessibility violations at ${viewport.width} px`, async ({
    page,
  }) => {
    await page.setViewportSize(viewport);
    await page.goto("/projets/cisco-rip");
    await expect(page.locator(".gallery[data-interactive='true']")).toBeVisible();
    await page.locator(".gallery__trigger").nth(1).click();
    await expect(page.locator("dialog.lightbox")).toBeVisible();
    const results = await new AxeBuilder({ page }).analyze();

    expect(results.violations).toEqual([]);
  });
}
