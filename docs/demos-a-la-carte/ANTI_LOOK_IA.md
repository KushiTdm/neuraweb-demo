# Reconnaître et retirer le « look généré par IA »

Un prospect qui devine qu'un site sort d'un générateur conclut que l'agence n'apporte rien. Chaque démo doit pouvoir passer pour le site soigné d'un vrai commerce. Ce guide liste les signes, la façon de les détecter et ce qu'on met à la place.

## 1. Les signes

### Visuel
| Signe | Pourquoi ça trahit | À la place |
|---|---|---|
| Dégradés violet → indigo → rose, néon, lueurs | palette par défaut des générateurs | 2-3 couleurs tirées du métier (ardoise, kraft, terracotta…) en aplats |
| Texte en dégradé dans le titre (« votre **avenir** ») | tic n° 1 des landing pages générées | un mot en italique ou en graisse, ou rien |
| Verre dépoli partout, taches floues en fond | décor sans rapport avec le métier | fonds unis, papier, photo du lieu |
| Hero « pastille + titre + 2 boutons + 3 chiffres » | gabarit identique sur des milliers de sites | une photo du vrai travail, une phrase concrète, un seul appel |
| Grilles « icône dans un carré arrondi + titre + 2 lignes » répétées | remplissage sans information | listes de prestations avec durée, prix, conditions |
| Icônes Sparkles, Zap, Rocket, émojis dans les titres | signature visuelle des IA | pictogrammes du métier ou aucun |
| Tout apparaît en fondu au défilement | effet par défaut | animations rares, utiles (un panier qui se remplit) |
| Même rayon d'angle, même ombre, même espacement partout | aucune hiérarchie | rythme varié : sections pleine largeur, colonnes, texte seul |
| Police Inter seule, titres géants en gras | choix par défaut | une typographie de titre avec du caractère, choisie pour le métier |

### Preuves creuses
| Signe | À la place |
|---|---|
| Compteurs qui défilent (« +500 clients », « 98 % satisfaits », « 15 ans d'expérience ») | des preuves vérifiables : réalisations avec lieu et date, avis datés avec la prestation |
| Bandeau « Ils nous font confiance » avec logos | rien, ou un vrai partenaire nommé (marqué fictif en démo) |
| Cinq étoiles sur chaque avis, prénoms de banque (« Marie D., cliente satisfaite ») | notes variées (des 4/5), un détail concret par avis, une réponse du gérant |
| Badges en série : « Devis gratuit sous 24 h », « 100 % sécurisé », « Satisfait ou remboursé » | une seule promesse tenable, écrite en phrase (« rappel dans la journée ouvrée ») |

### Texte
| Signe | À la place |
|---|---|
| « Révolutionnez », « Sublimez votre… », « Une expérience unique », « au cœur de », « l'excellence », « passion » | des faits : ce qu'on fait, où, quand, combien, avec quoi |
| Phrases en trois temps symétriques, tirets cadratins à répétition | phrases simples et inégales, comme un artisan qui écrit lui-même |
| Lorem ipsum, « John Doe », 01 23 45 67 89 | contenus complets et crédibles ; coordonnées fictives marquées comme telles (`@exemple.fr`) |
| Textes génériques interchangeables d'un métier à l'autre | vocabulaire du métier (« dégât des eaux », « bouquet rond », « carnet de 10 ») |

### Ressources
| Signe | À la place |
|---|---|
| Photos Unsplash / Pexels reconnaissables, mains qui tapent sur un portable | images générées avec image-gen, cohérentes entre elles (§ 3) |
| Polices et scripts chargés depuis des CDN | polices auto-hébergées, rien d'externe |

## 2. Détection

1. **Automatique** : `node "Projets Dev/scripts/LookIA/audit-look-ia.mjs" <dossier>` repère les motifs ci-dessus dans le code (fichier et ligne) et donne un score : au-dessus de 15 le site « fait IA », de 7 à 15 quelques tics. Mesures du 10 déc. 2026 : Artisan Pro 36, Carro Expert 23, demo.neuraweb.fr 37, Lumière 5.
2. **Relecture** (le script ne voit pas tout) : regarder la page d'accueil 5 secondes et se demander « ce site pourrait-il appartenir à un autre métier en changeant le nom ? ». Si oui, il est générique.
3. **Test du concret** : chaque section doit contenir au moins un fait vérifiable (un horaire, un prix, un lieu, un délai, une condition). Une section sans fait est supprimée ou réécrite.
4. **Test des images** : les mettre côte à côte. Si elles n'ont pas la même lumière ni le même étalonnage, ou si on reconnaît une photo de banque, refaire.

## 3. Images cohérentes (image-gen)

- Une **direction photo** par démo, écrite une fois et recopiée en tête de chaque prompt : lieu, heure et lumière, focale et profondeur de champ, étalonnage, matières, palette, grain. Exemple fleuriste : « small Parisian florist workshop, soft north-facing window light late morning, 50mm, shallow depth of field, muted natural grading, kraft paper, zinc buckets, eucalyptus green and powder pink accents, fine film grain ».
- Générer d'abord l'image principale, la valider, puis la passer en `reference_images` pour les suivantes (même lieu, même lumière).
- Pas de texte, pas de logo, pas de visage net reconnaissable ; des mains et des gestes du métier plutôt que des portraits posés.
- WebP, ≤ 200 Ko, dimensions adaptées à l'usage.

## 4. Où c'est appliqué

- Kit à la carte (`demo-a-la-carte`) : consignes données à l'agent constructeur, contrôle par le script avant mise en ligne.
- Prompts AI Studio : section « Direction artistique et anti-look IA » dans les deux prompts ; les images sont générées par nous avec image-gen, pas par AI Studio.
- demo.neuraweb.fr : nettoyage des icônes Sparkles, émojis décoratifs, dégradés indigo et texte en dégradé.
- Artisan Pro et Carro Expert : sites AI Studio d'origine (photos de banque, faux logos, coordonnées bouche-trou). Retirés du catalogue de l'assistant le 10 déc. 2026 (la variante Starter du kit « artisan » les remplace) ; à reprendre avant toute mise en avant. Lumière (score 5) reste comme exemple vitrine.
