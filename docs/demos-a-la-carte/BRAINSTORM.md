# Brainstorm : des démos de fonctionnalités, pas un portfolio (9 déc. 2026)

## 1. État des lieux

| Démo | Ce qu'on peut vraiment faire | Niveau |
|---|---|---|
| Mairie, La Table d'Henri, Hôtel Lumen (dans demo.neuraweb.fr) | site + back-office + appli synchronisés, scénarios | **Démo de fonctionnalités** |
| L'Orée, Éclat Nails, OstéoParis, Jardin d'Or, Box CrossFit | vrai rendez-vous + admin PWA + espace d'essai 24 h | Site + gestion (rdv-kit) |
| Beyond the Mekong | départs à places limitées | Site + gestion (rdv-kit `tours`) |
| UrbX, Minimal Store | panier, stock, paiement simulé | Site + gestion (rdv-kit `shop`) |
| Maison Éclat | séjour, admin, app client « Mi estancia » | Site + gestion (backend dédié) |
| Verne Paris | composer sa tenue | Site interactif, sans gestion |
| **Hors catalogue** : Artisan Pro (couvreur), Carro Expert (carrossier), Lumière (bijouterie), Homestay Tà Xùa | rien au-delà de la vitrine | **Statique** |

Constats :
1. Les démos rdv-kit montrent toutes **la même chose** (réserver + gérer). Un visiteur qui coche « fidéliser », « automatiser », « assistant », « plusieurs langues », « être visible » ou « être en règle » ne voit **rien** de concret pour ces besoins hors des trois suites.
2. Les sites statiques ne sont pas inutiles : ce sont de bons **exemples de Pack Starter**. Il faut juste le dire (« variante vitrine ») au lieu de les présenter comme des démos de fonctionnalités.
3. Aucun site ne montre **uniquement** ce que le visiteur a choisi : il doit chercher lui-même la fonctionnalité dans un site complet.
4. Le lien entre une fonctionnalité et l'offre qui la contient n'apparaît nulle part dans les démos.

## 2. Matrice besoins × démos (avant)

| Besoin | Démo qui le montre vraiment |
|---|---|
| vitrine, réservation, gestion | partout |
| vente | UrbX, Minimal Store, La Table d'Henri |
| menu | La Table d'Henri, Jardin d'Or |
| information, app | Mairie (+ Lumen pour l'app) |
| fidélité | La Table d'Henri seulement |
| multilingue | L'Orée (FR/EN), Maison Éclat — jamais mis en avant |
| assistant | Mairie, Lumen (scripté) |
| **automatisation** | **aucune** |
| **visibilité (SEO)** | **aucune** (affirmé, jamais montré) |
| **conformité** | OstéoParis (formulaire), Mairie (accessibilité) |
| devis (artisans, traiteurs, événementiel) | **aucune** |
| bons cadeaux, carnets / abonnements, liste d'attente, check-in QR | **aucune** |

Secteurs sans démo de fonctionnalités : artisans et BTP, commerces de proximité (fleuriste, caviste, épicerie), indépendants (coach, formateur), petits hébergements (homestay, guesthouse — cœur de la prospection Vietnam / Thaïlande / Bali), ateliers et expériences (cours de cuisine, ateliers créatifs), professions libérales (avocat, comptable : espace client et documents), associations.

## 3. Principes retenus

1. **Démos à la carte** (`CONTRAT.md`) : un site n'affiche que les modules cochés dans l'assistant (`?m=`), un panneau liste les autres avec cadenas, « Débloquer pour voir », et **le nom de l'offre** qui les contient (lien vers neuraweb.fr, jamais de prix).
2. **Variantes = offres** : chaque démo propose « Variante Starter / Business / Premium » ; l'assistant montre plusieurs variantes côte à côte (« voici votre site en vitrine, avec réservation, avec fidélité »).
3. **Les sites statiques deviennent des exemples Starter** dans le catalogue (Artisan Pro, Carro Expert, Lumière, Tà Xùa), étiquetés « Variante vitrine (Pack Starter) ».
4. **Montrer le savoir-faire** : chaque module porte une pastille « Sous le capot » (chargement à la demande, temps réel, contrainte anti-double réservation, PWA, données structurées, mesures de performance réelles de la visite).
5. **Profilage** : les modules débloqués sont transmis dans le lien de rendez-vous (`&modules=`) et ajoutés au profil (à brancher, voir § 5).

## 4. Nouvelles démos

| Démo | Qui la fait | Secteurs couverts | Besoins nouveaux montrés |
|---|---|---|---|
| **Kit à la carte** — Morel & Fils (plombier), Atelier Pétale (fleuriste), Studio Ancrage (coach) | agent (ce dépôt : `BRIEF_KIT_A_LA_CARTE.md`) | autre, commerce, sport | devis, bons cadeaux, fidélité, carnets, liste d'attente, automatisation, SEO en direct, conformité, PWA, temps réel |
| **Homestay en direct** — Mây Chiều, Đà Lạt | AI Studio (`PROMPT_AI_STUDIO_1_HOMESTAY.md`) | hôtel (petits hébergements), tourisme | réservation directe sans commission, 5 langues + devises, extras, messageries locales, guide de séjour hors ligne, synchro iCal montrée |
| **Atelier & expériences** — Bếp Nhà, cours de cuisine à Hanoï | AI Studio (`PROMPT_AI_STUDIO_2_ATELIER.md`) | tourisme, autre, restaurant | sessions à places limitées, liste d'attente, groupe privé sur devis, bons cadeaux PDF + QR, check-in par QR caméra, remplissage |

Plus tard (non lancé) : cabinet libéral (espace client + dépôt de documents chiffré), association (adhésions, dons simulés, agenda), restaurant QR à table (commande depuis la table, très demandé en Asie).

## 5. Branchements à faire après génération

- Homestay → API portfolio (mode séjour, comme Maison Éclat) ; Atelier → rdv-kit mode `tours` ; Kit → rdv-kit (créneaux pour le coach, `shop` pour le fleuriste).
- Déploiement Cloudflare Workers (`<slug>.san3neb.workers.dev`), puis ajout au catalogue de demo.neuraweb.fr avec `modules` déclarés et le lien `?m=<besoins>&from=<profil>`.
- Booking : accepter `&modules=` et l'ajouter à l'e-mail interne ; table `demo_profiles` : colonne `modules_unlocked` (migration à écrire) alimentée par un appel `/api/wizard/event` autorisé depuis les origines des démos.
