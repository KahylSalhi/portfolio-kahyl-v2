import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";

test("profile presents the confirmed education timeline and current BTS status", async ({
  page,
}) => {
  await page.goto("/profil");

  const experiences = page.getByRole("list", {
    name: "Expériences professionnelles",
  });
  await expect(experiences).toBeVisible();
  const casinoHeading = experiences.getByRole("heading", {
    name: "Stage Support IT",
  });
  await casinoHeading.scrollIntoViewIfNeeded();
  await expect(
    casinoHeading,
  ).toBeVisible();
  await expect(experiences.getByText("Groupe Casino")).toBeVisible();
  await expect(
    experiences.getByText(
      "Remplacement de composants : SSD, RAM, batterie et périphériques.",
    ),
  ).toBeVisible();
  await expect(page.locator('a[href^="tel:"]')).toHaveCount(0);
  for (const role of [
    "Employé polyvalent",
    "Animateur école",
    "Stage Support et découverte SI",
  ]) {
    const heading = experiences.getByRole("heading", { name: role });
    await heading.scrollIntoViewIfNeeded();
    await expect(heading).toBeVisible();
  }
  await expect(
    page.locator(".profile-experience--it"),
  ).toHaveCount(2);
  await expect(
    page.locator(".profile-experience--other"),
  ).toHaveCount(2);

  const education = page.getByRole("list", { name: "Parcours scolaire" });
  await expect(education).toBeVisible();
  // Ordre antéchronologique : la formation la plus récente en premier.
  const educationItems = education.getByRole("listitem");
  await expect(educationItems).toHaveCount(3);
  await expect(educationItems.nth(0)).toContainText("BTS SIO — option SISR");
  await expect(educationItems.nth(0)).toContainText("CFA INSTA");
  await expect(educationItems.nth(0)).toContainText("Depuis 2025");
  await expect(educationItems.nth(1)).toContainText("BUT Informatique");
  await expect(educationItems.nth(1)).toContainText("2023 — 2024");
  await expect(educationItems.nth(2)).toContainText("BAC STI2D — option SIN");
  await expect(educationItems.nth(2)).toContainText("2022 — 2023");
  await expect(page.getByText("2022 — 2023")).toBeVisible();
  await expect(page.getByText("2023 — 2024")).toBeVisible();
  await expect(page.getByText("Depuis 2025")).toBeVisible();
  await expect(
    page.getByText("Étudiant en deuxième année de BTS SIO, option SISR."),
  ).toBeVisible();
  await expect(page.getByText("CFA INSTA", { exact: true })).toBeVisible();
  await expect(
    page.getByText(
      /alternance en informatique, notamment en systèmes, réseaux ou support informatique/i,
    ),
  ).toBeVisible();
});

test("profile summarizes project practices once, as links to the project sheets", async ({
  page,
}) => {
  await page.goto("/profil");

  const practices = page.locator(".editorial-list li");
  await expect(practices).toHaveCount(5);
  await expect(practices.first()).toContainText("Systèmes Linux");
  await expect(practices.first().getByRole("link")).toHaveCount(1);
  await expect(
    page.getByText("Diagnostic système présenté dans un projet"),
  ).toHaveCount(0);
});

test("the CV is downloaded from the profile page", async ({ page }) => {
  await page.goto("/profil");

  const cvLink = page.getByRole("link", { name: "Télécharger mon CV" });
  await expect(cvLink).toBeVisible();
  await expect(cvLink).toHaveAttribute("href", "/documents/CV_Kahyl_SALHI.pdf");
  await expect(
    page.locator('a[download][href="/documents/CV_Kahyl_SALHI.pdf"]'),
  ).toHaveCount(1);

  const downloadPromise = page.waitForEvent("download");
  await cvLink.click();
  const download = await downloadPromise;

  expect(download.suggestedFilename()).toBe("CV_Kahyl_SALHI.pdf");
  expect(await download.failure()).toBeNull();

  const downloadPath = await download.path();
  if (!downloadPath) {
    throw new Error("Playwright did not provide the downloaded CV file.");
  }
  const downloadedPdf = await readFile(downloadPath);
  expect(downloadedPdf.subarray(0, 5).toString()).toBe("%PDF-");
});

test("the CV link is reachable and visible on mobile", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/profil");

  const cvLink = page.getByRole("link", { name: "Télécharger mon CV" });
  await cvLink.scrollIntoViewIfNeeded();
  await expect(cvLink).toBeVisible();
  await cvLink.focus();
  await expect(cvLink).toBeFocused();
  await expect(cvLink).toHaveCSS("outline-style", "solid");
});

test("profile experiences remain available with reduced motion enabled", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/profil");

  const experiences = page.getByRole("list", {
    name: "Expériences professionnelles",
  });
  const casinoHeading = experiences.getByRole("heading", {
    name: "Stage Support IT",
  });
  await casinoHeading.scrollIntoViewIfNeeded();
  await expect(casinoHeading).toBeVisible();
  const axaHeading = experiences.getByRole("heading", {
    name: "Stage Support et découverte SI",
  });
  await axaHeading.scrollIntoViewIfNeeded();
  await expect(axaHeading).toBeVisible();
});

test("school page uses the reviewed local CFA INSTA logo and confirmed details", async ({
  page,
}) => {
  await page.goto("/ecole");

  const logo = page.getByRole("img", { name: "Logo du CFA INSTA" });
  await expect(logo).toBeVisible();
  await expect(logo).toHaveAttribute(
    "src",
    "/assets/images/school/cfa-insta-logo.png",
  );
  await expect(page.getByText("CFA INSTA", { exact: true })).toBeVisible();
  await expect(
    page.getByText(/J’y suis actuellement en deuxième année/i),
  ).toBeVisible();
  // Les pratiques issues des projets ne sont présentées que sur le Profil.
  await expect(
    page.getByRole("heading", { name: "Apprendre par la pratique." }),
  ).toHaveCount(0);
  await expect(page.getByText("Systèmes Linux")).toHaveCount(0);
  await expect(page.locator(".editorial-list")).toHaveCount(0);
  await expect(logo).toHaveJSProperty("naturalWidth", 597);
});

for (const width of [360, 768, 1440]) {
  test(`profile and school fit a ${width}px viewport`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });

    for (const route of ["/profil", "/ecole"]) {
      await page.goto(route);
      const documentWidth = await page.evaluate(
        () => document.documentElement.scrollWidth,
      );
      expect(documentWidth, `${route} overflows at ${width}px`).toBeLessThanOrEqual(
        width,
      );
    }
  });
}
