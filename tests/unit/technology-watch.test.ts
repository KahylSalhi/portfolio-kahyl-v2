import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { passkeyNews, passkeySources } from "../../app/data/technology-watch";

const readRoute = () =>
  readFileSync(
    new URL("../../app/routes/technology-watch.tsx", import.meta.url),
    "utf8",
  );

describe("Passkeys technology watch", () => {
  it("publishes the four dated announcements in chronological order", () => {
    expect(passkeyNews.map(({ publishedOn }) => publishedOn)).toEqual([
      "2025-05-01",
      "2026-05-07",
      "2026-07-13",
      "2026-10-15",
    ]);
  });

  it("ties every announcement to a source published the same day", () => {
    for (const news of passkeyNews) {
      const source = passkeySources.find(({ id }) => id === news.sourceId);

      expect(source, news.sourceId).toBeDefined();
      expect(source?.date).toBe(news.publishedAt);
    }
  });

  it("presents the usage figures as estimates, not exact counts", () => {
    const figures = passkeyNews.filter(({ title }) =>
      title.includes("milliards"),
    );

    expect(figures).toHaveLength(2);
    for (const figure of figures) {
      expect(figure.summary).toContain("estime");
    }
  });

  it("gives each source a title, an organisation, a date and an official URL", () => {
    expect(passkeySources.length).toBeGreaterThanOrEqual(3);

    for (const source of passkeySources) {
      expect(source.title.length).toBeGreaterThan(10);
      expect(source.organization.length).toBeGreaterThan(3);
      expect(source.date.length).toBeGreaterThan(8);
      expect(new URL(source.url).protocol).toBe("https:");
      expect(new URL(source.url).hostname).toMatch(
        /^(www\.microsoft\.com|fidoalliance\.org|passkeys\.dev)$/,
      );
    }
  });

  it("states the limits of Passkeys and the synchronisation nuance", () => {
    const route = readRoute();

    expect(route).toContain(
      "Les Passkeys ne protègent pas contre toutes les cyberattaques",
    );
    expect(route).toContain("synchronisée");
    expect(route).toContain("Mon analyse");
  });
});
