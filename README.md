# NeuraWeb Connected Suite — démo web + mobile connectée

Maquette interactive haute fidélité illustrant le savoir-faire NeuraWeb : pour **3 métiers**
(collectivité, restaurant, hôtel), un **back-office** et une **expérience client** partageant
le **même état** pour démontrer une **synchronisation temps réel**.

L'accueil propose aussi un **assistant de choix** (« Vous êtes… / Vous souhaitez… », facultatif)
qui recommande les démos et les offres utiles, et un **catalogue** des sites de démonstration du
portfolio (hébergés sur Cloudflare). Sur ceux qui ont un espace de gestion, le visiteur peut créer
un **espace d'essai** : une copie temporaire (24 h) du site et de sa gestion.

La surface client dépend du métier (voir [docs/USER_STORIES.md](docs/USER_STORIES.md)) :
- **Collectivité** → **site de la mairie** (`BrowserFrame`) et, en option, application citoyenne
  (`PhoneFrame`), commutables dans le hub.
- **Restaurant / Hôtel** → **site web** client (`BrowserFrame`) : on ne télécharge pas une app
  pour un seul resto/hôtel. L'établissement, lui, dispose du back-office (valider/refuser, gérer).

> 🧪 **Données fictives, fonctionnalités simulées** dans le navigateur (store Zustand). L'IA est
> simulée (réponses scriptées + latence), aucun appel externe payant. Seules trois parties passent
> par un serveur :
> - `POST /api/lead` — formulaire « Discuter de votre projet » → table `demo_leads` (Supabase
>   NeuraWeb) + e-mail Resend + notification de l'app mobile ;
> - `/api/wizard/{challenge,profile,event}` — réponses de l'assistant, **sans nom ni e-mail**,
>   table `demo_profiles` (migration `project/supabase/migrations/0045`), effacées après 90 jours
>   sans rendez-vous ; la référence (`dp_…`) suit le visiteur vers `neuraweb.fr/fr/booking?demo=`
>   et le formulaire de contact, et le profil arrive dans l'e-mail interne ;
> - espaces d'essai — fonction Supabase `portfolio` (projet portfolio, `POST /instances`) : copie
>   des données d'un modèle, effacée par pg_cron au bout de 24 h. Rien n'est créé chez Cloudflare.
>
> Variables (Vercel `neuraweb-demo`) : `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` (projet
> NeuraWeb), `RESEND_API_KEY`, `FROM_EMAIL`, `TO_EMAIL` ; facultatif `DEMO_SECURITY_SECRET` (sinon
> dérivé de la clé de service).

## Lancer

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # build de production (Turbopack)
npm run start      # sert le build
npm run lint       # ESLint
npm run typecheck  # tsc --noEmit
```

## Déploiement — sous-domaine Vercel (`demo.neuraweb.fr`)

La démo se déploie comme un **projet Vercel distinct** du site principal (`neuraweb.fr`),
servi sur le sous-domaine `demo.neuraweb.fr`.

1. **Nouveau projet Vercel** pointant sur ce dossier (`appMobile/`). Si le repo est un monorepo,
   régler *Settings → Build & Development → Root Directory* = `appMobile`. Build `next build`
   (Turbopack par défaut), variables d'environnement ci-dessus (sans elles, le formulaire et
   l'assistant répondent mais n'enregistrent rien).
2. **Domaine** : *Settings → Domains → Add* `demo.neuraweb.fr`.
3. **DNS** (chez le registrar de `neuraweb.fr`) : ajouter `CNAME  demo  →  cname.vercel-dns.com`
   (valeur exacte affichée par Vercel). L'apex `neuraweb.fr` reste sur le projet principal —
   aucun conflit, le sous-domaine est indépendant. SSL auto-provisionné par Vercel.
4. **Côté site principal** : l'URL est centralisée dans `project/lib/site-config.ts`
   (`DEMO_URL = 'https://demo.neuraweb.fr'`), consommée par `project/components/demo-cta.tsx`
   et le header. Changer de sous-domaine = modifier cette seule constante.

> Le middleware `proxy.ts` et la redirection `www→apex` du site principal ne s'appliquent qu'à
> l'hôte `neuraweb.fr` : ils n'affectent pas `demo.neuraweb.fr`.

## Stack (2026)

- **Next.js 16** (App Router, **Turbopack** par défaut) · **React 19** · **TypeScript**
- **Tailwind CSS v4** (moteur Oxide, thème CSS-first dans `app/globals.css`)
- **Zustand v5** (`persist` + `localStorage`) — store partagé = cœur de la synchro
- **motion** (Framer Motion v12) · **lucide-react** · composants shadcn-style écrits à la main
- **PWA** : manifest + service worker minimal (`public/sw.js`), installable

## Architecture

```
/                          Accueil : assistant de choix (#guide), démos connectées, catalogue
/demo                      Page stub « fonctionnalité de démonstration »
/c/collectivite            Hub Collectivité (back-office + site de la mairie ou application)
/c/collectivite/admin      Back-office mairie seul
/c/collectivite/site       Site de la mairie seul
/c/collectivite/app        Application citoyenne seule
/r/restaurant…             idem Restaurant (KDS + app client)
/h/hotel…                  idem Hôtel (réception + app voyageur)
```

- **`lib/store.ts`** — store Zustand unique : toutes les actions de synchro + le « Mode présentation ».
- **`lib/mocks.ts`** — `makeSeed()` régénère un jeu de données frais (et au reset).
- **`components/`** — transverses (`SplitView`, `PhoneFrame`, `DemoLink`, `DemoBanner`,
  `AssistantWidget`, `NotificationBell`/`LiveToast`, `ActivityFeed`, `presentation-mode`…).
- **`components/verticals/<v>/{admin,app}.tsx`** — back-office + app de chaque métier ;
  Collectivité ajoute `site.tsx` (site de la mairie) et `hub.tsx` (barre d'options, scénarios,
  visite guidée, avant / après).
- **`lib/catalog.ts`** — secteurs, besoins, démos et offres de l'assistant (aucun prix). Sert aussi
  de **liste blanche** côté serveur : un identifiant absent d'ici est refusé par les API.
- **`components/wizard/`** — assistant (`demo-wizard.tsx`), choix de commune (`commune-picker.tsx`,
  API Géo), catalogue et espaces d'essai (`lib/instances.ts`).
- **`lib/security.ts`** (serveur) · **`lib/pow.ts`** · **`lib/secure-fetch.ts`** (client) — voir
  « Sécurité » ci-dessous.
- **`lib/commune.ts` / `lib/commune-store.ts`** — profil de la commune (taille, style, données
  réelles de l'API Géo et de l'annuaire Service-Public), accords « Mairie d'Arras », « au Havre ».

### Collectivité : lien personnalisé

`/c/collectivite?commune=<code INSEE>` reprend le nom, la population, le département, le centre
de la carte, l'adresse et les horaires de la vraie mairie (API Géo + annuaire Service-Public, sans
clé). Paramètres facultatifs : `taille=village|bourg|ville`, `style=patrimoine|nature|moderne`,
`vue=site|app`. Le domaine affiché reste fictif (`maquette-<commune>.neuraweb.fr`) et la maquette
est marquée « non officielle ».

## Sécurité (assistant, formulaire, espaces d'essai)

- Origine vérifiée (`demo.neuraweb.fr`, localhost en dev), `Sec-Fetch-Site`, en-tête `X-Demo: 1`,
  robots déclarés refusés, JSON seulement, taille du corps limitée, champs leurres (pot de miel).
- **Preuve de travail** : défi signé HMAC (`GET /api/wizard/challenge?scope=profile|lead`), lié à
  l'IP, à usage unique, âge minimal 1,2 s et maximal 15 min, difficulté qui monte avec la charge.
  Le client compte le délai minimal **à la réception du défi** (un démarrage à froid peut retarder
  la réponse de plusieurs secondes).
- Limites par IP en mémoire et en base (`demo_rate_hit`), plafonds globaux, liste blanche des
  valeurs, nettoyage des textes ; événements dans `demo_security_events` (IP hachée, sel du jour).
- Espaces d'essai : mêmes principes côté fonction `portfolio` (3 par heure et 6 par jour et par IP,
  40 par heure au total, 60 copies ouvertes au plus, 20 par modèle).

## La démonstration « connectée »

Dans chaque hub, agissez sur le **téléphone** → l'action remonte **instantanément** dans le
back-office (et inversement), avec changements de statut, badges « Nouveau », notifications et
toasts simulés. Scénarios bidirectionnels par métier :

| Métier | Client → Back-office | Back-office → Client |
|---|---|---|
| Collectivité | signalement, réservation salle, démarche (site ou app) | publication (alerte, actu, délibération) sur le site et l'app, assignation/statut + notif |
| Restaurant | commande (en attente), réservation table (site web) | **accepter/refuser** + avancement → suivi client + code |
| Hôtel | réservation (demande), check-in, demande service (site web) | **valider/refuser** résa + avancement service → notif voyageur |

Le bouton **« Mode présentation »** (barre du hub) joue un scénario automatiquement, mains-libres.

## Règle d'or : aucun lien mort

Tout élément cliquable aboutit. À défaut de page réelle, `<DemoLink>` redirige vers
`/demo?feature=…&from=…` (page stub soignée). Le bandeau **« Réinitialiser la démo »** remet les
mocks d'origine.

## Identité

Palette NeuraWeb (`app/globals.css`) : navy `#070F26`/`#0E1B3D`, sky `#5DB8F0`, cyan `#22D3EE`,
coral `#FF7A59`, lime `#C5F277`. Back-offices en **sombre**, apps mobiles en **clair**. Accents
secondaires : Collectivité = indigo, Restaurant = amber, Hôtel = teal.

<!-- deploiement:auto -->
## Déploiement (mis à jour le 01/12/2026)

- **Hébergeur : Vercel**, relié au dépôt GitHub `KushiTdm/neuraweb-demo` (branche `main`).
- URL : https://demo.neuraweb.fr (projet Vercel distinct de neuraweb.fr)
- **Déployer = commit + `git push` sur `main`** : Vercel rebuild tout seul. Pas de déploiement par CLI.
- Sécurité des dépendances : `CHECK_ONLY=1 ONLY='<dossier>' ./fix-vulnerabilites.sh` depuis `Projets Dev/` (seuils dans `scripts/security-floors.cjs`, failles de la veille Supabase).
