# Reprise technique

Les blobs restent dans IndexedDB. Les associations de lieux, de salles et de la corbeille sont enregistrées ensemble dans l’état local. La clé historique des photos de salles reste lisible pour les anciennes installations. Une écriture qui échoue laisse les associations précédentes en place. Les nouveaux blobs préparés par une opération annulée sont retirés.

Les imports d’images passent par le canevas et sont réencodés sans EXIF. Les miniatures de galerie sont réduites à 240 px et chargées à proximité de l’écran. Le ZIP contient des JPEG et un index JSON des associations. Les sauvegardes générales continuent à lire les anciennes versions et conservent les albums de plus de six photos. La corbeille garde les références pendant 30 jours. Le nettoyage s’exécute à l’ouverture du gestionnaire et préserve tout blob encore référencé.

Tout Paris réemploie l’agenda du jour utilisé par Ce week-end et les contours des arrondissements pour exclure la banlieue. Les marqueurs sont regroupés à partir de leurs coordonnées projetées et recalculés au changement de zoom.

## Référentiel Santé

Les sources sont le [fichier détail et la table de passage TYPEQU de la BPE](https://www.insee.fr/fr/statistiques/8217525) et les [quartiers administratifs de Paris](https://opendata.paris.fr/explore/dataset/quartier_paris/). Pour régénérer le jeu, lancer depuis la racine `python3 tools/maj-sante.py BPE25.zip BPE25_table_passage.csv`. Le script lit les quartiers via l’API Paris Data, ou un export local via `--quartiers`. Pour un nouveau millésime, passer `--year` avec les fichiers correspondants et vérifier les codes introduits ou supprimés.

Les sous-domaines retenus sont D1, D2, D3, D4 et D6. Une ligne source vaut une entrée du type indiqué. Le code officiel fournit son arrondissement. Le quartier est attribué par intersection spatiale à l’intérieur de cet arrondissement pour la qualité Insee B ou A et une correspondance unique. L’écart est ventilé dans `excluded` pour la précision et les limites. Les comparaisons utilisent les comptes bruts, avec 20 ou 80 comme dénominateur et les totaux de même échelle. Le JSON agrégé entre dans le cache de la PWA.

Le robot GitHub Actions `maj-sante.yml` tourne le 1er du mois à 03 h 43 UTC. Il lance `python3 -I tools/maj-sante.py --auto` et retrouve le millésime à partir de la série publique Insee. Il contrôle les totaux des types par l’API Melodi et vérifie la couverture des 20 arrondissements et 80 quartiers. Une source indisponible ou un écart avec Melodi laisse le JSON publié intact. Une modification est publiée sur GitHub Pages après validation du fichier.

V581. Le robot actualise aussi `data/sante-population.json` à partir de Melodi (`DS_POPULATIONS_REFERENCE`, mesure `PMUN`). Le script `tools/maj-population-sante.py` demande Paris et les 20 arrondissements, exige le même millésime pour les 21 valeurs et vérifie que la somme des arrondissements égale Paris. La première version utilise la population municipale 2023 et la BPE 2025. Le taux est le nombre d’entrées multiplié par 10 000 puis divisé par la population municipale. Un quartier utilise la population de son arrondissement. Paris utilise le total des entrées et le total de ses habitants.
