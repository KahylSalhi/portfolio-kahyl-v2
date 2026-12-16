export interface WatchSource {
  id: string;
  title: string;
  organization: string;
  date: string;
  url: string;
}

export interface WatchNews {
  sourceId: string;
  publishedAt: string;
  publishedOn: string;
  organization: string;
  title: string;
  summary: string;
}

export const passkeySources = [
  {
    id: "microsoft-2025",
    title:
      "Pushing passkeys forward: Microsoft’s latest updates for simpler, safer sign-ins",
    organization: "Microsoft Security Blog",
    date: "1er mai 2025",
    url: "https://www.microsoft.com/en-us/security/blog/2025/05/01/pushing-passkeys-forward-microsofts-latest-updates-for-simpler-safer-sign-ins/",
  },
  {
    id: "fido-mai-2026",
    title:
      "FIDO Alliance Reports Accelerating Global Passkey Adoption on World Passkey Day 2026",
    organization: "FIDO Alliance",
    date: "7 mai 2026",
    url: "https://fidoalliance.org/fido-alliance-reports-accelerating-global-passkey-adoption-on-world-passkey-day-2026/",
  },
  {
    id: "microsoft-entra-2026",
    title:
      "Microsoft Entra ID security updates: Passkeys are the default authentication method in Entra ID",
    organization: "Microsoft Security Blog",
    date: "13 juillet 2026",
    url: "https://www.microsoft.com/en-us/security/blog/2026/07/13/microsoft-entra-id-security-updates-passkeys-are-the-default-authentication-method-in-entra-id/",
  },
  {
    id: "fido-octobre-2026",
    title:
      "7 Billion Passkeys and Counting: The Next Chapter of Passwordless Authentication",
    organization: "FIDO Alliance",
    date: "15 octobre 2026",
    url: "https://fidoalliance.org/7-billion-passkeys-and-counting-the-next-chapter-of-passwordless-authentication/",
  },
  {
    id: "passkeys-dev",
    title: "What are passkeys?",
    organization: "passkeys.dev — membres du W3C et de la FIDO Alliance",
    date: "mise à jour le 21 septembre 2026",
    url: "https://passkeys.dev/docs/intro/what-are-passkeys/",
  },
  {
    id: "fido-passkeys",
    title: "FIDO Passkeys: Passwordless Authentication",
    organization: "FIDO Alliance",
    date: "sans date affichée, consultée le 17 décembre 2026",
    url: "https://fidoalliance.org/passkeys/",
  },
] satisfies readonly WatchSource[];

export const passkeyNews = [
  {
    sourceId: "microsoft-2025",
    publishedAt: "1er mai 2025",
    publishedOn: "2025-05-01",
    organization: "Microsoft",
    title: "Nouveaux comptes sans mot de passe par défaut",
    summary:
      "Microsoft annonce que les nouveaux comptes Microsoft, destinés au grand public, sont désormais sans mot de passe par défaut.",
  },
  {
    sourceId: "fido-mai-2026",
    publishedAt: "7 mai 2026",
    publishedOn: "2026-05-07",
    organization: "FIDO Alliance",
    title: "5 milliards de Passkeys",
    summary:
      "La FIDO Alliance estime que 5 milliards de Passkeys sont utilisées dans le monde.",
  },
  {
    sourceId: "microsoft-entra-2026",
    publishedAt: "13 juillet 2026",
    publishedOn: "2026-07-13",
    organization: "Microsoft Entra ID",
    title: "Les Passkeys par défaut en entreprise",
    summary:
      "Microsoft annonce un déploiement progressif à partir du 1er septembre 2026 (cloud public) : les utilisateurs du SMS ou de l’appel vocal sont invités à enregistrer une Passkey.",
  },
  {
    sourceId: "fido-octobre-2026",
    publishedAt: "15 octobre 2026",
    publishedOn: "2026-10-15",
    organization: "FIDO Alliance",
    title: "7 milliards de Passkeys",
    summary:
      "La FIDO Alliance estime désormais que 7 milliards de Passkeys sont utilisées dans le monde.",
  },
] satisfies readonly WatchNews[];
