/*
 * « Compétences développées » (spec 003). Each skill is backed by the captures listed in
 * `proof` (gallery ids). BioVision has no capture: its skills rest on the owner's description.
 * `fix` is used only where a problem and its correction are documented.
 */
export interface DevelopedSkill {
  title: string;
  how: string;
  proof: string[];
  fix?: string;
}

export const projectSkills: Record<string, DevelopedSkill[]> = {
  "password-checker": [
    {
      title: "Traduire une règle de sécurité en contrôles vérifiables",
      how: "Écrire l'analyse a conduit à transformer cinq exigences de composition en tests par expressions régulières, réunis dans un score.",
      proof: ["mdp-analyse-code"],
    },
    {
      title: "Découper un script en fonctions à rôle unique",
      how: "Le calcul du score, l'affichage du niveau et l'affichage de chaque critère sont confiés à trois fonctions distinctes.",
      proof: ["mdp-analyse-code", "mdp-afficher-code", "mdp-critere-code"],
    },
    {
      title: "Restituer un diagnostic compréhensible",
      how: "Associer à chaque score un niveau, une couleur et une liste de critères a demandé d'indiquer précisément ce qui manque.",
      proof: ["mdp-afficher-code", "mdp-resultat-faible"],
    },
    {
      title: "Contrôler un comportement avec plusieurs cas",
      how: "Des saisies aboutissant aux scores 1, 2, 4 et 5 sur 5 permettent de vérifier que le niveau affiché suit les critères remplis.",
      proof: [
        "mdp-resultat-tres-faible",
        "mdp-resultat-faible",
        "mdp-resultat-fort",
        "mdp-resultat-tres-fort",
      ],
    },
  ],
  "cisco-rip": [
    {
      title: "Construire une topologie routée",
      how: "Relier trois routeurs 2911 par des liaisons série, avec un réseau local derrière chacun, a fait travailler l'organisation des réseaux et de leurs liens.",
      proof: ["cisco-topologie"],
    },
    {
      title: "Configurer des interfaces en ligne de commande IOS",
      how: "Router0 et Router3 ont demandé d'adresser chaque interface et de fixer le clock rate sur une interface série.",
      proof: ["cisco-router0-config", "cisco-router3-config"],
    },
    {
      title: "Mettre en place un routage dynamique",
      how: "Activer RIP version 2 et déclarer les réseaux de chaque routeur a permis de pratiquer l'échange automatique de routes.",
      proof: ["cisco-router0-config", "cisco-router3-config"],
    },
    {
      title: "Vérifier une connectivité de bout en bout",
      how: "Les tests ping depuis PC1 vers deux réseaux distants ont servi à contrôler le résultat et à lire les réponses, dont une première requête expirée.",
      proof: ["cisco-ping-pc1"],
    },
    {
      title: "Lire un refus d'IOS et corriger la commande",
      how: "Le refus d'une commande mal saisie a conduit à relire la saisie puis à la ressaisir correctement.",
      proof: ["cisco-router0-config"],
      fix: "« no shurdown » est refusée par IOS, puis corrigée.",
    },
  ],
  "system-network-diagnostic": [
    {
      title: "Formaliser une démarche de diagnostic",
      how: "Associer des mots-clés à des commandes et à des pistes a obligé à ordonner les vérifications face à un problème décrit.",
      proof: ["assistant-regle-ping-code", "assistant-resultat"],
    },
    {
      title: "Distinguer une panne DNS d'une panne de connectivité",
      how: "La règle DNS compare un test par nom et un test par adresse IP pour isoler un problème de résolution.",
      proof: ["assistant-regle-dns-code"],
    },
    {
      title: "Programmer le traitement d'une saisie",
      how: "La fonction d'analyse normalise la question en minuscules et gère le champ vide avant d'appliquer les règles.",
      proof: ["assistant-analyser-code"],
    },
    {
      title: "Faire évoluer un prototype",
      how: "Passer du premier prototype à la version actuelle a conduit à revoir l'interface, les mots-clés et le format de réponse.",
      proof: ["assistant-analyser-code", "assistant-interface", "assistant-resultat"],
    },
  ],
  "network-monitor": [
    {
      title: "Automatiser un contrôle de disponibilité",
      how: "Parcourir une liste de quatre cibles dans une boucle remplace quatre vérifications manuelles.",
      proof: ["surveillance-code"],
    },
    {
      title: "Exploiter le code de retour d'une commande",
      how: "La sortie du ping est masquée et c'est son code de retour qui décide de l'état affiché.",
      proof: ["surveillance-code"],
    },
    {
      title: "Interpréter un état réseau avec prudence",
      how: "Le résultat INJOIGNABLE de 192.168.1.1 se lit depuis le poste qui teste, et une seule requête ne suffit pas à conclure à une panne.",
      proof: ["surveillance-execution"],
    },
  ],
  "linux-diagnostic": [
    {
      title: "Automatiser un premier diagnostic de poste",
      how: "Enchaîner six vérifications titrées dans un script a permis de rendre la collecte d'informations répétable.",
      proof: ["diagnostic-code"],
    },
    {
      title: "Vérifier la configuration réseau et la connectivité",
      how: "Relever les adresses des interfaces puis interroger 8.8.8.8 fait travailler les deux premiers réflexes d'un diagnostic réseau.",
      proof: ["diagnostic-execution-reseau"],
    },
    {
      title: "Contrôler les ressources d'un système",
      how: "La lecture de l'espace disque, de la mémoire et des processus donne une première vue de l'état de la machine.",
      proof: ["diagnostic-execution-disque-ram", "diagnostic-execution-processus"],
    },
    {
      title: "Tenir compte de l'environnement d'exécution",
      how: "Les points de montage montrent une exécution sous WSL2 : les volumes et interfaces observés sont ceux de cet environnement.",
      proof: ["diagnostic-execution-disque-ram"],
    },
  ],
  vigilflow: [
    {
      title: "Concevoir un tableau de bord de supervision",
      how: "Choisir quatre compteurs a fait réfléchir aux informations à voir en premier : total, en ligne, hors ligne et alertes critiques.",
      proof: ["vigilflow-tableau-de-bord"],
    },
    {
      title: "Structurer un inventaire d'équipements",
      how: "La liste demande de définir pour chaque équipement une adresse IP, un type, un dernier test et un statut.",
      proof: ["vigilflow-equipements"],
    },
    {
      title: "Gérer une saisie conservée dans le navigateur",
      how: "Le formulaire d'ajout alimente des données de démonstration conservées localement.",
      proof: ["vigilflow-ajout-machine"],
    },
    {
      title: "Rendre un état d'infrastructure visible",
      how: "Le graphique et la notification d'anomalie traduisent des états simulés en information lisible.",
      proof: ["vigilflow-graphique"],
    },
  ],
  "bash-user-manager": [
    {
      title: "Administrer des comptes utilisateurs Linux",
      how: "Créer, supprimer et lister des comptes a fait pratiquer useradd, userdel et les droits sudo.",
      proof: ["bash-creation-code", "bash-suppression-liste-code"],
    },
    {
      title: "Sécuriser une action par un contrôle préalable",
      how: "Vérifier l'existence du compte avant d'agir évite de créer un doublon ou de supprimer un compte absent.",
      proof: ["bash-creation-execution", "bash-suppression-execution"],
    },
    {
      title: "Extraire des informations d'un fichier système",
      how: "Filtrer /etc/passwd par UID a permis de lister les comptes et d'observer que nobody passe aussi le filtre.",
      proof: ["bash-suppression-liste-code", "bash-liste-execution"],
    },
    {
      title: "Construire un outil d'administration à menu",
      how: "Des fonctions appelées par une boucle while et un case réunissent les actions et traitent les choix invalides.",
      proof: ["bash-menu-code", "bash-sortie-execution"],
    },
  ],
  biovision: [
    {
      title: "Monter un environnement réseau virtualisé",
      how: "Créer et configurer les machines sous VMware a permis de réunir serveur, poste client et pare-feu sur un même réseau.",
      proof: [],
    },
    {
      title: "Administrer un domaine Active Directory",
      how: "Installer AD DS, créer des unités d'organisation, des utilisateurs et des groupes puis intégrer le poste a fait pratiquer la chaîne complète jusqu'à l'authentification.",
      proof: [],
    },
    {
      title: "Mettre en service l'adressage et la résolution de noms",
      how: "La configuration du DHCP et l'attribution d'une adresse au poste Windows 11, avec les tests DNS, ont fait travailler les services dont dépend le domaine.",
      proof: [],
    },
    {
      title: "Diagnostiquer réseau, DNS et session",
      how: "Les commandes ipconfig, ping, nslookup et whoami ont servi à contrôler l'adressage, la connectivité, la résolution de noms et le compte connecté.",
      proof: [],
    },
    {
      title: "Configurer le réseau local d'un pare-feu",
      how: "Installer pfSense, adresser son interface LAN et désactiver son DHCP a demandé de répartir les rôles entre pare-feu et serveur.",
      proof: [],
    },
  ],
};
