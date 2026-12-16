import { expect, test, type Page } from "@playwright/test";

const openCase = async (page: Page, slug: string) => {
  await page.goto(`/projets/${slug}`);
  await expect(page.locator(".gallery[data-interactive='true']")).toBeVisible();
};

test("case study reads along the thread: header, evidence, sections, siblings", async ({ page }) => {
  await openCase(page, "linux-diagnostic");
  const main = page.locator("main#contenu");
  await expect(main.locator(".case-thread__path")).toHaveText("/projets/linux-diagnostic");
  await expect(main.getByRole("heading", { level: 1 })).toHaveText("Script de diagnostic Linux");

  const facts = main.locator(".case-thread__facts");
  await expect(facts).toContainText("Démonstration réalisée");
  await expect(facts.getByRole("list", { name: "Technologies" }).getByRole("listitem")).toHaveText(["Bash", "WSL"]);
  await expect(facts.locator(".case-thread__evidence li")).toHaveText([
    /Code ou configuration\s*1 capture/,
    /Exécution et résultats\s*3 captures/,
  ]);

  await expect(main.getByRole("heading", { level: 2 })).toHaveText([
    "Code ou configuration",
    "Exécution et résultats",
    "Contexte",
    "Démarche",
    "Résultat",
    "Compétences développées",
    "Limites",
  ]);
  await expect(main.locator(".case-thread__section--limits")).toContainText("WSL2");

  const siblings = page.getByRole("navigation", { name: "Autres projets" });
  await expect(siblings.getByRole("link")).toHaveText([
    /Projet précédent\s*Script de surveillance réseau/,
    /Projet suivant\s*VigilFlow/,
  ]);
});

test("limitations are marked with the coral accent and readable text", async ({ page }) => {
  await openCase(page, "vigilflow");
  const limits = page.locator(".case-thread__section--limits");
  await expect(limits).toContainText("« PC1 » est typé « Imprimante »");
  await expect(limits.locator("h2")).toHaveCSS("color", "rgb(178, 63, 30)");
  await expect(limits).toHaveCSS("border-top-color", "rgb(255, 112, 73)");
});

test("Cisco shows the verified addressing plan and opens each source capture", async ({ page }) => {
  await openCase(page, "cisco-rip");
  const plan = page.locator("section.addressing");
  await expect(plan.getByRole("heading", { level: 2 })).toHaveText("Plan d’adressage vérifié");
  const table = plan.getByRole("table");
  await expect(table.getByRole("row")).toHaveCount(11);
  const router2 = table.getByRole("row").filter({ hasText: "Router2" });
  await expect(router2).toContainText("Configuration non capturée");
  await expect(router2.getByRole("button")).toHaveCount(0);

  const pingRow = table.getByRole("row").filter({ hasText: "ping 192.168.3.10" });
  await expect(pingRow).toContainText("TTL 126");
  const source = pingRow.getByRole("button", { name: /Voir la capture 04/ });
  await source.click();
  const view = page.locator("dialog.lightbox");
  await expect(view.locator(".lightbox__position")).toContainText("04 / 04");
  await page.keyboard.press("Escape");
  await expect(source).toBeFocused();
});

test("Cisco plan and case study fit a 390 px phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await openCase(page, "cisco-rip");
  const plan = page.locator("section.addressing");
  await plan.scrollIntoViewIfNeeded();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  const box = await plan.boundingBox();
  const tableBox = await plan.getByRole("table").boundingBox();
  expect(tableBox!.x + tableBox!.width).toBeLessThanOrEqual(box!.x + box!.width + 1);
  for (const button of await plan.getByRole("button").all()) {
    const rect = await button.boundingBox();
    expect(rect!.x + rect!.width).toBeLessThanOrEqual(390);
    expect(rect!.height).toBeGreaterThanOrEqual(44);
  }
});
