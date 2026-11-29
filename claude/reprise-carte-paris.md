# Reprise de Ma carte de Paris

## V588 — Retour à la V564

Le propriétaire a choisi de remettre en ligne la base V564, au tag `Sauvegarde-avant-tout-paris-2026-11-28`, avec la protection des données enregistrées depuis. La V587 est conservée dans l’historique et sous le tag `Sauvegarde-avant-retour-v564-2026-11-29`. Les notes de V569 à V587 ci-dessous décrivent l’historique.

La V588 reprend l’interface et les fonctionnalités de la V564. Son numéro et son cache plus récents permettent à une installation V587 de proposer la mise à jour. Les albums existants de plus de six photos, les albums de salles, la corbeille et les réglages de nuit et d’organisation des filtres restent lisibles par les versions qui savent les utiliser. Les données Coffee shops restent dans leurs clés locales. L’option photos de la sauvegarde générale inclut les albums et la corbeille récente.

La V569 repart de la V564 confirmée sur `main`, au commit `ddf043f65916a215fff9598290b256e4a35a2671` et au tag `Sauvegarde-avant-tout-paris-2026-11-28`. La V568 et son archive n’étaient pas accessibles. Les 1 416 tests annoncés pour cette archive n’ont donc pas pu être vérifiés. Les 1 412 tests de la V564 ont été exécutés avec succès avant les changements.

- Réglages → Gestionnaire de photos ouvre le tableau de bord, le tri, les filtres, la liste et la galerie. Les photos de salles, des passages et du carnet de sorties sont incluses.
- Le gestionnaire permet d’ajouter, de retoucher, de définir une photo principale, de déplacer, de copier et de mettre une ou plusieurs photos à la corbeille. L’export ZIP reste local.
- Sorties → Distances depuis… → Tout Paris affiche les sorties de Paris intra-muros, sans distance. Les autres départs restent accessibles. Ce week-end garde son propre choix.
- Le tag `Sauvegarde-avant-v569-2026-11-28` marque le point de restauration créé avant la mise en ligne.

L’application reste une PWA HTTPS sur GitHub Pages. Le protocole de terrain figure dans [test-rue.md](test-rue.md) et le stockage dans [reprise-technique.md](reprise-technique.md).

## V571 et Coffee shops

La V571 ajoute le filtre Coffee shops et les vérifications personnelles dans Réglages. Le référentiel V26 est importé par fichier JSON et conservé sur l’appareil. Le dépôt public contient le code et les scripts. L’archive de travail et les données héritées sont conservées sur la branche locale `coffee-shops-v26`, soumises aux droits de republication de leurs sources.

## V572 et sauvegarde Coffee shops

La sauvegarde personnelle propose « Avec les coffee shops », cochée par défaut si des données Coffee shops sont présentes. Elle contient le référentiel importé, les filtres et les vérifications. À la restauration, une vérification plus récente ou son effacement l’emporte. Le référentiel local est conservé si sa version est au moins aussi récente.

## V574 locale — Vols enregistrés

Un appui sur un numéro d’arrondissement de la carte ouvre sa fiche « Mes lieux ». Chaque fiche affiche en bas une rubrique repliable qui reprend les deux indicateurs annuels et leur comparaison à Paris. Où suis-je ? et les réglages des données présentent aussi le bilan de Paris entier de juillet 2025 à juin 2026. La mise à jour annuelle de `data/delinquance.json` conserve ce bilan glissant.

## V575 — Organisation des commandes et signalements

- « Filtres » règle les critères des lieux et les calques. L’arrondissement ouvre aussi sa fiche. « Raccourcis de la carte » est la liste personnalisable des boutons rangés sous les points de suspension du haut. La colonne latérale ouvre « Autres outils de la carte ».
- Le recouvrement de certains calques raccourcit le chemin. La bonne mesure est la cohérence du libellé, du geste et de l’état. Une copie exhaustive dans les raccourcis rallongerait la liste sur téléphone et réduirait la valeur du rangement personnalisé. Le lien « Tous les filtres et calques » permet de retrouver les commandes hors raccourcis.
- Coffee shops et Rues d’intérêt rejoignent les raccourcis. L’arrondissement et le quartier des cafés se choisissent dans Filtres. Zones inondables figure aussi dans Filtres. Les choix précédents de rangement et de masquage restent respectés. Les lignes de bus et les pistes à vélo gardent leur masquage initial. « Tout réafficher » les remet dans Filtres.
- Le fichier « Dans ma rue » publié jusque-là était vide. Le workflow dédié le renouvelle le premier du mois ou sur demande, indépendamment des autres sources du robot général. Les carrés apparaissent à partir du zoom 15. La légende donne les dates des signalements.

## V576 locale — Catégories, filtres et outils

- Le haut contient Tout, Filtres, Favoris et les catégories personnelles. « Catégories » ouvre celles rangées dans ce menu. Les choix de placement des catégories sont relus depuis les anciens réglages.
- « Filtres » regroupe Mes lieux et les treize calques, avec quatre rubriques sur la même page. La liste et le tri TTB, les réglages Coffee shops et la légende Dans ma rue s’ouvrent depuis leurs rubriques. Les anciens calques allumés sont conservés.
- Tout réaffiche les catégories. « Masquer mes lieux » agit temporairement sur les épingles, depuis Filtres. La colonne conserve les actions, dont Mode crise. Le calque Zones inondables se règle dans Filtres. Mes artistes reste dans Sorties et dans la loupe.

## V577 locale — Catégories et infobulles

Le bouton Catégories montre l’icône de formes et mesure 48 × 48 px, comme la loupe. Les infobulles des boutons se déclenchent au survol, au clavier ou par appui prolongé sur écran tactile. Les catégories qui utilisent déjà l’appui long pour ouvrir leur modification conservent ce geste.

## V578 locale — Organisation de Filtres

Dans Réglages → Organiser les filtres, chaque rubrique, y compris Miam miam, peut être déplacée ou masquée. Chaque ligne peut changer de rubrique, être réordonnée ou être masquée. « Masquer » conserve l’état du filtre. Le bouton d’alimentation d’une ligne permet d’agir sur son état depuis Réglages. TTB garde son accès à la liste sur la même ligne, à côté de l’interrupteur de carte. La disposition est conservée sur l’appareil et dans la sauvegarde. La barre du haut conserve ses choix de placement par catégorie, les flèches, le tri A–Z et l’affichage avec ou sans noms.

## V579 — Santé dans les fiches d’arrondissement

Le bloc Santé se déplie en bas de la fiche accessible par le numéro de l’arrondissement sur la carte. Il propose un total par catégorie et le détail par type pour l’arrondissement ou l’un de ses quatre quartiers. La comparaison porte sur la moyenne de Paris à la même échelle (20 arrondissements ou 80 quartiers).

La BPE géolocalisée 2025 de l’Insee et les limites des quartiers de Paris Data donnent 28 228 entrées dans 66 types de santé et de services médico-sociaux. 27 965 entrées sont rattachées à un quartier. Les 263 autres restent dans leur arrondissement. Le JSON livré contient uniquement les agrégats.

## V580 — SOS, apparence et santé

Dans SOS, les contacts de Réglages → Proches à prévenir ont chacun une ligne Appeler / SMS après les numéros publics. Le brouillon d’aide ajoute les coordonnées si la position date de moins de deux minutes au moment de l’appui. L’envoi reste dans Messages.

Apparence conserve deux styles indépendants pour le jour et la nuit. Le fond de carte suit le mode sombre. Dans la barre du haut, le cœur en contour annonce que le filtre Favoris est éteint, et le remplissage du bouton sélectionné suit la même règle pour Favoris et les catégories. Les pictogrammes des catégories exclues sont grisés.

Le robot Santé cherche les nouvelles données le 1er de chaque mois. Il vérifie les chiffres de Paris avec Melodi et ne publie que les changements validés.

## V581 — Équipements de santé par habitant

Les fiches montrent le nombre recensé et le taux pour 10 000 habitants du territoire concerné. Pour une ligne de quartier, le dénominateur reste la population de l’arrondissement. Deux taux servent de repères pour cette ligne, celui de l’arrondissement et celui de Paris. L’arrondissement est comparé au taux global de Paris. Les chiffres affichent séparément le millésime des équipements et celui de la population municipale. En cas d’indisponibilité de la population, le détail revient aux nombres bruts.

## V582 — Position seule au premier proche

Dans SOS, un grand bouton s’affiche sous les numéros publics, au début de Proches à prévenir. Il ouvre Messages pour le premier proche, avec seulement un lien vers la position si elle date de moins de deux minutes. Si elle manque, le bouton demande une nouvelle position, puis indique quand le SMS est prêt à être ouvert.

## V583 — Vérification SOS

Le brouillon d’aide utilise une position récente au moment du clic. Le lien à l’écran revient ensuite au brouillon sans position pour éviter la réutilisation d’une ancienne position par appui long.

## V584 — Sauvegarde Coffee shops

L’option Coffee shops est toujours visible. Elle indique le nombre d’adresses exportables ou l’absence de référentiel lisible. Si des vérifications ou filtres subsistent, leur sauvegarde reste possible. Un référentiel local partiellement lisible fournit ses adresses valides. L’import Coffee shops accepte le JSON V26 ou le bloc Coffee shops d’une sauvegarde personnelle.

## V585 — Recherche par image

Le bouton Rechercher cette image est commun aux photos ouvertes en grand depuis les fiches et le gestionnaire. Il propose la photo affichée au menu de partage du téléphone, qui peut proposer Lens. L’option Enregistrer la photo reste disponible pour l’ouvrir manuellement dans Lens depuis l’appli Google.

## V586 — Départ des distances et préparation

Autour de moi et Sorties utilisent le même menu Distances depuis… Le centre et le quartier choisi dans Autour de moi sont conservés pour la session. Le choix Tout Paris reste dans Sorties et Ce week-end. Météo et air affiche le lieu utilisé pour les prévisions. Préparer est accessible sous les choix de Mode crise avec son compteur, même sans crise active.

Dans Tout Paris, Navigo classe les lieux partenaires par arrondissement ou par nom. Les autres onglets proposent aussi Heure de début et montrent l’heure du créneau publié sur les lignes. Les sorties sans créneau publié apparaissent à la fin.

## V587 — Affichage des photos

Si la première photo d’une fiche manque ou est illisible, la première image lisible de l’album s’affiche avec son numéro réel. Le plein écran et le glissement ignorent les photos illisibles. La fiche indique si aucune image n’a pu être lue et propose de réessayer. Les références sont gardées pour permettre une restauration ultérieure. La lecture peut reprendre après une erreur temporaire d’ouverture de la base locale et attend la fin d’une restauration déjà en cours si le fichier n’est pas encore disponible.
