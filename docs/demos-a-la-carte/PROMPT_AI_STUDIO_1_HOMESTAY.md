# Prompt AI Studio n° 1 — « Mây Chiều Homestay » (Đà Lạt)

À coller tel quel dans Google AI Studio › Build. Tout ce qui suit la ligne est le prompt.

---

Construis une application web complète : le site d'un petit hébergement fictif, **« Mây Chiều Homestay »**, 6 chambres et 2 bungalows dans les collines de Đà Lạt (Vietnam). C'est une **démo de fonctionnalités** pour une agence web : le visiteur ne voit que les fonctionnalités qu'il a choisies, peut débloquer les autres, et voit à quelle offre de l'agence chacune correspond. La qualité visuelle doit être celle d'un vrai hôtel boutique : calme, brume, pins, bois clair, tons vert sauge / crème / terre cuite, typographie de titres avec empattements élégante (ex. Fraunces ou Cormorant), texte sans empattement lisible (ex. Inter). Téléphone d'abord (360 px), parfait aussi sur ordinateur.

## Contraintes techniques (impératives)

- React 19 + TypeScript strict + Vite, projet standard avec `package.json`, `vite.config.ts`, `npm install && npm run build` produit `dist/`. Tailwind CSS via le paquet npm (`@tailwindcss/vite`), pas de CDN. Polices auto-hébergées (`@fontsource/...`). Icônes `lucide-react`.
- **Aucun backend, aucune clé d'API, aucun appel à Gemini ou à une IA** : le site doit fonctionner sans aucune variable d'environnement. Pas de traceur, pas de ressource chargée depuis un autre domaine (pas d'Unsplash, pas de Google Fonts, pas de carte Google : plan en SVG dessiné).
- Toutes les données passent par une couche `src/data/` :
  - `types.ts` : `Room`, `RatePeriod`, `Booking`, `Extra`, `Review`, `Message`, `GuideEntry`.
  - `adapter.ts` : interface `DataAdapter` avec `listRooms(lang)`, `availability(roomId, from, to)` (nuits libres/prises), `quote({roomId, checkIn, checkOut, guests, extras})` (total calculé, détail par nuit, taxes), `requestBooking({...contact, roomId, checkIn, checkOut, guests, extras, message, locale})` → `{reference, status}`, `listBookings()`, `updateBookingStatus(id, status)`, `listMessages()`, `sendMessage()`, `lead()`.
  - `localAdapter.ts` : implémentation `localStorage` avec données d'exemple (chambres, tarifs saisonniers : basse / haute / fêtes du Têt, réservations déjà présentes pour que le calendrier soit crédible), et `BroadcastChannel('nw-demo')` pour qu'un onglet « gestion » voie en direct ce qu'un autre onglet envoie. Bouton « Remettre la démo à zéro ».
  - `remoteAdapter.ts` : squelette prêt (mêmes méthodes, `fetch` vers `import.meta.env.VITE_API_BASE`, commentaires sur le format attendu), utilisé seulement si `VITE_API_BASE` est défini, avec repli sur `localAdapter` en cas d'erreur. Je le brancherai moi-même à la base de données et à Cloudflare.
- Chaque module est un composant chargé à la demande (`React.lazy`) : un module masqué n'est pas téléchargé.
- `public/robots.txt` = `Disallow: /`, balise `noindex, nofollow`. Accessibilité : contraste AA, tout au clavier, `prefers-reduced-motion` respecté, textes alternatifs.
- Images : dossier `public/images/` avec ces noms exacts (je les fournirai) : `hero.webp`, `room-pine.webp`, `room-mist.webp`, `room-garden.webp`, `bungalow-lake.webp`, `breakfast.webp`, `terrace-sunset.webp`, `coffee-farm.webp`, `waterfall.webp`. Ne mets **aucune** image de banque (Unsplash, Pexels…) ni d'image générée par toi : je fournirai ces fichiers, générés pour l'occasion avec une direction photo commune. En attendant, affiche un aplat de la couleur de fond à la place de chaque image absente (gestion `onError`), sans dégradé.

## Bandeau et panneau de démonstration (obligatoires)

- Barre fixe (haut sur ordinateur, bas sur téléphone), discrète : « Démo NeuraWeb · maquette fictive » · bouton « Modules (n/N) » · bouton principal **« Un de ces services vous plaît ? Prenez rendez-vous »** vers `https://neuraweb.fr/fr/booking?demo=<from>` (ou `https://neuraweb.fr/fr/booking` sans `from`), nouvel onglet · lien « Toutes les démos » vers `https://demo.neuraweb.fr/`.
- Paramètres d'adresse lus au chargement : `m` (modules affichés, séparés par des virgules), `v` (`starter` | `business` | `premium`, jeu de modules prêt ; `m` l'emporte), `from` (accepté seulement s'il respecte `^dp_[a-z2-7]{20}$`, gardé en `sessionStorage`), `lang`. Sans `m` ni `v` : variante `business`. L'adresse suit l'état (partageable).
- Panneau « Modules » : modules affichés (interrupteur pour masquer) ; autres modules avec cadenas, une phrase « ce que ça apporte à votre établissement », le **nom de l'offre** qui le contient (lien) et un bouton **« Débloquer pour voir »** qui affiche le module, fait défiler jusqu'à lui et le met en évidence 2 secondes. Trois raccourcis « Variante Starter / Business / Premium ».
- Chaque module affiché porte une petite pastille repliable : nom du module, offre, et « Sous le capot » (2 à 4 points techniques vrais). Interrupteur « Mode visite » pour masquer toutes les pastilles.
- **Ne jamais afficher de prix pour les offres de l'agence** : seulement leur nom et le lien. (Les prix des chambres de l'hébergement fictif sont normaux.)

## Modules (identifiants exacts)

| `id` | Contenu | Offre affichée | Lien |
|---|---|---|---|
| `vitrine` (toujours affiché) | accueil plein écran, l'esprit du lieu, les chambres (cartes avec photos, capacité, équipements, prix « dès »), petit-déjeuner, plan d'accès en SVG, contact | Pack Starter | `https://neuraweb.fr/fr/developpement-web` |
| `galerie` | galerie plein écran, glisser au doigt, clavier | Pack Starter | idem |
| `avis` | avis fictifs crédibles (prénom + initiale + pays + langue d'origine), note moyenne calculée, bouton « traduire » qui affiche la traduction | Pack Starter | idem |
| `reservation` | calendrier de disponibilités par chambre (nuits prises barrées, séjour minimum en haute saison), sélection d'un séjour au doigt, devis détaillé par nuit, demande de réservation **directe** (« sans commission de plateforme ») → référence, statut « en attente » | Pack Business · Offre hôtels | `https://neuraweb.fr/fr/developpement-web` et `https://neuraweb.fr/fr/secteurs/hotels` |
| `extras` | ajouts au séjour : location de scooter, navette aéroport Liên Khương, visite d'une ferme de café, excursion cascades, dîner barbecue ; prix ajoutés au devis | Pack Business | `https://neuraweb.fr/fr/developpement-web` |
| `multilingue` | sélecteur VI / EN / FR / KO / ZH, toutes les traductions écrites (pas de traduction automatique), `lang` du document mis à jour ; devise VND / USD / EUR / KRW avec taux fixes de démonstration affichés comme tels ; dates et nombres via `Intl` | Option Version anglaise (autres langues sur devis) | `https://neuraweb.fr/fr/developpement-web` |
| `messagerie` | boutons Zalo / WhatsApp / KakaoTalk / LINE qui ouvrent une **fausse** conversation de démonstration dans une fenêtre (aucun vrai numéro, aucun lien externe), avec réponse type de l'hôte | Pack Business | idem |
| `guide` | « Guide du séjour » : page accessible par QR code (généré localement avec la bibliothèque `qrcode`) : Wi-Fi, heures d'arrivée et de départ, règles de la maison, adresses conseillées, numéros d'urgence fictifs ; **fonctionne hors ligne** (service worker), installable | PWA installable · Application mobile | `https://neuraweb.fr/fr/mobile-app-development` |
| `gestion` | route `/gestion` : planning des chambres sur 14 jours (type tableau de réservations), demandes en attente à accepter/refuser, extras commandés, messages ; mise à jour **en direct** quand un autre onglet envoie une demande ; bandeau « Synchronisation iCal avec Booking.com et Airbnb » qui montre des réservations importées (fictives, étiquetées) pour expliquer l'absence de double réservation ; bouton bien visible sur le site « Ouvrir la gestion dans un nouvel onglet » | Pack Business | `https://neuraweb.fr/fr/developpement-web` |
| `automatisation` | frise des messages envoyés tout seuls après une demande : confirmation immédiate, instructions d'arrivée J-1 (dans la langue du client), message de bienvenue le jour J, demande d'avis J+1 après le départ ; bouton « avancer le temps » qui les fait arriver un à un dans une petite boîte de réception de démonstration | Automatisation | `https://neuraweb.fr/fr/automatisation` |
| `assistant` | bulle de discussion **scriptée** (mots-clés + suggestions, aucune IA) dans les 5 langues : prix, chambres libres, navette, petit-déjeuner, animaux, distance du centre ; propose d'ouvrir la réservation | Intégration IA | `https://neuraweb.fr/fr/integration-ia` |
| `seo` | « Ce que voit Google » : aperçu du résultat de recherche et du profil d'établissement, données structurées `LodgingBusiness` réellement injectées et affichées, mesures **réelles** de la visite (LCP, CLS, INP via `PerformanceObserver`, poids téléchargé via `performance.getEntriesByType('resource')`) et liste des modules non téléchargés ; aucune note inventée, pas de `AggregateRating` | Option SEO · Pack de lancement | `https://neuraweb.fr/fr/developpement-web` |
| `conformite` | bandeau de consentement réel (refuser aussi simple qu'accepter, modifiable) + barre d'accessibilité (taille du texte, contraste renforcé, réduire les animations) | Option Mesure d'audience + consentement | idem |

Variantes : **Starter** = `vitrine, galerie, avis` ; **Business** = Starter + `reservation, extras, messagerie, gestion` ; **Premium** = tous.

## Direction artistique : ne doit jamais avoir l'air généré par une IA

Le site doit passer pour celui d'un vrai établissement, conçu par une agence exigeante. Interdits :
- dégradés violet / indigo / rose, néon, lueurs, texte en dégradé, verre dépoli, taches floues décoratives ;
- hero « pastille + titre avec un mot coloré + deux boutons + trois chiffres » ; grilles répétées « icône dans un carré arrondi + titre + deux lignes » ; icônes Sparkles, Zap, Rocket ; émojis dans les titres ;
- compteurs qui défilent et statistiques rondes (« +500 voyageurs », « 98 % satisfaits », « 10 ans d'expérience »), bandeau de faux logos, cinq étoiles partout, badges en série (« meilleur prix garanti », « 100 % sécurisé ») ;
- formules creuses (« une expérience unique », « au cœur de », « l'excellence », « laissez-vous », « sublimez », « authentique » à chaque phrase), phrases symétriques en trois temps, tirets cadratins à répétition ;
- apparitions en fondu de chaque bloc au défilement.
À la place : vert sauge, crème et terre cuite en aplats, bois clair, lumière de brume ; typographie de titre avec du caractère ; mises en page variées d'une section à l'autre (pleine largeur, colonnes décalées, texte seul) ; des faits partout (horaires, prix, durées, distances, conditions) ; des preuves vérifiables dans la démo (avis datés avec le détail du séjour ou du cours, notes variées dont des 4/5, réponse de l'hôte) ; animations rares et utiles.

## Ce qu'un vrai site de ce métier doit contenir

- Les chambres une par une : surface, lits, vue, salle de bain, équipements, capacité, prix par nuit selon la saison, photos de la chambre elle-même.
- Ce qui est inclus et ce qui ne l'est pas (petit-déjeuner, ménage, serviettes, eau chaude, chauffage : il fait froid la nuit à Đà Lạt), heures d'arrivée et de départ, arrivée tardive.
- Comment venir : depuis l'aéroport Liên Khương (durée, navette), depuis la gare routière, distance du lac Xuân Hương et du marché de nuit ; plan.
- Conditions : acompte, annulation, enfants, animaux, fumeurs, pièce d'identité (déclaration de séjour obligatoire au Vietnam).
- Les hôtes (personnages fictifs) : qui accueille, langues parlées, horaires de réception.
- Que faire autour : 5 à 6 adresses avec distance et conseil personnel.
- Avis datés par type de chambre et pays, avec réponse de l'hôte ; pas de note inventée sur Google ou Booking.
- Mentions légales et politique de confidentialité (établissement fictif).

## Qualité

- Textes crédibles et concrets (pas de lorem ipsum), écrits pour de vrais voyageurs ; l'établissement est fictif : aucune vraie adresse précise, aucun vrai téléphone, e-mail en `@exemple.fr`.
- Tous les boutons font quelque chose ; aucun lien mort.
- Tests Vitest : lecture des paramètres d'adresse, calcul du devis (saisons, séjour minimum, extras, devises), disponibilités (pas de chevauchement), adaptateur local.
- Fournis un `README.md` : lancer, tester, construire, liste des modules et des offres, et comment brancher `remoteAdapter`.
