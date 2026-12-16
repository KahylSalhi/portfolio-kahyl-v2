import { describe, expect, it } from "vitest";
import config from "../../react-router.config";
import { getProjectGallery } from "../../app/data/galleries";
import { projectSkills } from "../../app/data/project-skills";
import { projects } from "../../app/data/projects";

describe("developed skills (spec 003)", () => {
  it("lists three to five skills for every project, and for no unknown one", () => {
    expect(Object.keys(projectSkills).sort()).toEqual(
      projects.map((project) => project.slug).sort(),
    );
    for (const project of projects) {
      const skills = projectSkills[project.slug];
      expect(skills.length, project.slug).toBeGreaterThanOrEqual(3);
      expect(skills.length, project.slug).toBeLessThanOrEqual(5);
      expect(new Set(skills.map(({ title }) => title)).size).toBe(skills.length);
    }
  });

  it("names abilities, not technologies", () => {
    for (const project of projects) {
      for (const skill of projectSkills[project.slug]) {
        expect(project.technologies).not.toContain(skill.title);
        expect(skill.how.length, skill.title).toBeGreaterThan(40);
        expect(skill.how.endsWith("."), skill.title).toBe(true);
      }
    }
  });

  it("cites only captures of the same gallery, and at least one when there is a gallery", () => {
    for (const project of projects) {
      const ids = getProjectGallery(project.slug)?.items.map(({ id }) => id) ?? [];
      for (const skill of projectSkills[project.slug]) {
        if (ids.length) expect(skill.proof.length, skill.title).toBeGreaterThan(0);
        for (const id of skill.proof) expect(ids, skill.title).toContain(id);
      }
    }
  });

  it("reports a learning from a correction only where one is documented", () => {
    const corrected = Object.entries(projectSkills)
      .filter(([, skills]) => skills.some((skill) => skill.fix))
      .map(([slug]) => slug);

    expect(corrected).toEqual(["cisco-rip"]);
  });

  it("claims no unfinished BioVision task as a skill", () => {
    expect(JSON.stringify(projectSkills.biovision)).not.toMatch(
      /VLAN|relais|secondaire|Debian|sept étendues/i,
    );
  });

  it("prerenders every case study", () => {
    for (const project of projects) {
      expect(config.prerender).toContain(`/projets/${project.slug}`);
    }
  });
});
