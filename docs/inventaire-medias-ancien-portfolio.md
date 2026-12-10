# Inventaire des médias de l'ancien portfolio

**Date** : 2026-12-10 · **Source** : `ancien-portfolio/` (lecture seule, y compris son historique Git)
**Méthode** : extraction des références `src` dans les pages actuelles, recherche des références
passées dans l'historique (`git log -S`), empreintes MD5, dimensions, métadonnées, puis examen
visuel de chacune des 47 images. Aucune image n'a été copiée, modifiée ou publiée.

Les valeurs sensibles repérées (noms d'hôte réels, adresses, e-mail, prénoms de tiers) sont
décrites ici sans être recopiées.

## Synthèse

| | Nombre |
|---|---|
| Images dans `ancien-portfolio/images/` | 47 (46 uniques : `pp.jpeg` = `photo-profil.jpeg`) |
| Images liées à un projet | 41, plus 2 captures réseau non rattachées |
| Référencées par une page actuelle | 35 |
| Présentes mais plus référencées | 12 (retrouvées dans l'historique : page supprimée, ancien carrousel, image retirée) |
| Référencées mais absentes | 0 |
| Supprimées de l'historique | 0 |
| Déjà reprises dans le nouveau portfolio | 5 (4 captures de projet + logo CFA INSTA), copies identiques à l'octet |

| Projet | Ancien portfolio | Nouveau portfolio |
|---|---|---|
| Testeur de mot de passe | 8 | 1 |
| Infrastructure Cisco — RIP | 5 | 1 |
| Assistant de diagnostic système et réseau | 9 (dont 7 d'une page supprimée) | 0 |
| Script de surveillance réseau | 2 | 0 |
| Script de diagnostic Linux | 4 | 0 |
| VigilFlow | 6 | 1 |
| Automatisation Bash et gestionnaire d'utilisateurs | 7 | 1 |

## Niveaux de vérification

- **Vert** : rien de sensible repéré ; publiable après ton accord.
- **Orange** : utile, mais un recadrage ou un masquage est nécessaire avant publication.
- **Rouge** : à ne pas publier en l'état (données personnelles, tiers, identifiants, hors sujet).

## Inventaire par projet

### Testeur de mot de passe — page `projet-testeur-mdp.html`

| Image | Contenu vérifié | Statut | Niveau |
|---|---|---|---|
| `projet-mdp-interface.png` | Interface vide, style terminal | Oubliée | Orange faible : invite décorative de l'interface avec prénom et nom d'hôte fictif |
| `projet-mdp-tresfaible.png` | Résultat « Très faible (1/5) », 5 critères | Oubliée | Orange faible : même invite |
| `projet-mdp-faible.png` | Résultat « Faible (2/5) » | Oubliée | Orange faible : même invite |
| `projet-mdp-fort.png` | Résultat « Fort (4/5) » | Oubliée | Orange faible : même invite |
| `projet-mdp-tresfort.png` | Résultat « Très fort (5/5) » | Oubliée | Orange faible : même invite |
| `projet-mdp-code.png` | Fonction `analyser()` : 5 critères | **Reprise** | Vert |
| `projet-mdp-code1.png` | Fonction `afficher()` : niveaux et couleurs | Oubliée | Vert |
| `projet-mdp-code2.png` | Fonction `critere()` | Oubliée | Vert |

Les mots de passe saisis sont masqués. Les quatre niveaux forment une vraie progression.
Le code source complet existe aussi dans `ancien-portfolio/testeur-mdp/`.

### Infrastructure Cisco — RIP — page `projet-cisco-rip.html`

| Image | Contenu vérifié | Statut | Niveau |
|---|---|---|---|
| `topologie-cisco.png` | 3 routeurs 2911 (Router0, Router3, Router2), 3 PC | **Reprise** | Vert |
| `config-rip.png` | CLI de Router0 : interfaces, `router rip`, `version 2`, `network`, `no auto-summary` | Oubliée | Vert : adressage de simulation Packet Tracer |
| `config-rip3.png` | CLI de Router3 : interfaces série, LAN, RIP v2 | Oubliée | Vert : adressage de simulation |
| `config-rip2.png` | CLI de Router3, quasi doublon de `config-rip3.png` | Retirée de la page (historique, 2026-05-20) | Vert, redondante |
| `ping-cisco.png` | Ping depuis PC1 vers deux réseaux distants, réponses reçues | Oubliée | Vert : adressage de simulation |

Points à vérifier :
- L'ancienne revue avait écarté ces captures pour leurs « adresses IP privées ». Il s'agit d'un
  adressage de laboratoire simulé dans Packet Tracer, pas d'un réseau réel : à confirmer, mais ces
  captures sont la meilleure preuve du travail réalisé.
- Les anciens textes alternatifs sont faux : `config-rip.png` est annoncé « PC1 » mais montre
  Router0, `config-rip3.png` est annoncé « PC3 » mais montre Router3.
- La configuration de Router2 n'est pas capturée : l'adressage complet ne peut pas être reconstitué.

### Captures réseau non rattachées

| Image | Contenu vérifié | Statut | Niveau |
|---|---|---|---|
| `reseau-1.png` | Autre topologie : 2 routeurs 1941, 2 switchs 2960, PC-A et PC1, liaison série | Ancien carrousel de l'accueil (historique) | Vert |
| `reseau-2.png` | Ping depuis PC-A, réponses reçues | Ancien carrousel de l'accueil (historique) | Vert : adressage de simulation |

C'est un **autre laboratoire** que le projet RIP. Aucune page ne le décrit : son rattachement est à
confirmer. Il ne doit pas devenir un huitième projet sans ton accord.

### Assistant de diagnostic système et réseau — pages `assistant-diagnostic-detail.html` et `projet-ia.html` (supprimée)

| Image | Contenu vérifié | Statut | Niveau |
|---|---|---|---|
| `assistant-accueil.png` | Version « terminal » de l'interface | Oubliée | Orange faible : invite décorative avec prénom |
| `assistant-resultat.png` | Résultat « connectivité réseau », commandes et pistes | Oubliée | Vert : exemples génériques (DNS public, passerelle type) |
| `projet-ia-interface.jpg` | Première version de l'interface | Page supprimée (historique) | Orange : barre d'adresse avec chemin local et nom de session Windows |
| `projet-ia-dns.jpg` | Exemple « problème DNS » | Page supprimée | Orange : même barre d'adresse |
| `projet-ia-ping.jpg` | Exemple « ping » | Page supprimée | Orange : même barre d'adresse |
| `projet-ia-permission.jpg` | Exemple « droits Linux » | Jamais référencée | Orange : même barre d'adresse |
| `projet-ia-function-JS.jpg` | Fonction `analyser()` | Page supprimée | Vert |
| `projet-ia-dns-JS.jpg` | Règle DNS | Page supprimée | Vert |
| `projet-ia-ping-JS.jpg` | Règle ping | Page supprimée | Vert |

Deux versions de l'interface existent (premier prototype, puis version « terminal »). Le fichier
`ancien-portfolio/assistant-ia.html` contient l'application elle-même.

### Script de surveillance réseau — page `projet-surveillance.html`

| Image | Contenu vérifié | Statut | Niveau |
|---|---|---|---|
| `projet-surveillance-code.png` | Script `surveillance.sh` complet : liste d'hôtes, boucle, `ping`, codes de retour, couleurs | Oubliée | Vert : cibles génériques |
| `projet-surveillance-resultat.png` | Exécution : trois cibles actives, une injoignable | Oubliée | Orange : invite avec le vrai nom d'hôte de la machine |

Ces deux captures montrent le script complet **et** son exécution. Elles pourraient faire passer
le projet du statut « Détails à confirmer » à « Démonstration », après ta confirmation.

### Script de diagnostic Linux — page `projet-linux.html`

| Image | Contenu vérifié | Statut | Niveau |
|---|---|---|---|
| `projet-linux-Diag-code.png` | Script complet : `hostname`, `ip a`, `ping`, `df -h`, `free -h`, `ps aux` | Oubliée | Vert |
| `projet-linux-test.png` | Exécution : nom de machine, adresses des interfaces, ping | Oubliée | **Rouge** : vrai nom d'hôte et adresses réelles de la machine (dont une IPv6 dérivée de l'adresse MAC) |
| `projet-linux-test1.png` | Disque et RAM sous WSL | Oubliée | Orange faible : empreinte de la machine (noyau, volumes), pas d'identité |
| `projet-linux-test2.png` | Processus actifs, fin du diagnostic | Oubliée | Orange : vrai nom d'hôte dans l'invite ; capture très large et peu lisible |

### VigilFlow — page `Saas-VigilFLOW/projet-vigilflow.html`

| Image | Contenu vérifié | Statut | Niveau |
|---|---|---|---|
| `vigilflow-dashboard.png` | Tableau de bord, indicateurs | Oubliée | Orange : adresse e-mail personnelle dans l'en-tête |
| `vigilflow-tableau.png` | Liste d'équipements simulés, incidents | Oubliée | Vert : données simulées |
| `vigilflow-ajout-machine.png` | Formulaire d'ajout rempli | Oubliée | Orange : même adresse e-mail |
| `vigilflow-graphique.png` | Graphique d'état | **Reprise** | Vert |
| `vigilflow-login.png` | Écran de connexion vide | Oubliée | Vert |
| `vigilflow-login2.png` | Connexion avec e-mail saisi et mot de passe masqué | Oubliée | **Rouge** : ressemble à une saisie d'identifiants ; `vigilflow-login.png` suffit |

Le code source complet existe dans `ancien-portfolio/Saas-VigilFLOW/`. Dans `vigilflow-tableau.png`,
un équipement « PC1 » est typé « Imprimante » : incohérence des données de démonstration.

### Automatisation Bash et gestionnaire d'utilisateurs — page `gestion-users.html`

| Image | Contenu vérifié | Statut | Niveau |
|---|---|---|---|
| `bash-script.png` | Couleurs, `pause()`, `creer_utilisateur()` | **Reprise** | Vert |
| `bash-script2.png` | `supprimer_utilisateur()`, `lister_utilisateurs()` | Oubliée | Vert |
| `bash-script3.png` | Menu principal (`while`, `case`) | Oubliée | Vert |
| `linux-crea.png` | Création réussie, puis erreur « existe déjà » | Oubliée | **Rouge** : prénom d'une tierce personne utilisé comme compte de test, vrai nom d'hôte |
| `linux-sup.png` | Suppression réussie, puis erreur « n'existe pas » | Oubliée | **Rouge** : même prénom de tiers |
| `linux-liste.png` | Liste des comptes | Oubliée | **Rouge** : même prénom de tiers |
| `linux-quit.png` | Sortie du menu | Oubliée | Orange : vrai nom d'hôte dans l'invite |

### Hors projets

| Image | Contenu vérifié | Statut | Niveau |
|---|---|---|---|
| `ecole.jpg` | Logo CFA INSTA (PNG malgré l'extension) | **Reprise** | Vert |
| `pp.jpeg` = `photo-profil.jpeg` | Portrait | Ancien accueil | À décider : photo personnelle ; un symbole en bas à droite ressemble au filigrane visible ajouté aux images générées ou retouchées avec Gemini. À vérifier avant tout usage comme photo réelle |
| `bash-1.jpeg` | Photo d'écran prise au téléphone : TP de navigation dans les dossiers et `apt` | Ancien carrousel (historique) | **Rouge** : autre nom d'hôte, chemins personnels, invite `sudo`, métadonnées EXIF de l'appareil ; sans rapport avec les sept projets |

## Lacunes

- Aucune image référencée n'est manquante. Les liens externes de démonstration (GitHub Pages) de
  l'ancien portfolio n'ont pas été consultés.
- Projets sans capture d'interface : les scripts Bash (normal, ce sont des outils en terminal).
- Cisco : configuration de Router2 absente.
