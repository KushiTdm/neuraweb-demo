# Prompt AI Studio n° 2 — « Bếp Nhà, cours de cuisine à Hanoï »

À coller tel quel dans Google AI Studio › Build. Tout ce qui suit la ligne est le prompt.

---

Construis une application web complète : le site d'un atelier fictif, **« Bếp Nhà — Hanoi Cooking Studio »**, qui propose des cours de cuisine vietnamienne à places limitées (marché du matin + cours, cours du soir street-food, atelier végétarien, cours privé), dans une maison du Vieux Quartier de Hanoï. C'est une **démo de fonctionnalités** pour une agence web : le visiteur ne voit que les fonctionnalités qu'il a choisies, peut débloquer les autres, et voit à quelle offre de l'agence chacune correspond. Style : chaleureux et vivant (herbes fraîches, bols, vapeur, bois sombre, céramique bleue), palette vert basilic / jaune curcuma / crème / brun laqué, titres expressifs (ex. Bricolage Grotesque ou Fraunces), texte très lisible (ex. Inter). Téléphone d'abord (360 px), parfait aussi sur ordinateur.

## Contraintes techniques (impératives)

- React 19 + TypeScript strict + Vite, projet standard avec `package.json`, `vite.config.ts`, `npm install && npm run build` produit `dist/`. Tailwind CSS via le paquet npm (`@tailwindcss/vite`), pas de CDN. Polices auto-hébergées (`@fontsource/...`). Icônes `lucide-react`. QR codes générés localement (`qrcode`), lecture de QR par la caméra avec l'API `BarcodeDetector` quand elle existe, sinon `jsqr` ; PDF généré dans le navigateur (`pdf-lib`).
- **Aucun backend, aucune clé d'API, aucun appel à Gemini ou à une IA** : le site fonctionne sans variable d'environnement. Pas de traceur, aucune ressource chargée depuis un autre domaine (pas d'Unsplash, pas de Google Fonts, plan en SVG dessiné).
- Toutes les données passent par `src/data/` :
  - `types.ts` : `Class` (cours), `Session` (date, heure, places totales, places prises, langue du cours), `Booking` (participants, statut, référence, code de présence), `Waitlist`, `GiftVoucher` (code unique, montant ou cours, validité, statut), `PrivateRequest` (groupe privé), `Review`.
  - `adapter.ts` : interface `DataAdapter` avec `listClasses(lang)`, `listSessions(classId, month)`, `book({sessionId, participants, contact, dietary, voucherCode?, locale})` → `{reference, checkinCode}` (refus si complet), `joinWaitlist()`, `buyVoucher()` (paiement **simulé**), `checkVoucher(code)`, `requestPrivate()`, `checkIn(code)`, `listBookings(sessionId)`, `stats()`.
  - `localAdapter.ts` : `localStorage` + données d'exemple sur 6 semaines (des sessions presque pleines, une complète pour montrer la liste d'attente), `BroadcastChannel('nw-demo')` pour qu'un onglet « gestion » voie en direct ce qu'un autre onglet envoie, bouton « Remettre la démo à zéro ». Une place libérée par annulation est proposée automatiquement au premier de la liste d'attente (visible dans la gestion).
  - `remoteAdapter.ts` : squelette prêt (mêmes méthodes, `fetch` vers `import.meta.env.VITE_API_BASE`, format attendu en commentaire), utilisé seulement si `VITE_API_BASE` est défini, repli sur `localAdapter` en cas d'erreur. Je le brancherai moi-même à la base de données et à Cloudflare.
- Chaque module est un composant chargé à la demande (`React.lazy`) : un module masqué n'est pas téléchargé.
- `public/robots.txt` = `Disallow: /`, balise `noindex, nofollow`. Accessibilité : contraste AA, tout au clavier, `prefers-reduced-motion` respecté, textes alternatifs.
- **Paiement toujours simulé** : jamais de champ de carte bancaire ; deux boutons « Paiement accepté (démo) » / « Paiement refusé (démo) ».
- Images : dossier `public/images/` avec ces noms exacts (je les fournirai) : `hero.webp`, `market.webp`, `class-pho.webp`, `class-streetfood.webp`, `class-vegan.webp`, `class-private.webp`, `kitchen.webp`, `herbs.webp`, `voucher-bg.webp`. Ne mets **aucune** image de banque (Unsplash, Pexels…) ni d'image générée par toi : je fournirai ces fichiers, générés pour l'occasion avec une direction photo commune. En attendant, un aplat de la couleur de fond remplace chaque image absente (`onError`), sans dégradé.

## Bandeau et panneau de démonstration (obligatoires)

- Barre fixe (haut sur ordinateur, bas sur téléphone), discrète : « Démo NeuraWeb · maquette fictive » · bouton « Modules (n/N) » · bouton principal **« Un de ces services vous plaît ? Prenez rendez-vous »** vers `https://neuraweb.fr/fr/booking?demo=<from>` (ou `https://neuraweb.fr/fr/booking` sans `from`), nouvel onglet · lien « Toutes les démos » vers `https://demo.neuraweb.fr/`.
- Paramètres d'adresse : `m` (modules affichés, séparés par des virgules), `v` (`starter` | `business` | `premium` ; `m` l'emporte), `from` (accepté seulement s'il respecte `^dp_[a-z2-7]{20}$`, gardé en `sessionStorage`), `lang`. Sans `m` ni `v` : variante `business`. L'adresse suit l'état.
- Panneau « Modules » : modules affichés (interrupteur pour masquer) ; autres modules avec cadenas, une phrase « ce que ça apporte à votre activité », le **nom de l'offre** qui le contient (lien) et **« Débloquer pour voir »** (le module apparaît, la page défile jusqu'à lui, mise en évidence 2 s). Trois raccourcis « Variante Starter / Business / Premium ».
- Chaque module affiché porte une pastille repliable : nom, offre, « Sous le capot » (2 à 4 points techniques vrais). Interrupteur « Mode visite » pour masquer les pastilles.
- **Jamais de prix pour les offres de l'agence** : seulement leur nom et le lien. (Les prix des cours fictifs sont normaux.)

## Modules (identifiants exacts)

| `id` | Contenu | Offre affichée | Lien |
|---|---|---|---|
| `vitrine` (toujours) | accueil, la cheffe et l'équipe (personnages fictifs), les cours (cartes : durée, plats cuisinés, régimes possibles, prix par personne), déroulé d'une matinée, point de rendez-vous sur plan SVG, FAQ, contact | Pack Starter | `https://neuraweb.fr/fr/developpement-web` |
| `galerie` | galerie des plats et des cours, glisser au doigt, clavier | Pack Starter | idem |
| `avis` | avis fictifs crédibles (prénom + initiale + pays), note moyenne calculée, filtre par cours | Pack Starter | idem |
| `reservation` | calendrier des sessions par cours avec places restantes en direct (« plus que 2 places »), choix du nombre de participants, régimes et allergies, réservation → référence + **QR de présence** ; session complète → **liste d'attente** | Pack Business · Offre tour-opérateurs | `https://neuraweb.fr/fr/developpement-web` et `https://neuraweb.fr/fr/secteurs/tour-operateurs` |
| `prive` | demande de cours privé ou de groupe (entreprise, enterrement de vie, famille) en 3 étapes : type d'événement → nombre et date souhaitée → options (marché, cours de café, menu sur mesure) ; fourchette estimée calculée et expliquée ; la demande arrive dans la gestion | Pack Business | `https://neuraweb.fr/fr/developpement-web` |
| `cadeaux` | bon cadeau (un cours précis ou un montant), message personnalisé, paiement simulé, puis **PDF à télécharger** et page imprimable avec QR code et code unique ; un bon peut être utilisé dans la réservation (vérifié, puis marqué utilisé) | Module e-commerce | `https://neuraweb.fr/fr/developpement-web` |
| `multilingue` | sélecteur EN / FR / VI / ES / KO, toutes les traductions écrites, `lang` du document mis à jour, devise USD / EUR / VND avec taux fixes de démonstration affichés comme tels, dates via `Intl` | Option Version anglaise (autres langues sur devis) | `https://neuraweb.fr/fr/developpement-web` |
| `gestion` | route `/gestion` : sessions de la semaine avec taux de remplissage (graphique SVG), liste des participants par session (régimes en évidence), **check-in par QR code avec la caméra** du téléphone (ou saisie du code), liste d'attente, bons cadeaux vendus et utilisés, demandes privées ; mise à jour **en direct** quand un autre onglet réserve ; export CSV ; bouton bien visible sur le site « Ouvrir la gestion dans un nouvel onglet » | Pack Business | `https://neuraweb.fr/fr/developpement-web` |
| `automatisation` | frise des messages envoyés tout seuls : confirmation immédiate avec le QR, rappel J-1 avec le point de rendez-vous et la météo (fictive), place libérée → message au premier de la liste d'attente, recettes du cours en PDF le soir même, demande d'avis J+2 ; bouton « avancer le temps » qui les fait arriver un à un dans une boîte de réception de démonstration | Automatisation | `https://neuraweb.fr/fr/automatisation` |
| `assistant` | bulle de discussion **scriptée** (mots-clés + suggestions, aucune IA), dans les langues du site : végétarien, enfants, allergies, durée, point de rendez-vous, annulation ; propose d'ouvrir la réservation | Intégration IA | `https://neuraweb.fr/fr/integration-ia` |
| `notifications` | `manifest.webmanifest`, service worker (pages vues et QR de présence disponibles hors ligne), bouton « Installer » (`beforeinstallprompt`, explication iPhone), notification de démonstration « Votre cours commence dans 1 h » après accord | PWA installable · Application mobile | `https://neuraweb.fr/fr/mobile-app-development` |
| `seo` | « Ce que voit Google » : aperçu du résultat de recherche, données structurées `Event` (une par session à venir) et `LocalBusiness` réellement injectées et affichées, mesures **réelles** de la visite (LCP, CLS, INP via `PerformanceObserver`, poids téléchargé) et liste des modules non téléchargés ; aucune note inventée, pas de `AggregateRating` | Option SEO · Pack de lancement | `https://neuraweb.fr/fr/developpement-web` |
| `conformite` | bandeau de consentement réel (refuser aussi simple qu'accepter, modifiable) + barre d'accessibilité (taille du texte, contraste renforcé, réduire les animations) | Option Mesure d'audience + consentement | idem |

Variantes : **Starter** = `vitrine, galerie, avis` ; **Business** = Starter + `reservation, prive, gestion` ; **Premium** = tous.

## Direction artistique : ne doit jamais avoir l'air généré par une IA

Le site doit passer pour celui d'un vrai établissement, conçu par une agence exigeante. Interdits :
- dégradés violet / indigo / rose, néon, lueurs, texte en dégradé, verre dépoli, taches floues décoratives ;
- hero « pastille + titre avec un mot coloré + deux boutons + trois chiffres » ; grilles répétées « icône dans un carré arrondi + titre + deux lignes » ; icônes Sparkles, Zap, Rocket ; émojis dans les titres ;
- compteurs qui défilent et statistiques rondes (« +500 voyageurs », « 98 % satisfaits », « 10 ans d'expérience »), bandeau de faux logos, cinq étoiles partout, badges en série (« meilleur prix garanti », « 100 % sécurisé ») ;
- formules creuses (« une expérience unique », « au cœur de », « l'excellence », « laissez-vous », « sublimez », « authentique » à chaque phrase), phrases symétriques en trois temps, tirets cadratins à répétition ;
- apparitions en fondu de chaque bloc au défilement.
À la place : vert basilic, jaune curcuma et crème en aplats, bois sombre, céramique bleue ; typographie de titre avec du caractère ; mises en page variées d'une section à l'autre (pleine largeur, colonnes décalées, texte seul) ; des faits partout (horaires, prix, durées, distances, conditions) ; des preuves vérifiables dans la démo (avis datés avec le détail du séjour ou du cours, notes variées dont des 4/5, réponse de l'hôte) ; animations rares et utiles.

## Ce qu'un vrai site de ce métier doit contenir

- Chaque cours : durée exacte, heure de rendez-vous, nombre maximum de participants, plats cuisinés (avec photo du plat), ce qui est inclus (marché, ingrédients, tablier, livret de recettes), régimes possibles, prix par personne, âge minimum.
- Le point de rendez-vous précis (plan, repère visuel, comment venir à pied depuis le lac Hoàn Kiếm), ce qu'il faut apporter, chaleur et pluie selon la saison.
- La cheffe et l'équipe (personnages fictifs) : parcours, langues parlées, une photo de mains au travail plutôt qu'un portrait posé.
- Conditions : annulation, retard, météo, allergies, enfants, groupes, paiement sur place ou en ligne.
- Cours privés et entreprises : ce qui change, à partir de combien de personnes, délai de réservation.
- Avis datés par cours, notes variées, réponse de la cheffe.
- Bons cadeaux : validité, conditions, comment les utiliser.
- Mentions légales et politique de confidentialité (atelier fictif).

## Qualité

- Textes crédibles et concrets (pas de lorem ipsum) ; l'atelier est fictif : aucune vraie adresse précise, aucun vrai téléphone, e-mail en `@exemple.fr`.
- Tous les boutons font quelque chose ; aucun lien mort.
- Tests Vitest : paramètres d'adresse, places restantes et refus quand c'est complet, liste d'attente (ordre, place libérée), bons cadeaux (code unique, utilisation unique), estimation du cours privé, adaptateur local.
- Fournis un `README.md` : lancer, tester, construire, liste des modules et des offres, comment brancher `remoteAdapter`.
