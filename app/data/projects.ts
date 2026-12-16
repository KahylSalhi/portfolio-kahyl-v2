import type { Project } from "./types";

/*
 * Project content. Every statement is backed by a published capture (see
 * specs/002-direction-artistique/contracts/gallery-content.md §3) or by the previous
 * portfolio description, and says so when a detail is still to confirm.
 * `caseStudy.limitations` and `limitations` share the same list: the case study shows it once.
 */

const passwordLimits = [
  "Le score compte des critères de composition ; il ne mesure ni l'entropie, ni la présence du mot de passe dans une liste de fuites.",
  "Dates et rôle individuel non documentés.",
];

const ciscoLimits = [
  "Simulation pédagogique ; aucun déploiement réel n'est établi.",
  "La configuration de Router2 n'a pas été capturée.",
  "Le fichier de simulation Packet Tracer d'origine n'a pas été retrouvé.",
  "La contribution individuelle reste à confirmer.",
];

const assistantLimits = [
  "Prototype à règles, et non une IA générative : chaque réponse est écrite à l'avance.",
  "Le code présenté provient du premier prototype ; la version actuelle utilise d'autres mots-clés et un autre format de réponse.",
  "Les conseils et la contribution individuelle ne sont pas validés indépendamment.",
];

const monitorLimits = [
  "Une seule requête par cible : une réponse perdue suffit à afficher INJOIGNABLE.",
  "Cibles écrites dans le script ; ni planification, ni historique, ni alerte.",
  "Une exécution capturée ; le fichier source n'a pas été retrouvé en dehors des captures.",
];

const diagnosticLimits = [
  "Le script affiche les sorties brutes des commandes, sans seuil ni interprétation.",
  "Les volumes et interfaces affichés sont ceux de l'environnement WSL2.",
  "Nom de la machine et adresses propres à la machine masqués dans les captures.",
  "Le fichier source n'a pas été retrouvé en dehors des captures.",
];

const vigilflowLimits = [
  "Les états des équipements sont simulés ; aucun test réseau réel n'est effectué.",
  "Connexion locale de démonstration, sans authentification serveur.",
  "Dans les données de démonstration, l'équipement « PC1 » est typé « Imprimante » ; la capture d'origine est conservée telle quelle.",
  "Aucun déploiement comme service de supervision n'est établi.",
];

const bashLimits = [
  "Les actions demandent les droits sudo.",
  "Aucune validation du format du nom saisi n'apparaît dans le code capturé.",
  "Le filtre UID ≥ 1000 affiche aussi le compte système nobody.",
  "Noms des comptes de test et nom de la machine masqués dans les captures.",
  "Le fichier source n'a pas été retrouvé en dehors des captures.",
  "Une seule entrée est présentée : la carte « scripts Bash pour automatisation » de l'ancien portfolio renvoie à cette page, et l'existence d'une réalisation distincte n'est pas établie.",
];

const biovisionLimits = [
  "Sept étendues DHCP sont créées, mais une seule est validée par les tests.",
  "Le WAN de pfSense était déconnecté pendant les tests : l'accès à Internet n'a pas été testé.",
  "Certaines règles pfSense et affectations de groupes ne sont pas entièrement validées.",
  "Environnement de préparation virtualisé, et non une infrastructure en production.",
  "Aucune capture n'est publiée : la fiche repose sur la description de la réalisation.",
];

export const projects: Project[] = [
  {
    slug: "password-checker",
    title: "Testeur de mot de passe",
    summary:
      "Démonstration web qui vérifie cinq critères de composition et traduit le score en cinq niveaux.",
    statusLabel: "Démonstration pédagogique",
    caseStudy: {
      context:
        "Une page web au style terminal analyse un mot de passe saisi dans un champ masqué.",
      objectives: [
        "Afficher en direct les critères de composition remplis ou manquants.",
        "Rendre le résultat lisible par un niveau et une couleur.",
      ],
      workPerformed: [
        "analyser() vérifie par expressions régulières cinq critères : au moins 12 caractères, une majuscule, une minuscule, un chiffre et un caractère spécial.",
        "Le nombre de critères remplis devient un score sur 5, associé par afficher() à un niveau, de « Très faible » à « Très fort », et à une couleur.",
        "critere() affiche chaque critère avec ✓ en vert ou ✗ en rouge.",
      ],
      outcome:
        "La démonstration illustre des contrôles de composition ; elle ne constitue pas une évaluation complète de la sécurité d'un mot de passe.",
      limitations: passwordLimits,
    },
    technologies: ["HTML", "CSS", "JavaScript"],
    status: "working-demo",
    results: [
      "Les captures montrent les niveaux Très faible (1/5), Faible (2/5), Fort (4/5) et Très fort (5/5) selon les critères remplis.",
    ],
    limitations: passwordLimits,
    mediaIds: [
      "mdp-interface",
      "mdp-analyse-code",
      "mdp-afficher-code",
      "mdp-critere-code",
      "mdp-resultat-tres-faible",
      "mdp-resultat-faible",
      "mdp-resultat-fort",
      "mdp-resultat-tres-fort",
    ],
    relatedProjectSlugs: [],
    contentStatus: "draft",
    media: [
      {
        src: "/assets/images/projects/password-checker-code.png",
        alt: "Extrait JavaScript vérifiant cinq critères de composition.",
        caption:
          "Extrait du script : cinq critères alimentent un score sur 5 et son niveau.",
      },
    ],
  },
  {
    slug: "cisco-rip",
    title: "Infrastructure Cisco — RIP",
    summary:
      "Simulation Packet Tracer de routage dynamique RIP v2 entre trois routeurs Cisco 2911.",
    statusLabel: "Simulation",
    caseStudy: {
      context:
        "Exercice de routage dynamique réalisé dans Cisco Packet Tracer : trois réseaux locaux reliés par des liaisons série.",
      objectives: [
        "Faire échanger leurs routes à plusieurs routeurs avec RIP version 2.",
        "Vérifier la connectivité entre réseaux distants par des tests ping.",
      ],
      workPerformed: [
        "Topologie de trois routeurs Cisco 2911 reliés par des liaisons série, avec un PC sur le réseau local de chaque routeur.",
        "Configuration en CLI IOS de Router0 et de Router3 : adresses des interfaces, clock rate 64000 sur une interface série de chaque routeur, RIP version 2 et no auto-summary.",
        "Correction d'une commande mal saisie (« no shurdown »), refusée par IOS puis ressaisie.",
        "Tests ping depuis PC1 vers deux réseaux distants.",
      ],
      outcome:
        "PC1 joint les deux réseaux distants testés ; les tables de routage n'ont pas été capturées.",
      limitations: ciscoLimits,
    },
    technologies: ["Cisco Packet Tracer", "Cisco IOS", "RIP v2"],
    status: "simulation",
    results: [
      "PC1 joint 192.168.2.10 (TTL 125) et 192.168.3.10 (TTL 126) ; pour chaque test, la première requête expire et les trois suivantes reçoivent une réponse.",
      "Les deux configurations capturées activent RIP version 2 avec no auto-summary.",
    ],
    limitations: ciscoLimits,
    mediaIds: [
      "cisco-topologie",
      "cisco-router0-config",
      "cisco-router3-config",
      "cisco-ping-pc1",
    ],
    relatedProjectSlugs: [],
    contentStatus: "draft",
    media: [
      {
        src: "/assets/images/projects/cisco-topology.png",
        alt: "Topologie Cisco Packet Tracer reliant des postes et des routeurs.",
        caption:
          "Topologie Packet Tracer : trois routeurs Cisco 2911 et un PC par réseau local.",
      },
    ],
  },
  {
    slug: "system-network-diagnostic",
    title: "Assistant de diagnostic système et réseau",
    summary:
      "Prototype pédagogique qui associe des mots-clés à des pistes de diagnostic prédéfinies.",
    statusLabel: "Prototype à règles",
    caseStudy: {
      context:
        "Une page web reçoit une description de problème et affiche des commandes et des pistes préparées.",
      objectives: [
        "Illustrer des pistes de diagnostic système et réseau à partir de mots-clés.",
      ],
      workPerformed: [
        "Deux versions de l'interface : un premier prototype, dont proviennent les captures de code, puis la version actuelle au style terminal.",
        "Dans le premier prototype, analyser() lit la question en minuscules puis applique des règles par mot-clé, dont une règle « ping » et une règle DNS.",
        "Les règles capturées proposent des commandes à lancer : ping 8.8.8.8, ip addr et ip route pour la règle « ping » ; nslookup google.com, ping google.com et ping 8.8.8.8 pour la règle DNS.",
        "Les thèmes annoncés incluent le réseau, le DNS, les permissions, SSH, le pare-feu, DHCP, Bash, IP et les services.",
      ],
      outcome:
        "Pour un problème de connectivité, la version actuelle affiche une catégorie, cinq commandes commentées et quatre pistes dans l'ordre.",
      limitations: assistantLimits,
    },
    technologies: ["HTML", "CSS", "JavaScript"],
    status: "prototype",
    results: [
      "Des réponses prédéfinies sont associées à des mots-clés, avec des commandes et des pistes de diagnostic.",
    ],
    limitations: assistantLimits,
    mediaIds: [
      "assistant-interface",
      "assistant-analyser-code",
      "assistant-regle-ping-code",
      "assistant-regle-dns-code",
      "assistant-resultat",
    ],
    relatedProjectSlugs: [],
    contentStatus: "draft",
  },
  {
    slug: "network-monitor",
    title: "Script de surveillance réseau",
    summary:
      "Script Bash qui teste par ping une liste d'hôtes et affiche un état coloré pour chacun.",
    statusLabel: "Démonstration réalisée",
    caseStudy: {
      context:
        "Script écrit dans nano et exécuté dans un terminal Linux, dans le cadre de la formation.",
      objectives: ["Vérifier rapidement si plusieurs hôtes répondent au ping."],
      workPerformed: [
        "Liste de quatre cibles dans un tableau Bash : deux résolveurs DNS publics, l'adresse privée 192.168.1.1 et un nom de domaine.",
        "Une requête ping par cible, sortie masquée, puis lecture du code de retour.",
        "Affichage ACTIVE en vert ou INJOIGNABLE en rouge avec des séquences de couleur ANSI.",
      ],
      outcome:
        "Lors de l'exécution capturée, trois cibles répondent et 192.168.1.1 est injoignable depuis cet environnement.",
      limitations: monitorLimits,
    },
    technologies: ["Bash", "ping"],
    status: "working-demo",
    results: [
      "8.8.8.8, 1.1.1.1 et google.com sont affichés ACTIVE ; 192.168.1.1 est affiché INJOIGNABLE.",
    ],
    limitations: monitorLimits,
    mediaIds: ["surveillance-code", "surveillance-execution"],
    relatedProjectSlugs: [],
    contentStatus: "draft",
  },
  {
    slug: "linux-diagnostic",
    title: "Script de diagnostic Linux",
    summary:
      "Script Bash qui rassemble le nom de la machine, les adresses IP, un test de connectivité, le disque, la mémoire et les premiers processus.",
    statusLabel: "Démonstration réalisée",
    caseStudy: {
      context: "Script écrit dans nano et exécuté sous WSL2.",
      objectives: [
        "Rassembler des informations système utiles à une première observation.",
      ],
      workPerformed: [
        "Six blocs successifs, chacun précédé d'un titre : hostname, ip a filtré sur inet, ping -c 2 8.8.8.8, df -h, free -h et ps aux limité à cinq lignes.",
        "Exécution complète, de l'en-tête jusqu'au message de fin.",
      ],
      outcome:
        "L'exécution capturée affiche les six blocs ; le ping vers 8.8.8.8 reçoit deux réponses sur deux.",
      limitations: diagnosticLimits,
    },
    technologies: ["Bash", "WSL"],
    status: "working-demo",
    results: [
      "Les six informations sont affichées dans l'ordre, avec deux réponses sur deux au ping vers 8.8.8.8.",
    ],
    limitations: diagnosticLimits,
    mediaIds: [
      "diagnostic-code",
      "diagnostic-execution-reseau",
      "diagnostic-execution-disque-ram",
      "diagnostic-execution-processus",
    ],
    relatedProjectSlugs: [],
    contentStatus: "draft",
  },
  {
    slug: "vigilflow",
    title: "VigilFlow — tableau de bord IT",
    summary:
      "Prototype front-end avec équipements, filtres, incidents et états simulés.",
    statusLabel: "Prototype simulé",
    caseStudy: {
      context:
        "Une interface locale présente un tableau de bord de supervision fictif.",
      objectives: [
        "Illustrer une interface de suivi d'équipements et d'incidents.",
      ],
      workPerformed: [
        "Écran de connexion local, puis tableau de bord à quatre compteurs : machines surveillées, en ligne, hors ligne et alertes critiques.",
        "Formulaire d'ajout d'une machine avec nom, adresse IP et type d'équipement.",
        "Graphique « État de l'infrastructure » et notification d'anomalie.",
        "Liste des équipements simulés (adresse IP, type, dernier test, statut) et incidents récents, conservés localement dans le navigateur.",
      ],
      outcome:
        "Le prototype présente des états et des graphiques de démonstration dans le navigateur.",
      limitations: vigilflowLimits,
    },
    technologies: ["HTML", "CSS", "JavaScript", "localStorage"],
    status: "prototype",
    results: [
      "Le tableau de bord capturé affiche 5 machines surveillées, 4 en ligne, 1 hors ligne et 0 alerte critique.",
    ],
    limitations: vigilflowLimits,
    mediaIds: [
      "vigilflow-connexion",
      "vigilflow-tableau-de-bord",
      "vigilflow-ajout-machine",
      "vigilflow-graphique",
      "vigilflow-equipements",
    ],
    relatedProjectSlugs: [],
    contentStatus: "draft",
    media: [
      {
        src: "/assets/images/projects/vigilflow-chart.png",
        alt: "Graphique du prototype VigilFlow illustrant des états simulés.",
        caption:
          "Écran du graphique de démonstration ; les états affichés sont simulés.",
      },
    ],
  },
  {
    slug: "bash-user-manager",
    title: "Automatisation Bash et gestionnaire d’utilisateurs",
    summary:
      "Menu Bash qui crée, supprime et liste des comptes utilisateurs Linux, avec un contrôle d'existence avant chaque action.",
    statusLabel: "Démonstration réalisée",
    caseStudy: {
      context:
        "Script gestion-users.sh, exécuté dans un terminal Linux, pour les opérations courantes sur les comptes.",
      objectives: [
        "Présenter des actions de création, suppression et liste d'utilisateurs.",
      ],
      workPerformed: [
        "Fonctions creer_utilisateur, supprimer_utilisateur et lister_utilisateurs appelées depuis un menu while/case à quatre choix.",
        "Vérification de l'existence du compte avec id avant sudo useradd -m ou sudo userdel -r.",
        "Liste des comptes d'UID supérieur ou égal à 1000, lus dans /etc/passwd avec awk.",
        "Messages de succès et d'erreur colorés, pause entre deux actions.",
      ],
      outcome:
        "Les captures montrent une création réussie, le refus d'un compte existant, une suppression réussie, l'erreur sur un compte absent, la liste des comptes et la sortie du menu.",
      limitations: bashLimits,
    },
    technologies: ["Bash", "Ubuntu"],
    status: "working-demo",
    results: [
      "Chaque action du menu est capturée avec son cas de succès et son cas d'erreur.",
    ],
    limitations: bashLimits,
    mediaIds: [
      "bash-creation-code",
      "bash-suppression-liste-code",
      "bash-menu-code",
      "bash-creation-execution",
      "bash-suppression-execution",
      "bash-liste-execution",
      "bash-sortie-execution",
    ],
    relatedProjectSlugs: [],
    contentStatus: "draft",
    media: [
      {
        src: "/assets/images/projects/bash-user-manager-code.png",
        alt: "Extrait de Bash illustrant la création d'un utilisateur avec une variable.",
        caption:
          "Extrait de code : création d'un compte après vérification de son existence.",
      },
    ],
  },
  {
    slug: "biovision",
    title: "BioVision — Déploiement d'une infrastructure réseau virtualisée",
    summary:
      "Préparation au BTS blanc sous VMware : domaine Active Directory, DNS, DHCP, poste Windows 11 et pare-feu pfSense.",
    statusLabel: "Partiellement réalisé",
    caseStudy: {
      context:
        "Projet réalisé pour la préparation au BTS blanc : monter sous VMware une infrastructure réseau virtualisée autour du domaine Active Directory BioVision.com.",
      objectives: [
        "Déployer un domaine Active Directory avec ses services DNS et DHCP.",
        "Raccorder un poste Windows 11 au domaine et y authentifier un utilisateur.",
        "Placer un pare-feu pfSense sur le réseau.",
        "Segmenter le réseau en VLAN avec routage inter-VLAN, relais DHCP et DNS secondaire.",
      ],
      environment: [
        ["Virtualisation", "VMware, réseau VMnet1 en 172.20.0.0/24"],
        ["Serveur", "SrvBio, Windows Server 2025, 172.20.0.10"],
        ["Poste client", "PC-ADMIN01, Windows 11"],
        ["Annuaire et services", "Domaine BioVision.com : AD DS, DNS, DHCP"],
        ["Pare-feu", "pfSense, LAN 172.20.0.1"],
      ],
      workPerformed: [
        "Création et configuration des machines virtuelles.",
        "Adressage du serveur SrvBio en 172.20.0.10.",
        "Installation et configuration d'Active Directory, avec création des unités d'organisation, des utilisateurs et des groupes.",
        "Installation et configuration du service DHCP, avec sept étendues créées.",
        "Attribution d'une adresse DHCP au poste Windows 11, puis intégration du poste au domaine.",
        "Installation de pfSense : LAN en 172.20.0.1, DHCP désactivé, WAN déconnecté pendant les tests.",
      ],
      outcome:
        "La chaîne principale est vérifiée : le poste Windows 11 reçoit une adresse par DHCP, rejoint le domaine et l'authentification d'un utilisateur du domaine fonctionne.",
      limitations: biovisionLimits,
      remaining: [
        "Configurer les VLAN et le routage inter-VLAN.",
        "Configurer le relais DHCP.",
        "Mettre en place le serveur DNS secondaire sous Debian.",
        "Tester les six autres étendues DHCP.",
        "Finaliser les règles pfSense et les affectations de groupes.",
      ],
    },
    technologies: [
      "VMware",
      "Windows Server 2025",
      "Windows 11",
      "Active Directory",
      "DNS",
      "DHCP",
      "pfSense",
    ],
    status: "partial",
    results: [
      "DHCP : une étendue validée ; PC-ADMIN01 a reçu une adresse.",
      "Domaine : PC-ADMIN01 est intégré à BioVision.com.",
      "Authentification : la connexion d'un utilisateur du domaine est vérifiée.",
      "Contrôles réseau et DNS menés avec ipconfig, ping, nslookup et whoami.",
    ],
    limitations: biovisionLimits,
    mediaIds: [],
    relatedProjectSlugs: [],
    contentStatus: "draft",
  },
];

export function getProjectBySlug(slug: string | undefined) {
  return projects.find((project) => project.slug === slug);
}
