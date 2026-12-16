import { expect, test } from "@playwright/test";

const slugs = [
  "password-checker",
  "cisco-rip",
  "system-network-diagnostic",
  "network-monitor",
  "linux-diagnostic",
  "vigilflow",
  "bash-user-manager",
  "biovision",
];

test("every case study shows three to five developed skills", async ({ page }) => {
  for (const slug of slugs) {
    await page.goto(`/projets/${slug}`);
    const skills = page.getByRole("region", { name: "Compétences développées" });
    const count = await skills.getByRole("heading", { level: 3 }).count();
    expect(count, slug).toBeGreaterThanOrEqual(3);
    expect(count, slug).toBeLessThanOrEqual(5);
  }
});

test("a skill opens the capture that proves it", async ({ page }) => {
  await page.goto("/projets/cisco-rip");
  await expect(page.locator(".gallery[data-interactive='true']")).toBeVisible();

  const skill = page
    .getByRole("region", { name: "Compétences développées" })
    .getByRole("listitem")
    .filter({ hasText: "no shurdown" });
  const proof = skill.getByRole("button", { name: /Voir la capture 02/ });
  await proof.click();
  await expect(page.locator("dialog.lightbox .lightbox__position")).toContainText(
    "02 / 04",
  );
  await page.keyboard.press("Escape");
  await expect(proof).toBeFocused();
});

test("BioVision is partial, shows no invented evidence and lists what remains", async ({
  page,
}) => {
  await page.goto("/projets/biovision");
  const main = page.locator("main#contenu");

  await expect(main.getByRole("heading", { level: 2 })).toHaveText([
    "Contexte",
    "Environnement technique",
    "Architecture et étapes réalisées",
    "Tests et résultats vérifiés",
    "Compétences développées",
    "Difficultés et limites",
    "Travaux restant à terminer",
  ]);
  await expect(main.locator(".case-thread__facts")).toContainText("Partiellement réalisé");
  await expect(main.locator(".case-thread__facts")).toContainText("Aucune capture publiée");
  await expect(main.getByRole("img")).toHaveCount(0);
  await expect(main.getByText("Schéma reconstitué", { exact: false })).toBeVisible();
  await expect(
    page.getByRole("region", { name: "Travaux restant à terminer" }),
  ).toContainText("relais DHCP");
});

test("BioVision is the eighth project and fits a narrow phone", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/projets");
  await expect(page.locator(".project-index > li")).toHaveCount(8);
  await page.getByRole("link", { name: /BioVision/ }).click();
  await expect(page).toHaveURL(/\/projets\/biovision$/);
  expect(
    await page.evaluate(() => document.documentElement.scrollWidth),
  ).toBeLessThanOrEqual(360);
});
