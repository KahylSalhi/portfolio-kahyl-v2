const machines = [
  {
    name: "SrvBio",
    system: "Windows Server 2025",
    lines: ["172.20.0.10", "AD DS · DNS · DHCP"],
  },
  {
    name: "PC-ADMIN01",
    system: "Windows 11",
    lines: ["Adresse reçue par DHCP", "Membre de BioVision.com"],
  },
  {
    name: "pfSense",
    system: "Pare-feu",
    lines: ["LAN 172.20.0.1", "DHCP désactivé · WAN déconnecté"],
  },
];

/** Diagram rebuilt from the project description: it is not a capture and says so. */
export function BioVisionTopology() {
  return (
    <figure className="topology">
      <p className="topology__bus">VMware · VMnet1 · 172.20.0.0/24</p>
      <ul className="topology__machines">
        {machines.map((machine) => (
          <li key={machine.name}>
            <strong>{machine.name}</strong>
            <span>{machine.system}</span>
            {machine.lines.map((line) => (
              <span className="topology__value" key={line}>
                {line}
              </span>
            ))}
          </li>
        ))}
      </ul>
      <figcaption>
        Schéma reconstitué à partir de la description du projet ; ce n’est pas une capture.
      </figcaption>
    </figure>
  );
}
