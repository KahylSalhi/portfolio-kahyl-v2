# Contract: Gallery content and evidence-based project text

**Feature**: `002-direction-artistique` | **Date**: 2026-12-10

This contract is the single source for the published selection
(`app/data/project-galleries.json`) and for the project text changes in
`app/data/projects.ts`. Every caption and statement was written after viewing the capture it
cites. Values that were masked are never written here. Stages: **P** = « Présentation »,
**C** = « Code ou configuration », **E** = « Exécution et résultats ». « Masquée » means the
published image comes from the verified masked copy.

## 1. Published selection (35 captures)

### password-checker — Testeur de mot de passe (8) — preview: `mdp-analyse-code`

| # | id | Source | Stage | Caption | Alt |
|---|---|---|---|---|---|
| 1 | `mdp-interface` | projet-mdp-interface.png | P | Écran de départ : un champ de saisie masquée attend le mot de passe à analyser. L'invite de terminal affichée fait partie du décor de l'interface. | Interface du testeur de mot de passe avant toute saisie. |
| 2 | `mdp-analyse-code` | projet-mdp-code.png | C | `analyser(mdp)` vérifie cinq critères par expressions régulières — au moins 12 caractères, une majuscule, une minuscule, un chiffre, un caractère spécial —, compte ceux qui sont remplis, puis appelle `afficher()`. | Code JavaScript de la fonction analyser et de ses cinq critères. |
| 3 | `mdp-afficher-code` | projet-mdp-code1.png | C | `afficher()` associe le score à l'un des cinq niveaux, de « Très faible » à « Très fort », et à une couleur. | Code JavaScript de la fonction afficher avec les niveaux et les couleurs. |
| 4 | `mdp-critere-code` | projet-mdp-code2.png | C | `critere()` produit la ligne de chaque critère : ✓ en vert s'il est rempli, ✗ en rouge sinon. | Code JavaScript de la fonction critere. |
| 5 | `mdp-resultat-tres-faible` | projet-mdp-tresfaible.png | E | Résultat « Très faible (1/5) » : seul le critère de la minuscule est rempli. | Résultat très faible, un critère rempli sur cinq. |
| 6 | `mdp-resultat-faible` | projet-mdp-faible.png | E | Résultat « Faible (2/5) » : majuscule et minuscule présentes, les trois autres critères manquent. | Résultat faible, deux critères remplis sur cinq. |
| 7 | `mdp-resultat-fort` | projet-mdp-fort.png | E | Résultat « Fort (4/5) » : tous les critères sont remplis sauf la longueur de 12 caractères. | Résultat fort, quatre critères remplis sur cinq. |
| 8 | `mdp-resultat-tres-fort` | projet-mdp-tresfort.png | E | Résultat « Très fort (5/5) » : les cinq critères sont remplis. | Résultat très fort, cinq critères remplis sur cinq. |

### cisco-rip — Infrastructure Cisco — RIP (4) — preview: `cisco-topologie`

| # | id | Source | Stage | Caption | Alt |
|---|---|---|---|---|---|
| 1 | `cisco-topologie` | topologie-cisco.png | P | Topologie Packet Tracer : trois routeurs Cisco 2911 (Router0, Router3, Router2) reliés par des liaisons série, et un PC sur le réseau local de chaque routeur. | Topologie Packet Tracer à trois routeurs Cisco 2911 et trois PC. |
| 2 | `cisco-router0-config` | config-rip.png | C | Router0 : G0/0 en 192.168.1.1/24, S0/3/0 en 10.0.0.1/24 avec clock rate 64000, puis RIP version 2 sur 192.168.1.0 et 10.0.0.0 avec `no auto-summary`. La commande mal saisie « no shurdown » est refusée par IOS, puis corrigée. | Configuration de Router0 dans la CLI IOS de Packet Tracer. |
| 3 | `cisco-router3-config` | config-rip3.png | C | Router3 : S0/3/0 en 10.0.0.2/24, S0/3/1 en 10.0.1.1/24 avec clock rate 64000, G0/0 en 192.168.3.1/24, puis RIP version 2 sur les trois réseaux avec `no auto-summary`. | Configuration de Router3 dans la CLI IOS de Packet Tracer. |
| 4 | `cisco-ping-pc1` | ping-cisco.png | E | Depuis PC1, ping vers 192.168.2.10 (TTL 125) puis 192.168.3.10 (TTL 126) : pour chaque test, la première requête expire et les trois suivantes reçoivent une réponse. | Invite de commande de PC1 dans Packet Tracer avec deux tests ping réussis. |

`config-rip2.png` is validated but not published: same Router3 session as `config-rip3.png`.

### system-network-diagnostic — Assistant de diagnostic système et réseau (5) — preview: `assistant-interface`

| # | id | Source | Stage | Caption | Alt |
|---|---|---|---|---|---|
| 1 | `assistant-interface` | assistant-accueil.png | P | Version actuelle : un champ décrit le problème, « Analyser » lance la recherche de pistes et « Effacer » réinitialise. L'invite de terminal affichée fait partie du décor. | Interface de l'assistant de diagnostic, version terminal. |
| 2 | `assistant-analyser-code` | projet-ia-function-JS.jpg | C | Premier prototype : début de `analyser()`, qui lit la question en minuscules et affiche un message si le champ est vide. | Code JavaScript du début de la fonction analyser du premier prototype. |
| 3 | `assistant-regle-ping-code` | projet-ia-ping-JS.jpg | C | Premier prototype : si la question contient « ping », l'assistant propose `ping 8.8.8.8`, `ip addr` et `ip route`, avec une piste sur l'adressage. | Code JavaScript de la règle ping du premier prototype. |
| 4 | `assistant-regle-dns-code` | projet-ia-dns-JS.jpg | C | Premier prototype : la règle DNS propose `nslookup google.com`, `ping google.com` et `ping 8.8.8.8` pour distinguer un problème de résolution de nom. | Code JavaScript de la règle DNS du premier prototype. |
| 5 | `assistant-resultat` | assistant-resultat.png | E | Version actuelle, problème de connectivité : catégorie « Réseau », cinq commandes commentées et quatre pistes de diagnostic dans l'ordre. | Résultat d'un diagnostic de connectivité réseau avec commandes et pistes. |

### network-monitor — Script de surveillance réseau (2) — preview: `surveillance-code`

| # | id | Source | Stage | Caption | Alt |
|---|---|---|---|---|---|
| 1 | `surveillance-code` | projet-surveillance-code.png | C | `surveillance.sh` parcourt quatre cibles, envoie un ping par cible (`ping -c 1`) et affiche ACTIVE en vert ou INJOIGNABLE en rouge selon le code de retour. | Script Bash surveillance.sh ouvert dans nano. |
| 2 | `surveillance-execution` | projet-surveillance-resultat.png (masquée) | E | Exécution : 8.8.8.8, 1.1.1.1 et google.com répondent ; 192.168.1.1 est injoignable depuis cet environnement. Nom de la machine masqué. | Exécution du script de surveillance réseau dans un terminal. |

### linux-diagnostic — Script de diagnostic Linux (4) — preview: `diagnostic-code`

| # | id | Source | Stage | Caption | Alt |
|---|---|---|---|---|---|
| 1 | `diagnostic-code` | projet-linux-Diag-code.png | C | `diagnostic.sh` enchaîne `hostname`, `ip a \| grep inet`, `ping -c 2 8.8.8.8`, `df -h`, `free -h` et `ps aux \| head -n 5`, chaque bloc précédé d'un titre. | Script Bash de diagnostic système ouvert dans nano. |
| 2 | `diagnostic-execution-reseau` | projet-linux-test.png (masquée) | E | Début de l'exécution : nom de la machine et adresses des interfaces, puis deux réponses sur deux au ping de 8.8.8.8. Nom de la machine et adresses propres à la machine masqués. | Exécution du diagnostic : interfaces réseau et test ping. |
| 3 | `diagnostic-execution-disque-ram` | projet-linux-test1.png | E | Utilisation du disque et de la mémoire ; les points de montage montrent une exécution sous WSL2. | Résultats de df -h et free -h sous WSL2. |
| 4 | `diagnostic-execution-processus` | projet-linux-test2.png (masquée) | E | En-tête et premiers processus de `ps aux`, puis fin du diagnostic. Nom de la machine masqué. | Liste des premiers processus et fin du diagnostic. |

### vigilflow — VigilFlow — tableau de bord IT (5) — preview: `vigilflow-graphique`

| # | id | Source | Stage | Caption | Alt |
|---|---|---|---|---|---|
| 1 | `vigilflow-connexion` | vigilflow-login.png | P | Écran de connexion du prototype, vide ; la connexion est locale et sans authentification serveur. | Écran de connexion de VigilFlow. |
| 2 | `vigilflow-tableau-de-bord` | vigilflow-dashboard.png (masquée) | P | Tableau de bord : 5 machines surveillées, 4 en ligne, 1 hors ligne, 0 alerte critique, et formulaire d'ajout. Adresse e-mail masquée. | Tableau de bord VigilFlow avec ses quatre compteurs. |
| 3 | `vigilflow-ajout-machine` | vigilflow-ajout-machine.png (masquée) | E | Ajout d'une machine : saisie d'un switch « Switch-1 » avec une adresse IP simulée. Adresse e-mail masquée. | Formulaire d'ajout d'une machine rempli dans VigilFlow. |
| 4 | `vigilflow-graphique` | vigilflow-graphique.png | E | Graphique « État de l'infrastructure » (en ligne, hors ligne, avertissement) et notification « switch 1 présente une anomalie ». | Graphique circulaire de l'état de l'infrastructure dans VigilFlow. |
| 5 | `vigilflow-equipements` | vigilflow-tableau.png | E | Équipements simulés avec adresse IP, type, date du dernier test et statut, et incidents récents. Dans ces données de démonstration, l'équipement « PC1 » est typé « Imprimante ». | Liste des équipements simulés et incidents récents dans VigilFlow. |

### bash-user-manager — Automatisation Bash et gestionnaire d'utilisateurs (7) — preview: `bash-creation-code`

| # | id | Source | Stage | Caption | Alt |
|---|---|---|---|---|---|
| 1 | `bash-creation-code` | bash-script.png | C | Début de `gestion-users.sh` : couleurs ANSI, fonction `pause()` et `creer_utilisateur()`, qui vérifie l'existence du compte avec `id` avant `sudo useradd -m`. | Script Bash : variables de couleur et fonction de création. |
| 2 | `bash-suppression-liste-code` | bash-script2.png | C | `supprimer_utilisateur()` vérifie l'existence du compte puis exécute `sudo userdel -r` ; `lister_utilisateurs()` affiche les comptes d'UID ≥ 1000 lus dans `/etc/passwd`. | Script Bash : fonctions de suppression et de liste. |
| 3 | `bash-menu-code` | bash-script3.png | C | Boucle principale : menu à quatre choix lu avec `read` et traité par `case`, avec un message pour un choix invalide. | Script Bash : boucle while et menu case. |
| 4 | `bash-creation-execution` | linux-crea.png (masquée) | E | Création d'un compte de test réussie, puis refus d'un compte déjà existant. Nom du compte de test et nom de la machine masqués. | Exécution du menu : création d'un compte puis refus d'un doublon. |
| 5 | `bash-suppression-execution` | linux-sup.png (masquée) | E | Suppression réussie, puis erreur pour le même compte qui n'existe plus. Nom du compte de test masqué. | Exécution du menu : suppression d'un compte puis erreur. |
| 6 | `bash-liste-execution` | linux-liste.png (masquée) | E | Liste des comptes d'UID ≥ 1000 : le compte système `nobody` apparaît aussi. Noms des comptes de test masqués. | Exécution du menu : liste des comptes. |
| 7 | `bash-sortie-execution` | linux-quit.png (masquée) | E | Sortie du menu : message « Au revoir ! » et retour au terminal. Nom de la machine masqué. | Sortie du menu du gestionnaire d'utilisateurs. |

## 2. Never published

| Name | Reason |
|---|---|
| projet-ia-interface.jpg, projet-ia-dns.jpg, projet-ia-ping.jpg, projet-ia-permission.jpg | Undecided by the owner |
| vigilflow-login2.png | Refused |
| reseau-1.png, reseau-2.png | Refused (second laboratory, not attached) |
| config-rip2.png | Validated, duplicate of config-rip3.png |
| pp.jpeg, photo-profil.jpeg, bash-1.jpeg | Excluded by owner decision |

## 3. Project text changes (`app/data/projects.ts`)

Statements not listed here stay unchanged. « Source » names the capture that proves the
statement.

### network-monitor

| Field | New value | Source |
|---|---|---|
| status / statusLabel | `working-demo` / « Démonstration réalisée » | code + execution |
| summary | Script Bash qui teste par ping une liste d'hôtes et affiche un état coloré pour chacun. | surveillance-code |
| caseStudy.context | Script écrit dans nano et exécuté dans un terminal Linux, dans le cadre de la formation. | both |
| caseStudy.objectives | Vérifier rapidement si plusieurs hôtes répondent au ping. | surveillance-code |
| caseStudy.workPerformed | Liste de quatre cibles dans un tableau Bash : deux résolveurs DNS publics, l'adresse privée 192.168.1.1 et un nom de domaine. · Une requête ping par cible, sortie masquée, puis lecture du code de retour. · Affichage ACTIVE en vert ou INJOIGNABLE en rouge avec des séquences de couleur ANSI. | surveillance-code |
| caseStudy.outcome / results | Lors de l'exécution capturée, trois cibles répondent et 192.168.1.1 est injoignable depuis cet environnement. | surveillance-execution |
| limitations | Une seule requête par cible : une réponse perdue suffit à afficher INJOIGNABLE. · Cibles écrites dans le script ; ni planification, ni historique, ni alerte. · Une exécution capturée ; le fichier source n'a pas été retrouvé en dehors des captures. | surveillance-code, surveillance-execution |

### linux-diagnostic

| Field | New value | Source |
|---|---|---|
| status / statusLabel | `working-demo` / « Démonstration réalisée » | code + execution |
| summary | Script Bash qui rassemble le nom de la machine, les adresses IP, un test de connectivité, le disque, la mémoire et les premiers processus. | diagnostic-code |
| caseStudy.context | Script écrit dans nano et exécuté sous WSL2. | diagnostic-code, diagnostic-execution-disque-ram |
| caseStudy.workPerformed | Six blocs successifs, chacun précédé d'un titre : `hostname`, `ip a` filtré sur `inet`, `ping -c 2 8.8.8.8`, `df -h`, `free -h` et `ps aux` limité à cinq lignes. · Exécution complète, de l'en-tête jusqu'au message de fin. | diagnostic-code, three executions |
| caseStudy.outcome / results | L'exécution capturée affiche les six blocs ; le ping vers 8.8.8.8 reçoit deux réponses sur deux. | diagnostic-execution-reseau |
| limitations | Le script affiche les sorties brutes des commandes, sans seuil ni interprétation. · Les volumes et interfaces affichés sont ceux de l'environnement WSL2. · Nom de la machine et adresses propres à la machine masqués dans les captures. · Le fichier source n'a pas été retrouvé en dehors des captures. | all four |

### bash-user-manager

| Field | New value | Source |
|---|---|---|
| status / statusLabel | `working-demo` / « Démonstration réalisée » | code + execution |
| summary | Menu Bash qui crée, supprime et liste des comptes utilisateurs Linux, avec un contrôle d'existence avant chaque action. | bash-*-code |
| caseStudy.workPerformed | Fonctions `creer_utilisateur`, `supprimer_utilisateur` et `lister_utilisateurs` appelées depuis un menu `while`/`case` à quatre choix. · Vérification de l'existence du compte avec `id` avant `sudo useradd -m` ou `sudo userdel -r`. · Liste des comptes d'UID supérieur ou égal à 1000, lus dans `/etc/passwd` avec `awk`. · Messages de succès et d'erreur colorés, pause entre deux actions. | three code captures |
| caseStudy.outcome / results | Les captures montrent une création réussie, le refus d'un compte existant, une suppression réussie, l'erreur sur un compte absent, la liste des comptes et la sortie du menu. | four executions |
| limitations | Les actions demandent les droits `sudo`. · Aucune validation du format du nom saisi n'apparaît dans le code capturé. · Le filtre UID ≥ 1000 affiche aussi le compte système `nobody`. · Noms des comptes de test et nom de la machine masqués dans les captures. · Le fichier source n'a pas été retrouvé en dehors des captures. · Une seule entrée est présentée ; aucun travail distinct n'est affirmé. | captures |

### cisco-rip

| Field | New value | Source |
|---|---|---|
| caseStudy.workPerformed | Topologie de trois routeurs Cisco 2911 reliés par des liaisons série, avec un PC sur le réseau local de chaque routeur. · Configuration en CLI IOS de Router0 et de Router3 : adresses des interfaces, clock rate 64000 sur une interface série de chaque routeur, RIP version 2 et `no auto-summary`. · Correction d'une commande mal saisie refusée par IOS. · Tests ping depuis PC1 vers deux réseaux distants. | cisco-* |
| caseStudy.outcome / results | PC1 joint 192.168.2.10 (TTL 125) et 192.168.3.10 (TTL 126) ; pour chaque test, la première requête expire et les trois suivantes reçoivent une réponse. | cisco-ping-pc1 |
| limitations (replace « Aucun fichier… » and « Les résultats complets… ») | La configuration de Router2 n'a pas été capturée. · Le fichier de simulation Packet Tracer d'origine n'a pas été retrouvé. | — |
| limitations kept | Simulation pédagogique ; aucun déploiement réel n'est établi. | — |

### vigilflow

| Field | New value | Source |
|---|---|---|
| limitations (add) | Dans les données de démonstration, l'équipement « PC1 » est typé « Imprimante » ; la capture d'origine est conservée telle quelle. | vigilflow-equipements |

### system-network-diagnostic

| Field | New value | Source |
|---|---|---|
| caseStudy.workPerformed (add) | Deux versions de l'interface : un premier prototype, dont proviennent les captures de code, puis la version actuelle au style terminal. | assistant-* |
| limitations (add) | Le code présenté provient du premier prototype ; la version actuelle utilise d'autres mots-clés et un autre format de réponse. | assistant-*-code, assistant-resultat |

### password-checker

No text change beyond the gallery.
