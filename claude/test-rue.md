# Test de rue — V569

## Contrôles sur téléphone Android

1. Ouvre Réglages → Gestionnaire de photos. Vérifie les compteurs et touche « lieux sans photo ». En Très grand, contrôle les commandes et la galerie dans Papier, Verre, Signalétique et Pop.
2. Ajoute plusieurs photos depuis la galerie puis depuis l’appareil photo. Sur un lieu avec huit photos, choisis une photo principale, recadre une photo, tourne-la et remplace-la. Ferme et rouvre l’appli. Vérifie l’ordre.
3. Copie et déplace une photo. Efface deux photos, restaure-les dans l’ordre inverse, puis vérifie que leurs associations et leur ordre sont revenus. Exporte le ZIP dans Téléchargements et ouvre-le.
4. Ouvre Sorties → Distances depuis… → Tout Paris. Vérifie les filtres et leur compteur, le classement par arrondissement, le dézoom et les groupes de marqueurs. Ferme et rouvre Sorties. Change de départ, vérifie que les distances reviennent et essaie Ma position.
5. Installe ou mets à jour la PWA en HTTPS. Vérifie l’accès au GPS, le retour Android, l’appareil photo et l’usage hors ligne sur le téléphone.

Les contrôles en navigateur automatisé utilisent un agenda de test. L’appareil photo Android, le GPS et la lisibilité en plein soleil demandent un essai physique.

## Coffee shops — V571

Dans Réglages → Coffee shops, importe le fichier `coffee-shops.json` extrait de l’archive V26. Active la couche dans Filtres, choisis un quartier et ouvre une adresse. Dans sa fiche, essaie « Vérifié ouvert », « Fermé définitivement » et « Effacer ma vérification ». Après un rechargement hors connexion, vérifie que la liste et ton choix sont encore disponibles.

## Sauvegarde Coffee shops — V572

Avec un référentiel importé, choisis un quartier, note un café fermé, puis sauvegarde avec la case « Avec les coffee shops ». Sur un autre navigateur, restaure le fichier. Vérifie que le quartier et la fermeture sont revenus. Efface la vérification, puis restaure de nouveau le fichier ancien. Le café doit rester visible.

## Gestionnaire de photos — V573 locale

Ouvre une photo d’un lieu qui en a plusieurs. Glisse à gauche puis à droite sur l’image et vérifie le compteur. En bout de série, le même geste reste sur la dernière photo. Un appui ouvre l’image en grand. Vérifie que « Recadrer ou tourner » agit sur la photo affichée.

## Vols enregistrés — V574 locale

Dans Paris, ouvre « Où suis-je ? ». Sous la comparaison annuelle de ton arrondissement, vérifie le bloc « Paris entier » pour juillet 2025 – juin 2026 et ses deux valeurs, 7 077 et 92 983. Ouvre le lien SSMSI. Retrouve le même bilan dans les réglages des données, à « Vols enregistrés (Où suis-je ?) ».

Dans Filtres → Arrondissement, choisis le 9e. Tout en bas de « Mes lieux du 9e », ouvre « Vols enregistrés ». Vérifie l’année 2025 et les deux comparaisons à Paris. Replie le bloc, puis vérifie que le 10e affiche ses propres chiffres. Essaie aussi le chemin Mon Paris → Mes arrondissements.

Sur la carte, à un zoom où les numéros sont visibles, touche directement un numéro. La fiche « Mes lieux » du bon arrondissement s’ouvre. Vérifie aussi que les épingles restent utilisables et que le réglage « Numéros des arrondissements » masque toujours les numéros.

## Filtres et raccourcis — V575

Dans les raccourcis du haut, active Coffee shops ou Signalements Dans ma rue. Ouvre « Tous les filtres et calques » et contrôle le même état. Désactive depuis Filtres, puis contrôle dans les raccourcis. Vérifie « Zones inondables » dans Filtres et dans les autres outils de la carte. Dans « Choisir les filtres affichés », « Tout réafficher » doit ramener Mes lignes de bus et Pistes à vélo. Zoome dans Paris après avoir activé les signalements et ouvre la légende pour lire la période.

## Catégories, filtres et outils — V576

Sur la carte, sélectionne plusieurs catégories depuis leurs boutons et le menu Catégories. Touche Tout deux fois, puis masque et réaffiche séparément les épingles dans Filtres. Vérifie que la recherche garde tes lieux. Dans Filtres, ouvre la liste TTB, les réglages Coffee shops, la légende Dans ma rue et la fiche d’un arrondissement. Dans Autres outils, ouvre Mode crise. À 360 px et en Très grand, vérifie les libellés dans Papier, Verre, Signalétique et Pop.

## Infobulles — V577

À 360 px et en Très grand, compare Catégories et la loupe dans les quatre styles. Maintiens Catégories pour lire l’infobulle et relâche. Le menu doit s’ouvrir au prochain appui bref. Fais glisser le doigt sur la barre pour vérifier que le défilement ne déclenche pas d’infobulle. Maintiens une catégorie pour retrouver son éditeur. À la souris et au clavier, vérifie le survol, le focus et la fermeture avec Échap.

## Organisation de Filtres — V578

Monte Miam miam, déplace TTB dans Services et vérifie la liste TTB et l’interrupteur. Active un filtre, masque sa ligne, puis désactive-le dans Réglages sans la réafficher. Masque une rubrique, rouvre l’appli, puis réaffiche-la. Contrôle les flèches et le tri A–Z des catégories dans Barre du haut avec un ancien réglage qui incluait des calques. À 360 px, vérifie les zones d’appui et l’absence de débordement dans les quatre styles et avec le texte Très grand.

## Santé dans les fiches — V579

- Toucher le numéro d’un arrondissement puis ouvrir Santé sous Vols enregistrés. Vérifier les catégories et déplier Médecins et soins en cabinet puis Laboratoires, pharmacies et autres services.
- Choisir chacun des quatre quartiers. Vérifier que les chiffres et le libellé de la moyenne changent et que le repère pour les 80 quartiers reste visible. Revenir à Tout l’arrondissement pour comparer aux 20 arrondissements.
- Refaire avec le texte Très grand à 360 px et dans les quatre styles. Une fois la PWA chargée, couper le réseau et rouvrir les chiffres. Vérifier que cette rubrique apparaît uniquement dans les fiches d’arrondissement.

## SOS et apparence — V580

- Ouvrir SOS avec zéro, un puis deux contacts dans Réglages → Proches à prévenir. Vérifier la présence d’une ligne Appeler / SMS par contact sous les secours publics. Ouvrir les brouillons sans lancer d’appel ni envoyer de SMS. Vérifier le lien avec une position récente et le brouillon sans lien si la position manque.
- Dans Apparence, choisir Verre le jour et Pop la nuit. Passer de Clair à Sombre, puis tester Comme le téléphone avec les deux réglages du téléphone. Vérifier la carte sombre et les choix après rechargement.
- Dans la barre du haut, vérifier le cœur en contour au repos, puis rempli quand le filtre est actif. Filtrer une catégorie et vérifier que les catégories écartées sont grisées. Toucher Tout pour retrouver les couleurs.

## Santé par habitant — V581

- Dans une fiche d’arrondissement, ouvrir Santé et vérifier le nombre d’habitants, le millésime de la population et les taux par groupe et par type.
- Choisir un quartier. Vérifier le nombre brut, le libellé qui précise le dénominateur de l’arrondissement, puis les repères Arrondissement et Paris. Refaire en Très grand et hors ligne.

## Position seule dans SOS — V582

- Avec deux proches, vérifier que le grand bouton vise le premier et reste distinct des boutons Appeler / SMS. Vérifier que le brouillon ne contient que le lien. Refaire avec la localisation refusée ou périmée et vérifier que le bouton attend une position exploitable.

## Sauvegarde Coffee shops — V584

- Ouvrir Sauvegarde sur un profil vide puis après import du JSON V26. Vérifier l’état de la case et les 671 adresses.
- Exporter avec et sans la case. Vérifier que le JSON contient le référentiel, les marques et les filtres seulement quand la case est cochée.
- Dans un autre profil, importer le bloc Coffee shops depuis ce fichier. Vérifier l’affichage des adresses et des vérifications. Refaire avec un référentiel local absent ou partiellement illisible.

## Recherche par image — V585

- Ouvrir une photo en grand depuis une fiche puis le gestionnaire. Vérifier le bouton Rechercher cette image et le contenu proposé après avoir changé de photo.
- Sur Android, vérifier si Lens est proposé dans le menu de partage. Annuler puis enregistrer la photo et la sélectionner dans Lens. Vérifier la lisibilité du bouton en Très grand.

## V586 — Distances, Préparer, tri

- Dans Autour de moi et Sorties, ouvrir Distances depuis… et vérifier le centre, le quartier choisi à la croix et le retour à Ma position. Tout Paris est proposé dans Sorties. Vérifier le libellé de localisation dans la météo.
- Depuis Plus → Mode crise, ouvrir Préparer sans activer de mode. Ouvrir une rubrique et revenir par Préparer, puis par Mode crise.
- Dans Sorties → Tout Paris, choisir Heure de début. Contrôler l’ordre et les heures affichées, puis passer à Navigo pour vérifier le tri par arrondissement et les deux choix disponibles.

## V587 — Affichage des photos

- Ouvrir une fiche avec deux photos, puis un album dont la première image manque ou est illisible. Vérifier l’aperçu, sa position et le plein écran.
- Vérifier le message et le réessai sur une fiche dont aucune photo ne peut être lue. Restaurer une sauvegarde avec photos, puis rouvrir la fiche.


## V588 — Retour à la V564 et contrôle des données

1. Sur un profil de test V587, créer un lieu avec huit photos, associer deux photos à une salle et placer une photo à la corbeille. Enregistrer un style de nuit et une organisation de filtres.
2. Mettre à jour depuis Réglages sans effacer les données du site. Vérifier V588 et l’interface V564.
3. Sauvegarder avec les photos. Vérifier dans le JSON l’ordre des huit références, les deux photos de la salle et la photo à la corbeille. Après l’écriture, les réglages récents et les données Coffee shops doivent toujours se trouver dans le stockage local.
4. Vérifier que la sauvegarde fonctionne aussi pour un téléphone qui possède des photos de salles ou de corbeille sans lieu personnel.
