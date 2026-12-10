/**
 * Verified addressing plan of the Cisco RIP simulation (spec 002, research R8).
 * Every value is read from a published capture; Router2 was not captured, so no value is
 * inferred for it.
 */
export type AddressingDevice = "Router0" | "Router3" | "Router2" | "PC1";

export interface AddressingRow {
  device: AddressingDevice;
  kind: "interface" | "rip" | "ping" | "not-captured";
  label: string;
  value: string;
  /** Gallery id of the capture showing the value; absent only for not-captured rows. */
  sourceId?: string;
}

export const ciscoAddressingPlan: AddressingRow[] = [
  { device: "Router0", kind: "interface", label: "G0/0", value: "192.168.1.1/24", sourceId: "cisco-router0-config" },
  { device: "Router0", kind: "interface", label: "S0/3/0", value: "10.0.0.1/24, clock rate 64000", sourceId: "cisco-router0-config" },
  { device: "Router0", kind: "rip", label: "RIP v2", value: "network 192.168.1.0, network 10.0.0.0, no auto-summary", sourceId: "cisco-router0-config" },
  { device: "Router3", kind: "interface", label: "S0/3/0", value: "10.0.0.2/24", sourceId: "cisco-router3-config" },
  { device: "Router3", kind: "interface", label: "S0/3/1", value: "10.0.1.1/24, clock rate 64000", sourceId: "cisco-router3-config" },
  { device: "Router3", kind: "interface", label: "G0/0", value: "192.168.3.1/24", sourceId: "cisco-router3-config" },
  { device: "Router3", kind: "rip", label: "RIP v2", value: "network 192.168.3.0, network 10.0.0.0, network 10.0.1.0, no auto-summary", sourceId: "cisco-router3-config" },
  { device: "Router2", kind: "not-captured", label: "Configuration", value: "Configuration non capturée" },
  { device: "PC1", kind: "ping", label: "ping 192.168.2.10", value: "1 expiration puis 3 réponses, TTL 125", sourceId: "cisco-ping-pc1" },
  { device: "PC1", kind: "ping", label: "ping 192.168.3.10", value: "1 expiration puis 3 réponses, TTL 126", sourceId: "cisco-ping-pc1" },
];
