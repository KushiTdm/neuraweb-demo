# Audit : comment chaque démo présente ses fonctionnalités (10 déc. 2026)

Contexte : demo.neuraweb.fr est la page de démos de NeuraWeb (agence web, PME). Un visiteur (mairie, restaurateur, hôtelier, artisan, coach, commerçant…) répond à un assistant (« Vous êtes… / Vous souhaitez… ») puis ouvre des démos. Objectif : convertir (prise de rendez-vous sur neuraweb.fr/fr/booking?demo=<profil>) et prouver notre savoir-faire technique, pas montrer un portfolio. Contraintes : aucun prix NeuraWeb dans les démos, données fictives, pas de numéro de téléphone NeuraWeb, pas de look « généré par IA » (couleurs flashy, compteurs animés, halos, faux avis 5/5).

Relevé automatique (Chrome, 1440 px et 390 px) sur les 19 démos du catalogue. Aucune n'a de débordement horizontal sur mobile.

## Niveau 1 : démos connectées (dans demo.neuraweb.fr)

Mairie de Néauville, Hôtel Lumen, La Table d'Henri.

- Écran partagé : back-office à gauche, site ou application du client à droite (téléphone simulé), synchronisation en direct (une action d'un côté apparaît de l'autre).
- Bandeau « Environnement de démonstration », bouton « Mode présentation » (scénario automatique), visite guidée **seulement sur la mairie**.
- Ce qui manque : aucune offre nommée (quel pack contient quoi), pas de bouton de rendez-vous qui transmet le profil du visiteur, pas d'explication « ce que ça vous apporte » par fonctionnalité ; l'hôtel et le restaurant n'ont pas de visite guidée. Un visiteur non technique voit un tableau de bord dense sans savoir quoi essayer en premier.

## Niveau 2 : démos modulaires « à la carte » (sites autonomes sur Cloudflare)

Kit (Morel & Fils plombier, Atelier Pétale fleuriste, Studio Ancrage coach), Mây Chiều Homestay, Bếp Nhà atelier de cuisine.

- Bandeau démo + bouton « Modules (n/13) » : le site n'affiche que les fonctionnalités cochées par le visiteur ; les autres se débloquent d'un clic, avec le nom de l'offre (Pack Starter / Business, Option SEO, Intégration IA…), jamais de prix.
- Badge par section (« Module · Vitrine · Pack Starter ») ; sur Mây Chiều et Bếp Nhà, un volet « Sous le capot » explique la technique (stockage, synchronisation, QR, PWA…).
- Bouton « Un de ces services vous plaît ? Prenez rendez-vous » → neuraweb.fr/fr/booking?demo=<profil>.
- Console /gestion qui reçoit en direct les réservations faites sur le site (autre onglet).
- Ce qui manque : le kit n'a pas de « Sous le capot » ; pas de parcours guidé (« essayez ceci, puis regardez la gestion ») ; le lien entre site et /gestion n'est pas évident (il faut ouvrir un deuxième onglet).

## Niveau 3 : sites du portfolio (11 sites hébergés à part)

Maison Éclat (hôtel 5★), Le Jardin d'Or (restaurant), L'Orée (spa), Maison Éclat Nail Studio, OstéoParis, The Box CrossFit, Beyond the Mekong (tour-opérateur), UrbX (mobilité), Minimal Store (e-commerce), Verne Paris (mode), Lumière (bijouterie).

- Sites vitrines soignés (photos, animations), certains avec un vrai back-office (Maison Éclat : admin PWA + push ; espaces d'essai 24 h pour 8 d'entre eux via le catalogue).
- **Aucun** bandeau démo, **aucune** indication des fonctionnalités à essayer, **aucune** offre nommée, **aucun** retour vers le catalogue ou la prise de rendez-vous ; Verne et Lumière n'ont même pas de lien vers neuraweb.fr. Le visiteur qui arrive depuis le catalogue ne sait pas ce qu'il doit regarder, ni que l'admin existe.
- Plusieurs ont encore un look « IA » relevé plus tôt (photos de banque, chiffres de preuve) : à reprendre.

## Questions ouvertes

1. Comment présenter les fonctionnalités à un dirigeant de PME non technique sans transformer la démo en notice ?
2. Faut-il un même « cadre de démo » sur les 19 sites (bandeau, modules, rendez-vous) ou laisser les sites portfolio intacts ?
3. Comment rendre visible le lien site ↔ gestion (la vraie valeur) en une seule vue, y compris sur mobile ?
4. Quel parcours mène le plus sûrement à la prise de rendez-vous ?

## Brainstorm IA (ChatGPT, Gemini, DeepSeek, 2 tours, 10 déc. 2026)

Transcription : `/Users/Dev/ai-search-results/brainstorm/20261210-111219_NeuraWeb_est_une_petite_agence_web_sites_e4902f38.md`.

- **Consensus** : 5–6 démos phares dans l'assistant (mairie, hôtel, restaurant, artisan, commerce/services), les sites portfolio sortis du parcours principal ; démarrer sur le site client en plein écran et guider vers une seule action métier (pas de checklist ni de compteur) ; une notification en direct qui reprend ce que le visiteur vient de saisir, avec « Voir côté gestion » ; bouton de rendez-vous permanent qui transmet démo + profil + action testée, et une phrase d'accueil personnalisée sur la page de réservation.
- **Désaccords** : sites portfolio supprimés de l'assistant (Gemini) ou gardés dans une galerie « Réalisations » avec bandeau minimal (ChatGPT, DeepSeek) ; vue côte à côte gardée en option sur grand écran (ChatGPT) ou retirée (Gemini, DeepSeek) ; panneau explicatif jugé « notice déguisée » par DeepSeek.
- **Ce qui contredit ma proposition** : compteur « 2/4 essayés » rejeté à l'unanimité ; panneau « Ce que montre ce site » à 3–5 fonctionnalités jugé trop long ; bandeau sur les 11 dépôts externes jugé coûteux à maintenir.
