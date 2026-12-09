# Contrat commun des démos « à la carte »

Toute démo de fonctionnalités (kit construit par agent, projets AI Studio, futures démos) respecte ce contrat, pour que l'assistant de https://demo.neuraweb.fr puisse les piloter de la même façon.

## 1. Paramètres d'adresse

| Paramètre | Valeurs | Effet |
|---|---|---|
| `m` | liste d'identifiants de modules séparés par des virgules (`m=reservation,fidelite`) | modules affichés ; `vitrine` est toujours affiché ; identifiant inconnu ignoré |
| `v` | `starter`, `business`, `premium` | variante prête (jeu de modules correspondant à une offre) ; `m` l'emporte si les deux sont donnés |
| `s` | identifiant d'habillage (`artisan`, `fleuriste`, `coach`…) | sites à plusieurs habillages seulement |
| `from` | `dp_` + 20 caractères `[a-z2-7]` | référence du profil de l'assistant, gardée en `sessionStorage`, recopiée dans le lien de rendez-vous ; toute autre valeur est ignorée |
| `lang` | `fr`, `en`, `es`, `vi` (+ `ko` pour le homestay) | langue initiale |
| `nw` | `<modèle>--<8 car.>` | espace d'essai rdv-kit (géré par `rdv.js`, ne rien faire d'autre) |

Sans `m` ni `v` : variante `business` de l'habillage.

## 2. Bandeau démo (obligatoire)

- Barre fixe (haut sur ordinateur, bas sur téléphone), discrète, contrastée, au-dessus de tout : « Démo NeuraWeb · maquette fictive ».
- Bouton « Modules (4/14) » qui ouvre le panneau des modules.
- Bouton d'appel : **« Un de ces services vous plaît ? Prenez rendez-vous »** → `https://neuraweb.fr/fr/booking?demo=<from>` (sans `from` : `https://neuraweb.fr/fr/booking`). Nouvel onglet, `rel="noopener"`.
- Lien « Toutes les démos » → `https://demo.neuraweb.fr/`.

## 3. Panneau des modules

- **Modules affichés** : interrupteur pour masquer.
- **Autres modules** : cadenas, une ligne « ce que ça apporte », le nom de l'offre qui le contient (lien vers la page de l'offre sur neuraweb.fr), bouton **« Débloquer pour voir »** → le module apparaît aussitôt, la page défile jusqu'à lui et le met en évidence 2 s.
- Trois raccourcis « Variante Starter / Business / Premium » qui appliquent le jeu de modules de l'offre.
- L'adresse (`?m=`) suit l'état, pour pouvoir partager exactement ce qu'on voit.
- Chaque module affiché porte une petite pastille repliable : nom du module, offre, et « Sous le capot » (2 à 4 points techniques vrais, ex. « créneaux recalculés côté serveur, aucune double réservation possible »). Un interrupteur « Mode visite » masque toutes les pastilles.

**Jamais de prix NeuraWeb** (ni « à partir de ») : seulement le nom de l'offre et le lien. Les prix fictifs du commerce de la démo sont permis.

## 4. Modules et offres

| Module (`id`) | Besoin de l'assistant (`NeedId`) | Offre affichée | Lien |
|---|---|---|---|
| `vitrine` (toujours) | `vitrine` | Pack Starter | `/fr/developpement-web` |
| `galerie` | `vitrine` | Pack Starter | `/fr/developpement-web` |
| `avis` | `visibilite` | Pack Starter | `/fr/developpement-web` |
| `seo` (« Ce que voit Google ») | `visibilite` | Option SEO · Pack de lancement | `/fr/developpement-web` |
| `multilingue` | `multilingue` | Option Version anglaise (autres langues sur devis) | `/fr/developpement-web` |
| `conformite` (consentement + accessibilité) | `conformite` | Option Mesure d'audience + consentement | `/fr/developpement-web` |
| `reservation` | `reservation` | Pack Business | `/fr/developpement-web` |
| `devis` | `vente` | Pack Business | `/fr/developpement-web` |
| `espace-client` | `gestion` | Pack Business | `/fr/developpement-web` |
| `gestion` (back-office) | `gestion` | Pack Business | `/fr/developpement-web` |
| `boutique` (panier, retrait, paiement simulé) | `vente` | Module e-commerce (Pack Business) ou Pack Premium | `/fr/developpement-web` |
| `cadeaux` (bons cadeaux) | `vente` | Module e-commerce | `/fr/developpement-web` |
| `fidelite` | `fidelite` | Pack Premium (sur mesure) | `/fr/developpement-web` |
| `notifications` (PWA installable + notifications) | `app` | PWA installable · Application mobile | `/fr/mobile-app-development` |
| `assistant` | `assistant` | Intégration IA | `/fr/integration-ia` |
| `automatisation` | `automatisation` | Automatisation | `/fr/automatisation` |

Préfixe des liens : `https://neuraweb.fr`. Secteur avec page dédiée : ajouter un second lien « Offre du secteur » (`/fr/secteurs/restaurants-hotels`, `/fr/secteurs/hotels`, `/fr/secteurs/tour-operateurs`, `/fr/secteurs/sante`, `/fr/secteurs/collectivites`).

Variantes : **Starter** = `vitrine, galerie, avis` ; **Business** = Starter + `reservation` ou `devis` + `espace-client` + `gestion` (+ `seo`) ; **Premium** = tous les modules de l'habillage.

## 5. Données

Une interface unique `DataAdapter` (`services`, `slots`, `book`, `products`, `order`, `departures`, `bookTour`, `lead`) avec deux implémentations :
- `local` : `localStorage` + `BroadcastChannel('nw-demo')` (un onglet « gestion » voit en direct ce qu'un autre onglet envoie), données d'exemple au premier chargement, remise à zéro en un clic ;
- `remote` : API portfolio via `rdv.js` (copie de `portfolio-backend/rdv-kit/site/rdv.js`), activée si `VITE_RDV_TENANT` est défini ; en cas d'erreur réseau, repli sur `local` avec un message discret.

Aucune clé dans le navigateur. Aucun appel à une IA à l'exécution (l'assistant est scripté).

## 6. Règles

- Commerce **fictif** : ni vrai téléphone, ni vraie adresse e-mail (`@exemple.fr`), ni vraie adresse postale précise.
- `noindex, nofollow` + `robots.txt` `Disallow: /`.
- Aucun traceur tiers, aucune police ou image chargée depuis un autre domaine (polices auto-hébergées, images dans `public/`).
- Accessibilité : contraste AA, tout au clavier, `prefers-reduced-motion` respecté.
- Téléphone d'abord (360 px), puis ordinateur.
- Chaque module se charge à la demande (`React.lazy`) : un module masqué n'est pas téléchargé.
- Hébergement : Cloudflare Workers (assets statiques), jamais Vercel.
