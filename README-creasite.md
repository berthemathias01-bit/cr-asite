# Créasite

Version gratuite d'un outil comme Slayte : trouver les commerces sans site internet, leur créer un site et le leur vendre.
Un seul fichier, `index.html`. Pas de compte, pas de serveur, pas de crédits.

## Ce que fait l'appli

- **Recherche** : une ville ou un code postal, un rayon (commune, 3, 5, 10 ou 20 km) et 21 métiers. Les commerces s'affichent sur une carte et dans une liste, triés par « sans site », « réseaux sociaux seulement » ou « tous ». Les franchises sont masquées, il y a un filtre « avec téléphone » et des boutons pour vérifier sur Google, Google Maps et Pages Jaunes.
- **Trouver le gérant** : SIREN, date de création et nom du dirigeant, tirés de l'annuaire officiel des entreprises.
- **Prospects** : statut, appels notés, date de relance, notes, montant vendu, objectif d'appels de la semaine, export Excel, sauvegarde et restauration.
- **Créer un site** : trois modèles (Atelier, Table, Studio), aperçu ordinateur et téléphone, photos, mentions légales et données Google (schema.org). Le site se télécharge en un seul fichier HTML qui appartient au client.
- **Kit de vente** : script d'appel, SMS, mail, relance, réponses aux objections, calculateur de devis avec ce qu'il reste après cotisations.

## Données utilisées (gratuites)

- Commerces : OpenStreetMap via l'API Overpass
- Communes : geo.api.gouv.fr
- Entreprises : recherche-entreprises.api.gouv.fr
- Fond de carte : OpenStreetMap

Tes prospects restent dans ton navigateur (localStorage). Pense à faire « Sauvegarder » de temps en temps.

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

Limite à connaître : OpenStreetMap recense moins de commerces que Google, surtout dans les petites villes. Pour ceux trouvés sur Google Maps, utilise « Ajouter à la main » dans Prospects.

## Utilisation

Ouvre `index.html` dans Chrome, Safari ou Firefox, ou publie le dossier sur GitHub Pages ou Netlify pour l'avoir en ligne.
