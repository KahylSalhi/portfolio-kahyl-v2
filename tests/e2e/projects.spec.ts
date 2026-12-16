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

for (const slug of slugs) {
  test(`project ${slug} opens directly and refreshes`, async ({ page }) => {
    await page.goto(`/projets/${slug}`);
    const title = page.locator("main#contenu h1");

    await expect(title).toBeVisible();
    await expect(
      page.getByRole("link", { name: /tous les projets/i }),
    ).toHaveAttribute("href", "/projets");
    await expect(
      page
        .getByRole("navigation", { name: "Navigation principale" })
        .getByRole("link", { name: "Projets", exact: true }),
    ).toHaveAttribute("aria-current", "page");
    await page.reload();
    await expect(title).toBeVisible();
    await expect(page).toHaveTitle(/Kahyl Salhi/);
  });
}

test("project case studies feature only their published gallery captures", async ({
  page,
}) => {
  const expected = [
    { slug: "password-checker", count: 8, first: /mdp-interface-1387\.webp$/ },
    { slug: "cisco-rip", count: 4, first: /cisco-topologie-1600\.webp$/ },
    { slug: "vigilflow", count: 5, first: /vigilflow-connexion-837\.webp$/ },
    { slug: "bash-user-manager", count: 7, first: /bash-creation-code-1188\.webp$/ },
  ];

  for (const project of expected) {
    await page.goto(`/projets/${project.slug}`);
    const gallery = page.getByRole("region", { name: "Captures du projet" });
    const figures = gallery.locator("figure");

    await expect(figures).toHaveCount(project.count);
    await expect(figures.first().locator("img")).toHaveAttribute("src", project.first);
    const sources = await gallery
      .locator("img")
      .evaluateAll((images) => images.map((image) => image.getAttribute("src") ?? ""));
    expect(
      sources.every((src) => src.startsWith(`/assets/images/projects/${project.slug}/`)),
    ).toBe(true);
    await expect(figures.first().locator("figcaption")).toContainText("01 /");
  }
});

test("case-study captures remain legible on a portrait phone with reduced motion", async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/projets/cisco-rip");

  const documentWidth = await page.evaluate(
    () => document.documentElement.scrollWidth,
  );
  expect(documentWidth).toBeLessThanOrEqual(360);

  const figure = page
    .getByRole("region", { name: "Captures du projet" })
    .locator("figure")
    .first();
  await figure.scrollIntoViewIfNeeded();
  await expect(figure.locator("img")).toBeVisible();
  await expect(figure.locator("figcaption")).toBeVisible();
  await expect(figure.locator("img")).toHaveCSS("opacity", "1");
});

test("project panels show the matching reviewed media before interaction", async ({
  page,
}) => {
  await page.goto("/projets");

  await expect(page.locator(".project-index > li")).toHaveCount(8);
  await expect(
    page.getByRole("heading", { name: "Des idées mises à l’épreuve." }),
  ).toBeVisible();
  await expect(page.locator(".projects-hero")).toHaveCSS(
    "background-color",
    "rgb(24, 24, 24)",
  );
  const passwordProject = page.getByRole("link", {
    name: /Testeur de mot de passe/,
  });
  const passwordPreview = passwordProject.locator(".project-card__preview");
  await expect(
    passwordProject.locator(".project-card__technology"),
  ).toHaveText(["HTML", "CSS", "JavaScript"]);
  await passwordProject.scrollIntoViewIfNeeded();
  await expect(passwordProject.locator("xpath=..")).toHaveCSS(
    "transform",
    "none",
  );
  const beforeHover = await passwordProject.boundingBox();

  await expect(passwordPreview.locator("img")).toHaveAttribute(
    "src",
    "/assets/images/projects/password-checker-code.png",
  );
  await expect(passwordPreview).toHaveCSS("opacity", "1");
  await passwordProject.hover();
  await expect(passwordPreview).toHaveCSS("opacity", "1");
  const afterHover = await passwordProject.boundingBox();
  expect({
    x: afterHover?.x,
    width: afterHover?.width,
    height: afterHover?.height,
  }).toEqual({
    x: beforeHover?.x,
    width: beforeHover?.width,
    height: beforeHover?.height,
  });

  await page.mouse.move(0, 0);
  let projectFocused = false;
  for (let index = 0; index < 20 && !projectFocused; index += 1) {
    await page.keyboard.press("Tab");
    projectFocused = await passwordProject.evaluate(
      (element) => element === document.activeElement,
    );
  }
  expect(projectFocused).toBe(true);
  await expect(passwordPreview).toHaveCSS("opacity", "1");

  await expect(
    page
      .getByRole("link", { name: /Assistant de diagnostic système et réseau/ })
      .locator(".project-card__preview"),
  ).toHaveCount(0);
});

test("reviewed project previews remain visible and links usable on touch-sized layouts", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/projets");

  const project = page.getByRole("link", {
    name: /Infrastructure Cisco — RIP/,
  });
  const preview = project.locator(".project-card__preview");
  await expect(preview.locator("img")).toHaveAttribute(
    "src",
    "/assets/images/projects/cisco-topology.png",
  );
  await expect(preview).toHaveCSS("opacity", "1");

  await project.click();
  await expect(page).toHaveURL(/\/projets\/cisco-rip$/);
});

test("the static not-found document links back to working pages", async ({
  page,
}) => {
  await page.goto("/404.html");

  await expect(
    page.getByRole("heading", { name: "Cette page n’existe pas." }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "Retour à l’accueil" }),
  ).toHaveAttribute("href", "/");
  await expect(
    page.getByRole("link", { name: "Voir les projets" }),
  ).toHaveAttribute("href", "/projets");
});

test("project list shows the evidence-based statuses", async ({ page }) => {
  await page.goto("/projets");
  for (const title of [
    "Script de surveillance réseau",
    "Script de diagnostic Linux",
    "Automatisation Bash et gestionnaire d’utilisateurs",
  ]) {
    const card = page.locator(".project-index__item").filter({ hasText: title });
    await expect(card).toContainText("Démonstration réalisée");
  }
});
