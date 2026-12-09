# Chaque démo face à un vrai site du métier (10 déc. 2026)

But : qu'un prospect se dise « c'est exactement ce qu'il me faut, et ils savent le faire ». Une démo convainc si elle **ressemble au vrai site d'un vrai commerce** (contenus concrets, conditions, preuves vérifiables) et si elle **montre une fonctionnalité qui travaille** (une demande qui arrive dans la gestion, un message qui part tout seul).

Score « look IA » : `node "Projets Dev/scripts/LookIA/audit-look-ia.mjs" <dossier>` (> 15 = à reprendre ; voir `ANTI_LOOK_IA.md`).

## 1. Nouvelles démos

### Kit à la carte · Morel & Fils (plombier-chauffagiste)
- **Ce qu'un vrai site d'artisan doit avoir** : numéro d'urgence visible dès l'ouverture ; zone d'intervention (communes, frais de déplacement) ; tarifs indicatifs (déplacement, heure, forfaits courants : débouchage, remplacement de chauffe-eau) ; délai de rappel tenable ; assurances et qualifications (décennale, RGE, marquées fictives) ; réalisations avant/après avec ville, date et problème résolu ; avis datés avec la prestation ; FAQ (urgence nuit et week-end, devis, paiement, garantie) ; mentions légales et SIRET fictifs.
- **Ce qui convertit** : bouton d'appel d'urgence ; devis guidé en 4 étapes avec fourchette expliquée ; créneau de passage réservable ; suivi de chantier dans l'espace client.
- **Ce qui prouve notre savoir-faire** : la demande arrive en direct dans la gestion ; la frise des relances automatiques (devis non signé à J+3) ; « Ce que voit Google » avec les vraies mesures.

### Kit à la carte · Atelier Pétale (fleuriste)
- **Vrai site** : horaires et fermetures (jours fériés, fête des mères) ; retrait et livraison (zones, frais, créneaux, délai de commande) ; fleurs de saison ; pages deuil, mariage, entreprise ; abonnement hebdomadaire ; conseils d'entretien ; conditions de vente ; avis.
- **Convertit** : bouquet composé en direct avec prix ; commande en retrait ou livraison sur créneau ; bon cadeau immédiat ; carte de fidélité.
- **Prouve** : stock qui baisse, commande qui apparaît dans la gestion, notification « vos fleurs sont prêtes ».

### Kit à la carte · Studio Ancrage (coach / yoga)
- **Vrai site** : la personne et sa méthode ; diplômes (fictifs) ; planning lisible ; tarifs (séance, carnets, abonnement) ; cours d'essai ; règles d'annulation ; lieu, accès, vestiaires ; FAQ (niveau, matériel, contre-indications).
- **Convertit** : réservation d'un cours en 2 gestes ; liste d'attente ; carnet décompté ; rappel la veille.
- **Prouve** : places restantes en direct, liste d'attente qui se libère, notification installable.

### Mây Chiều Homestay (AI Studio n° 1)
- **Vrai site** : chaque chambre (surface, lits, vue, équipements, prix par saison) ; inclus / non inclus (chauffage, eau chaude) ; arrivée tardive ; venir depuis l'aéroport ; acompte, annulation, déclaration de séjour ; hôtes et langues ; adresses autour ; avis avec réponse de l'hôte.
- **Convertit** : disponibilités et prix en direct, demande de réservation directe, extras, messageries locales.
- **Prouve** : gestion en direct, synchronisation avec les plateformes montrée, guide du séjour hors ligne.

### Bếp Nhà, cours de cuisine (AI Studio n° 2)
- **Vrai site** : chaque cours (durée, heure de rendez-vous, plats, inclus, régimes, âge minimum, prix) ; point de rendez-vous précis ; météo et saison ; cheffe et langues ; annulation, retard, allergies ; groupes et entreprises ; bons cadeaux (validité).
- **Convertit** : places restantes, liste d'attente, bon cadeau en PDF, demande de groupe avec estimation.
- **Prouve** : QR de présence lu à la caméra dans la gestion, place libérée proposée automatiquement.

## 2. Démos existantes du catalogue

| Démo | Score | Ce qui trahit | Ce qu'un vrai site aurait en plus | Priorité |
|---|---|---|---|---|
| The Box CrossFit | 30 | photos de banque, coordonnées bouche-trou | tarifs et abonnements, planning réel par jour, coachs avec diplômes, règles d'essai | haute |
| Minimal Store | 25 | photos de banque, émojis, 5 étoiles, apparitions | livraison et retours chiffrés, guide des tailles, mentions de vente | haute |
| Le Jardin d'Or | 23 | photos de banque, formules creuses, 5 étoiles | carte datée avec allergènes, horaires de service, privatisation, menus du jour | haute |
| Maison Éclat | 21 | formules creuses, verre dépoli, apparitions | conditions (acompte, annulation), accès, ce qui est inclus | moyenne |
| OstéoParis | 19 | photos de banque, formules creuses, lueurs | tarifs et remboursement mutuelle, déroulé d'une séance, contre-indications | haute |
| L'Orée (spa) | 15 | photos de banque, formules creuses | carte des soins avec durée et prix, conditions (retard, annulation), bons cadeaux | moyenne |
| Éclat Nails | 12 | lueurs, formules creuses | tarifs par prestation, durée, entretien | basse |
| Verne Paris | 9 | formules creuses | délais de confection, retouches | basse |
| Kallpa | 9 | lueurs | — | basse |
| Beyond the Mekong | 5 | — | — | — |
| Lumière | 5 | polices externes | livraison, gravure, garanties | basse |
| UrbX | 2 | — | — | — |

Méthode pour chaque démo à reprendre :
1. remplacer les photos de banque par des images générées (image-gen), avec une direction photo commune à la démo ;
2. réécrire les formules creuses en faits (prix, durées, conditions) ;
3. retirer lueurs, verre dépoli, apparitions et étoiles systématiques ;
4. ajouter les pages « conditions » et « accès » d'un vrai commerce ;
5. relancer le script : objectif ≤ 6.

Volume d'images estimé : 6 à 10 par démo à reprendre, soit 40 à 60 images. Le générateur produit environ 15 images par heure et par compte, en partageant le navigateur avec les autres tâches : ce travail se fait démo par démo, à la suite du kit.
