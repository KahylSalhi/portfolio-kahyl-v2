import { describe, expect, it } from "vitest";
import { ciscoAddressingPlan } from "../../app/data/cisco-rip-evidence";
import { getProjectGallery } from "../../app/data/galleries";

const ciscoIds = getProjectGallery("cisco-rip")?.items.map((item) => item.id) ?? [];

describe("verified Cisco addressing plan", () => {
  it("cites a Cisco capture for every captured value", () => {
    for (const row of ciscoAddressingPlan.filter((entry) => entry.kind !== "not-captured")) {
      expect(ciscoIds).toContain(row.sourceId);
    }
  });

  it("infers nothing for Router2", () => {
    const router2 = ciscoAddressingPlan.filter((row) => row.device === "Router2");
    expect(router2).toEqual([
      { device: "Router2", kind: "not-captured", label: "Configuration", value: "Configuration non capturée" },
    ]);
    expect(JSON.stringify(ciscoAddressingPlan)).not.toContain("192.168.2.1/");
  });

  it("keeps the values read in the captures", () => {
    const value = (device: string, label: string) =>
      ciscoAddressingPlan.find((row) => row.device === device && row.label === label)?.value;
    expect(value("Router0", "G0/0")).toBe("192.168.1.1/24");
    expect(value("Router0", "S0/3/0")).toBe("10.0.0.1/24, clock rate 64000");
    expect(value("Router3", "S0/3/0")).toBe("10.0.0.2/24");
    expect(value("Router3", "S0/3/1")).toBe("10.0.1.1/24, clock rate 64000");
    expect(value("Router3", "G0/0")).toBe("192.168.3.1/24");
    expect(value("PC1", "ping 192.168.2.10")).toContain("TTL 125");
    expect(value("PC1", "ping 192.168.3.10")).toContain("TTL 126");
  });
});
