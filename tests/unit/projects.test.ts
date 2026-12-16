import { describe, expect, it } from "vitest";
import { getProjectBySlug, projects } from "../../app/data/projects";
import { getProjectGallery } from "../../app/data/galleries";
import { isSafeProjectSlug } from "../../app/data/types";

describe("portfolio project content", () => {
  it("contains the eight stable, URL-safe case-study slugs", () => {
    expect(projects).toHaveLength(8);
    expect(projects.every((project) => isSafeProjectSlug(project.slug))).toBe(
      true,
    );
    expect(projects.map((project) => project.slug)).toEqual([
      "password-checker",
      "cisco-rip",
      "system-network-diagnostic",
      "network-monitor",
      "linux-diagnostic",
      "vigilflow",
      "bash-user-manager",
      "biovision",
    ]);
  });

  it("provides technology labels for every project-list entry", () => {
    expect(
      projects.every(
        (project) =>
          project.technologies.length > 0 &&
          project.technologies.every((technology) => technology.trim().length > 0),
      ),
    ).toBe(true);
  });

  it("does not resolve an unknown case-study slug", () => {
    expect(getProjectBySlug("not-a-real-project")).toBeUndefined();
  });

  it("labels demos and simulated behavior without inventing operational status", () => {
    expect(getProjectBySlug("password-checker")?.status).toBe("working-demo");
    expect(getProjectBySlug("cisco-rip")?.status).toBe("simulation");
    expect(getProjectBySlug("vigilflow")?.status).toBe("prototype");
    expect(getProjectBySlug("biovision")?.status).toBe("partial");
    expect(getProjectBySlug("biovision")?.statusLabel).toBe("Partiellement réalisé");
    expect(
      projects.filter((project) => project.status === "operational"),
    ).toHaveLength(0);
  });

  it("keeps the assistant description rule-based and the Bash overlap qualified", () => {
    expect(getProjectBySlug("system-network-diagnostic")?.summary).toContain(
      "mots-clés",
    );
    expect(
      getProjectBySlug("bash-user-manager")?.caseStudy.limitations.join(" "),
    ).toContain("distincte");
  });

  it("references only reviewed local image copies", () => {
    const mediaSources = projects.flatMap(
      (project) => project.media?.map((image) => image.src) ?? [],
    );

    expect(mediaSources).toHaveLength(4);
    expect(
      mediaSources.every((source) => source.startsWith("/assets/images/")),
    ).toBe(true);
    expect(
      mediaSources.some((source) => source.includes("ancien-portfolio")),
    ).toBe(false);
  });

  it("associates previews only with the four reviewed project images", () => {
    expect(
      projects
        .filter((project) => project.media?.length)
        .map((project) => [project.slug, project.media?.[0].src]),
    ).toEqual([
      [
        "password-checker",
        "/assets/images/projects/password-checker-code.png",
      ],
      ["cisco-rip", "/assets/images/projects/cisco-topology.png"],
      ["vigilflow", "/assets/images/projects/vigilflow-chart.png"],
      [
        "bash-user-manager",
        "/assets/images/projects/bash-user-manager-code.png",
      ],
    ]);
  });
});

describe("evidence-based project content (spec 002)", () => {
  it("marks the three Bash projects as completed demonstrations", () => {
    for (const slug of ["network-monitor", "linux-diagnostic", "bash-user-manager"]) {
      const project = getProjectBySlug(slug);
      expect(project?.status).toBe("working-demo");
      expect(project?.statusLabel).toBe("Démonstration réalisée");
    }
    expect(projects.filter((project) => project.status === "unverified")).toHaveLength(0);
  });

  it("no longer claims that captures are withheld", () => {
    const text = JSON.stringify(projects);
    expect(text).not.toMatch(/ne sont (donc )?pas (re)?publiées/);
    expect(text).not.toMatch(/pas publiées ici/);
  });

  it("lists each project's gallery captures as its media ids", () => {
    for (const project of projects) {
      expect(project.mediaIds).toEqual(
        getProjectGallery(project.slug)?.items.map((item) => item.id) ?? [],
      );
    }
  });

  it("states the verified Cisco and VigilFlow limits", () => {
    expect(getProjectBySlug("cisco-rip")?.limitations).toContain(
      "La configuration de Router2 n'a pas été capturée.",
    );
    expect(getProjectBySlug("vigilflow")?.limitations.join(" ")).toMatch(
      /« PC1 » est typé « Imprimante »/,
    );
  });

  it("shows one list of limitations per project", () => {
    for (const project of projects) {
      expect(project.caseStudy.limitations).toEqual(project.limitations);
    }
  });
});
