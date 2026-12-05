# Créasite

Version gratuite d'un outil comme Slayte : trouver les commerces sans site internet, leur créer un site et le leur vendre.
Deux fichiers, `index.html` (l'appli) et `moteur.js` (le moteur qui fabrique les sites). Pas de compte, pas de serveur, pas de crédits.

## Ce que fait l'appli

- **Recherche** : une ville ou un code postal, un rayon (commune, 3, 5, 10 ou 20 km) et 21 métiers. Les commerces s'affichent sur une carte et dans une liste, triés par « sans site », « réseaux sociaux seulement » ou « tous ». Les franchises sont masquées, il y a un filtre « avec téléphone » et des boutons pour vérifier sur Google, Google Maps et Pages Jaunes.
- **Trouver le gérant** : SIREN, date de création et nom du dirigeant, tirés de l'annuaire officiel des entreprises.
- **Prospects** : statut, appels notés, date de relance, notes, montant vendu, objectif d'appels de la semaine, export Excel, sauvegarde et restauration.
- **Créer un site** : chaque commerce reçoit un site différent, généré pour son métier.
  - Six styles (Lumière, Éditorial, Nuit, Atelier, Douceur, Terroir), chacun avec ses polices, ses couleurs et ses mises en page. Le bouton « Nouvelle variante » change la composition, les formes et la couleur.
  - Textes, prestations et ambiance adaptés au métier et au type de commerce : pizzeria, friterie, sushi, barbier, boucherie, fromagerie, plombier…
  - Formes graphiques générées pour chaque commerce, animations au défilement, effets au survol, compteurs, statut « ouvert maintenant » en direct.
  - Réservation en ligne adaptée au métier : rendez-vous, table, commande à emporter, devis ou séjour. Les créneaux suivent les horaires du commerce. La demande arrive déjà rédigée par SMS, WhatsApp ou e-mail, avec ajout à l'agenda. On peut aussi relier son outil actuel (Planity, TheFork…).
  - « Remplir depuis Google » : on colle le texte d'une fiche Google ou un lien Google Maps, et le nom, le métier, l'adresse, le téléphone, les horaires et la note se remplissent. L'adresse est vérifiée avec la Base Adresse Nationale et le gérant est cherché au registre des entreprises. Le commerce est ajouté aux prospects.
  - Photos par emplacement (principale, présentation, galerie) : depuis l'ordinateur, par glisser-déposer, en collant une image copiée depuis Google (Ctrl+V) ou parmi des photos d'ambiance libres de droits (Openverse, auteur crédité si besoin). On clique sur une image ou un texte directement dans l'aperçu pour le changer.
  - Plan Google Maps à partir du nom et de l'adresse, note Google affichée à partir de 4/5.
  - Aperçu ordinateur et téléphone, vrai avis client, mentions légales et données Google (schema.org). Le site se télécharge en un seul fichier HTML qui appartient au client.
- **Kit de vente** : script d'appel, SMS, mail, relance, réponses aux objections, calculateur de devis avec ce qu'il reste après cotisations.

## Données utilisées (gratuites)

- Commerces : OpenStreetMap via l'API Overpass
- Communes : geo.api.gouv.fr
- Entreprises : recherche-entreprises.api.gouv.fr
- Adresses : Base Adresse Nationale (api-adresse.data.gouv.fr)
- Photos d'ambiance : Openverse (licences CC0, domaine public et CC BY)
- Fond de carte : OpenStreetMap

Tes prospects restent dans ton navigateur (localStorage), les photos aussi (IndexedDB). Pense à faire « Sauvegarder » de temps en temps.

## Comparatif avec Slayte (décembre 2026)

| | Slayte | Créasite |
|---|---|---|
| Prix | 1 recherche et 1 site gratuits, puis 19,99 à 49,99 € HT par mois, crédits qui expirent chaque mois | Gratuit, sans limite |
| Compte | Obligatoire, même pour voir la recherche | Aucun |
| Zone | Une ville | Une commune ou un rayon jusqu'à 20 km |
| Métiers | 15, un seul ou tous | 21, au choix |
| Franchises et « Facebook seulement » | Pas de filtre | Filtrées et repérées |
| Nom du gérant | Non | Oui, annuaire officiel |
| Hébergement des sites | Chez Slayte, rattachés à ton compte, nombre limité selon l'offre | Fichier HTML qui appartient au client, à héberger gratuitement (Netlify, Cloudflare Pages…) |
| Prix conseillé | Fourchette sans explication | Devis détaillé et modifiable |
| Export | Non | CSV et sauvegarde JSON |

Limite à connaître : OpenStreetMap recense moins de commerces que Google, surtout dans les petites villes. Pour ceux trouvés sur Google, colle leur fiche dans « Remplir depuis Google ».

## Utilisation

Ouvre `index.html` dans Chrome, Safari ou Firefox (garde `moteur.js` dans le même dossier), ou publie le dossier sur GitHub Pages ou Netlify pour l'avoir en ligne.
