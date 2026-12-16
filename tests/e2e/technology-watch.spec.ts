import { expect, test } from "@playwright/test";

test("the Passkey diagram walks through a sign-in with the keyboard", async ({
  page,
}) => {
  await page.goto("/veille-technologique");

  await expect(
    page.getByRole("heading", { name: "PASSKEYS.", level: 1 }),
  ).toBeVisible();
  const diagram = page.getByRole("group", {
    name: "Schéma d’une connexion avec une Passkey",
  });
  await expect(diagram.getByText("Clé privée", { exact: true })).toBeVisible();
  await expect(diagram.getByText("Clé publique", { exact: true })).toBeVisible();

  await expect(diagram).toHaveAttribute("data-interactive", "true");

  const unlockStep = diagram.getByRole("button", { name: "02 Déverrouillage" });
  await unlockStep.evaluate((element) =>
    element.scrollIntoView({ block: "center", behavior: "instant" }),
  );
  await unlockStep.focus();
  await unlockStep.press("Enter");

  const face = diagram.getByRole("button", { name: "Visage" });
  await face.focus();
  await face.press("Enter");
  await expect(face).toHaveAttribute("aria-pressed", "true");
  await expect(
    diagram.getByText("Visage vérifié sur l’appareil."),
  ).toBeVisible();

  await diagram.getByRole("button", { name: "Étape suivante" }).click();
  await expect(diagram.getByText("Accès autorisé")).toBeVisible();
});

test("the four announcements are dated and the sources are clickable", async ({
  page,
}) => {
  await page.goto("/veille-technologique");

  const news = page.getByRole("region", { name: "Quatre dates à retenir." });
  await expect(news.getByRole("article")).toHaveCount(4);
  for (const date of [
    "1er mai 2025",
    "7 mai 2026",
    "13 juillet 2026",
    "15 octobre 2026",
  ]) {
    await expect(news.getByText(date, { exact: true })).toBeVisible();
  }

  const sources = page.getByRole("region", { name: "Sources officielles." });
  const links = sources.getByRole("link");
  expect(await links.count()).toBeGreaterThanOrEqual(3);
  for (const link of await links.all()) {
    const href = await link.getAttribute("href");
    expect(href).toMatch(/^https:\/\//);
    await expect(link).toHaveText(href as string);
  }
});

test("the watch page fits mobile and desktop with reduced motion", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });

  for (const width of [360, 390, 768, 1024, 1280, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/veille-technologique");
    const documentWidth = await page.evaluate(
      () => document.documentElement.scrollWidth,
    );
    expect(documentWidth, `viewport ${width}px`).toBeLessThanOrEqual(width);
    const titleFits = await page
      .getByRole("heading", { level: 1 })
      .evaluate((element) => element.scrollWidth <= element.clientWidth);
    expect(titleFits, `title at ${width}px`).toBe(true);
  }
});
