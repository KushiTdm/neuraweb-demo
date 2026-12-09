# Brief : « Kit à la carte », démo de fonctionnalités NeuraWeb

## But

Un seul site, trois commerces fictifs (habillages), où **le visiteur ne voit que les fonctionnalités qu'il a choisies** dans l'assistant de https://demo.neuraweb.fr, peut **débloquer les autres** et voit **à quelle offre NeuraWeb chacune correspond**. Ce n'est pas un portfolio : c'est une vitrine du savoir-faire technique (chargement à la demande, temps réel entre onglets, PWA, accessibilité, données structurées, mesure de performance en direct).

Lire d'abord `CONTRAT.md` (même dossier) : paramètres d'adresse, bandeau, panneau des modules, table modules → offres, données, règles. Il fait foi.

## Emplacement et outils

- Dossier : `/Users/bichou/Documents/Dev/Projets Dev/demo-a-la-carte/` (nouveau).
- Vite + React 19 + TypeScript strict + Tailwind CSS v4 (`@tailwindcss/vite`), `react-router` (ou routage par hash) pour `/` et `/gestion`.
- Polices `@fontsource` (auto-hébergées). Icônes `lucide-react`. Graphiques : SVG fait main (pas de grosse lib).
- QR codes : `qrcode` (génération locale). Pas d'autre dépendance lourde sans raison.
- Tests : Vitest (registre des modules, lecture/écriture de `?m=`/`?v=`/`from`, adaptateur local, calculs du configurateur de devis et du bouquet, carte de fidélité).
- Scripts : `dev`, `build`, `preview`, `test`, `typecheck`, `lint` (ESLint flat config).
- `wrangler.jsonc` prêt : `name: "demo-a-la-carte"`, `assets.directory: "./dist"`, `not_found_handling: "single-page-application"`, `compatibility_date: "2026-10-01"`. **Ne pas déployer** (ni wrangler deploy, ni Vercel, ni git push). `git init` + commits locaux permis.
- `public/_headers` : CSP stricte (`default-src 'self'`; `connect-src 'self' https://itrsqfuqzatqxhlorlzc.supabase.co`; `img-src 'self' data: blob:`; `frame-ancestors 'none'`), `X-Robots-Tag: noindex`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` minimale.
- Langue de l'interface : français d'abord ; le module `multilingue` ajoute EN, ES, VI (dictionnaires complets pour les textes des 3 habillages et du bandeau).

## Les trois habillages (`?s=`)

Chacun a sa palette, sa typographie de titres, ses textes (pas de lorem ipsum, textes crédibles et concrets), ses données d'exemple et sa liste de modules pertinents.

1. **`artisan` — « Morel & Fils, plomberie-chauffage »** (secteur « Autre activité »)
   - `devis` : configurateur en 4 étapes (type d'intervention → logement → urgence → photos facultatives, aperçu local seulement) avec fourchette de prix calculée et explication du calcul ; envoi → la demande apparaît dans `/gestion`.
   - `reservation` : créneau de passage (demi-journées), zone d'intervention par code postal (liste de communes fictives autour d'une ville moyenne) avec message « hors zone ».
   - `galerie` : avant/après à curseur (glisser, clavier).
   - `espace-client` : suivi d'un chantier (étapes, photos, documents fictifs, prochain passage), connexion par « lien magique » simulé.
   - aussi : `avis`, `seo`, `assistant`, `automatisation`, `notifications`, `conformite`, `multilingue`, `gestion`.
2. **`fleuriste` — « Atelier Pétale »** (secteur « Une boutique »)
   - `boutique` : catalogue filtrable, panier, retrait en boutique ou livraison sur créneau, paiement **simulé** (boutons « paiement accepté / refusé », aucun champ de carte), stock qui baisse.
   - configurateur « composez votre bouquet » (taille, tons, fleurs, message) avec aperçu SVG qui change en direct et prix.
   - `cadeaux` : bon cadeau → PDF ou page imprimable avec QR code, code unique, vérifiable dans `/gestion`.
   - `fidelite` : carte à tampons (1 tampon par commande, 10e bouquet offert), QR personnel, historique.
   - aussi : `galerie`, `avis`, `seo`, `notifications` (« vos fleurs sont prêtes »), `automatisation`, `conformite`, `multilingue`, `gestion`.
3. **`coach` — « Studio Ancrage, coaching & yoga »** (secteur « Une salle de sport » / indépendant)
   - `reservation` : planning de la semaine (cours collectifs à places limitées, séances individuelles), liste d'attente quand c'est complet, annulation jusqu'à 12 h avant.
   - carnets de séances (packs 5 / 10) décomptés à chaque réservation (`boutique` simplifiée), `espace-client` : séances à venir, carnet, programme personnel.
   - `notifications` : rappel la veille (démontré avec la Notification API après accord, ou simulé si refusé).
   - aussi : `avis`, `galerie`, `seo`, `assistant`, `automatisation`, `fidelite` (parrainage), `conformite`, `multilingue`, `gestion`.

Variantes Starter / Business / Premium définies par habillage (voir le contrat).

## Modules transverses (exigences)

- **`gestion`** (`/gestion`, même site) : tableau de bord du commerçant : demandes / commandes / rendez-vous / bons cadeaux / clients fidélité, changement de statut, petit graphique de la semaine, export CSV. Mis à jour **en direct** quand un autre onglet envoie une demande (`BroadcastChannel`). Bouton « Ouvrir la gestion dans un nouvel onglet » mis en avant sur le site (c'est la démonstration du temps réel). Si `VITE_RDV_TENANT` est défini : bouton « Ouvrir le vrai espace de gestion » vers `/admin/` (fourni plus tard par rdv-kit, ne pas créer de route `/admin`).
- **`automatisation`** : quand le visiteur envoie une demande, une frise montre ce qui part tout seul (e-mail de confirmation immédiat, rappel J-1, demande d'avis J+1, relance de devis J+3…) avec l'aperçu de chaque message ; bouton « avancer le temps » qui fait arriver les messages un à un dans une petite boîte de réception de démonstration.
- **`assistant`** : bulle de discussion **scriptée** (aucune IA à l'exécution) : intentions par mots-clés + suggestions cliquables, réponses tirées des données de l'habillage (horaires, zone, tarifs fictifs, délais), renvoi vers le bon module (« Voulez-vous réserver ? » ouvre la réservation). Dire clairement « assistant de démonstration ».
- **`seo`** — « Ce que voit Google » : aperçu du résultat Google (titre, URL, description) et du profil local, JSON-LD `LocalBusiness` réellement injecté dans la page et affiché, mesures **réelles** de la visite (LCP, CLS, INP via `PerformanceObserver`, poids téléchargé via `performance.getEntriesByType('resource')`), et la liste des modules **non téléchargés** puisque masqués. Aucune note inventée.
- **`conformite`** : bandeau de consentement réel (refuser aussi simple qu'accepter, choix mémorisé, modifiable) + barre d'accessibilité (taille du texte, contraste renforcé, police lisible, réduire les animations), persistée.
- **`notifications`** : `manifest.webmanifest`, service worker (cache des pages vues, page hors ligne), bouton « Installer » (`beforeinstallprompt`, explication iPhone), notification de démonstration.
- **`multilingue`** : sélecteur FR / EN / ES / VI, `lang` du document mis à jour, formats de date et de prix par langue (`Intl`).
- **`avis`** : avis fictifs mais crédibles (prénoms + initiale), note moyenne calculée, formulaire « laisser un avis » qui arrive en modération dans `/gestion`. Pas de balisage `AggregateRating`.

## Données (`src/data/`)

- `adapter.ts` : interface `DataAdapter` (voir contrat § 5) ; `local.ts` (localStorage + BroadcastChannel, seed par habillage, `reset()`) ; `remote.ts` utilisant `src/lib/rdv.js` = copie exacte de `/Users/bichou/Documents/Dev/Projets Dev/portfolio-backend/rdv-kit/site/rdv.js` (ne pas la modifier) ; sélection par `import.meta.env.VITE_RDV_TENANT` (habillage `coach` → réservation ; `fleuriste` → `products`/`order`) ; repli sur `local` si erreur.
- Les formulaires ont un champ piège invisible (`website`) et refusent l'envoi s'il est rempli.

## Qualité attendue

- Design soigné, propre à chaque habillage, crédible pour un vrai commerce ; mise en page téléphone parfaite (360 px) ; animations légères.
- Pas de lien mort : tout bouton fait quelque chose.
- `npm run typecheck && npm run lint && npm run test && npm run build` verts.
- Bundle initial < 150 Ko gzip ; chaque module dans son propre chunk (vérifier dans la sortie de build).
- Vérifier le rendu dans un vrai navigateur (Playwright via `npx playwright` si disponible, sinon `npm run preview` + captures) : les 3 habillages, `?v=starter`, `?m=reservation,fidelite`, panneau des modules, déblocage, `/gestion` en direct, téléphone 360 px.

## Images

Construire d'abord avec des illustrations SVG/CSS. À la fin seulement, si l'outil MCP `image-gen` est disponible : au plus 9 images (3 par habillage, `generate_batch`, moteur gemini par défaut, prompts en anglais, photographie réaliste, pas de texte ni de logo dans l'image), converties en WebP ≤ 200 Ko dans `public/images/<habillage>/`. Si l'outil échoue ou annonce une limite, garder les illustrations et le noter.

## Livrables

- Le projet complet et un `README.md` (lancer, tester, déployer avec wrangler plus tard, brancher rdv-kit, liste des modules et des offres).
- Un compte rendu final : ce qui est fait, résultats des tests (sortie réelle), poids des chunks, captures prises (chemins), ce qui reste ou n'a pas pu être vérifié.
