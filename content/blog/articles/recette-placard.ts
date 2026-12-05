import type { Article } from '@/lib/blog-articles';
import { cost, kiloPrice } from '@/lib/blog-cost';
import { ingredients, recipes } from '@/lib/catalog';
import { money, shopping, totals, type Entry } from '@/lib/planner';
import { findRecipe, portionCost } from '@/lib/seo';

// Recette avec ce qu'on a dans le placard : 5 dîners du catalogue (lib/catalog.ts) faits presque
// entièrement avec des produits qui se gardent (placard, congélateur, oignon, ail).
// Coûts, temps et produits frais lus dans le catalogue et dans le calcul de la liste de courses
// de l'appli (lib/planner.ts, shopping) : rien n'est écrit en dur. Si une recette change,
// la construction échoue ici plutôt que d'afficher un texte faux.
const recette = (id: string) => {
  const r = findRecipe(id);
  if (!r) throw new Error(`Recette ${id} absente : revoir /blog/recette-placard.`);
  return r;
};
// Produits qui se gardent des semaines : placard, congélateur, oignon et ail.
const GARDE = new Set(['rice', 'pasta', 'couscous', 'oats', 'flour', 'noodles', 'red-lentils', 'green-lentils', 'chickpeas', 'kidney', 'white-beans',
  'tomato', 'coconut', 'corn', 'oil', 'peanut', 'soy-sauce', 'curry', 'cumin', 'paprika', 'salt', 'black-pepper', 'sesame', 'mustard',
  'spinach', 'peas', 'broccoli', 'onion', 'garlic']);
// [recette, produit frais attendu (ou vide)] : le texte des cartes en dépend.
const PLATS: [string, string][] = [['curry-corail', ''], ['epinards-pois-chiches', ''], ['penne-pois-chiches', 'basil'], ['bolognaise-lentilles', 'carrot'], ['chili-haricots', 'pepper']];
for (const [id, frais] of PLATS) {
  const manque = recette(id).ingredients.filter(x => !GARDE.has(x.id)).map(x => x.id).join();
  if (manque !== frais) throw new Error(`${id} : produits frais « ${manque} » au lieu de « ${frais} » : revoir /blog/recette-placard.`);
}
const minutes = (id: string) => recette(id).minutes;
// Le texte dit : tous ces dîners en 30 min au plus.
for (const [id] of PLATS) if (minutes(id) > 30) throw new Error(`${id} dépasse 30 min : revoir /blog/recette-placard.`);
const prix = PLATS.map(([id]) => portionCost(recette(id)));
const moinsCher = money(Math.min(...prix));
const plusCher = money(Math.max(...prix));

// La liste de courses de l'appli quand le placard est plein : seuls les produits frais restent.
const jour = (n: number) => `2026-12-${7 + n}`;
const entries: Entry[] = PLATS.map(([id], n) => ({ id: `placard-${n}`, recipeId: id, date: jour(n), servings: 2, cooked: false, locked: false }));
const stock = [...GARDE].map(id => ({ id, qty: 100000 }));
const reste = shopping(entries, stock, {}, recipes, ingredients).filter(i => i.packages > 0);
const resteTotal = totals(reste).purchase;
const sansStock = totals(shopping(entries, [], {}, recipes, ingredients).filter(i => i.packages > 0)).purchase;
if (reste.map(i => i.id).sort().join() !== ['basil', 'carrot', 'pepper'].join()) throw new Error('Les produits frais à acheter ont changé : revoir /blog/recette-placard.');
// Le texte de la rangée finale dit : une carotte ou un citron en plus.
for (const [id, frais] of [['riz-saute', 'carrot'], ['semoule-pois', 'carrot'], ['pates-brocoli', 'lemon']]) {
  if (recette(id).ingredients.filter(x => !GARDE.has(x.id)).map(x => x.id).join() !== frais) throw new Error(`${id} : produits frais changés : revoir /blog/recette-placard.`);
}
const nomsFrais = reste.map(i => ingredients.find(x => x.id === i.id)!.name.toLowerCase());

export default {
  slug: 'recette-placard',
  title: 'Recette avec ce qu’on a dans le placard : 5 dîners sans viande, presque sans courses',
  seoTitle: 'Recette avec ce qu’on a dans le placard : 5 dîners végé',
  description: `Recette avec ce qu’on a dans le placard : 5 dîners sans viande avec pâtes, riz, lentilles et conserves, de ${moinsCher} à ${plusCher} la portion, en 30 min au plus.`,
  lead: `Une recette avec ce qu’on a dans le placard tient en trois éléments : un féculent (riz, pâtes), une légumineuse (lentilles, pois chiches, haricots en conserve) et des tomates concassées ou des épices. Voici 5 dîners sans viande construits ainsi, de ${moinsCher} à ${plusCher} la portion en ingrédients.`,
  category: 'Budget',
  keywords: ['recette avec ce qu’on a dans le placard', 'recette placard', 'recette fond de placard végétarien', 'que cuisiner avec ce que j’ai dans mes placards', 'quoi manger quand le frigo est vide', 'recettes avec conserves', 'conserve date dépassée', 'DDM conserve'],
  date: '2026-12-05',
  coverAlt: 'Recette avec ce qu’on a dans le placard : une étagère avec des bocaux, des pâtes et des conserves, et une casserole de curry sur la table',
  body: `
@essentiel
- **La formule** : un féculent, une légumineuse, des tomates en conserve ou des épices, et un oignon.
- **2 dîners sans rien de frais, à part un oignon** : le curry de lentilles corail et la poêlée d’épinards aux pois chiches.
- **De ${moinsCher} à ${plusCher} la portion**, en ${Math.max(...PLATS.map(([id]) => minutes(id)))} min au plus.
- **Date dépassée sur une conserve ?** Si c’est une DDM (« à consommer de préférence avant ») et que la boîte est intacte, elle se mange sans risque.

@chiffres ${moinsCher} | la portion la moins chère ; ${money(resteTotal)} | à acheter, placard plein ; ${Math.min(...PLATS.map(([id]) => minutes(id)))} min | pour les plus rapides

## Que cuisiner avec ce qu’on a dans le placard, sans faire de courses ?

Cherchez d’abord un féculent et une légumineuse. Ajoutez une boîte de tomates, du lait de coco ou un légume surgelé, puis une épice. Ces 5 recettes, écrites pour 2 personnes, suivent cette formule. Les deux premières ne demandent rien de frais à part un oignon, les trois suivantes un seul produit frais.

@recette curry-corail | Lentilles corail, riz, tomates concassées, épinards surgelés et lait de coco : rien de frais, à part l’oignon qui se garde des semaines.

@recette epinards-pois-chiches | Une conserve de pois chiches, des épinards surgelés, du cumin et du riz, prêts en ${minutes('epinards-pois-chiches')} min.

@recette penne-pois-chiches | Pâtes, pois chiches et tomates concassées. Le basilic s’ajoute au moment de servir : sans lui, le plat reste complet.

@cta-court Notez ce que vous avez dans « Mon placard » : VégéBudget privilégie les dîners qui coûtent le moins à compléter et ne met sur la liste de courses que ce qui manque.

@recette bolognaise-lentilles | Les lentilles corail cuisent directement dans la sauce tomate. Seul achat en plus : une carotte, râpée dans la sauce.

@recette chili-haricots | Haricots rouges, maïs et tomates en conserve, cumin et paprika, servis sur du riz. Il demande un poivron frais.

## Combien coûte une recette fond de placard végétarienne ?

Comptez de ${moinsCher} à ${plusCher} la portion en ingrédients. Si tout le reste est déjà chez vous, la liste de courses de VégéBudget pour ces 5 dîners à 2 ne garde que les produits frais (${nomsFrais.join(', ')}) : ${money(resteTotal)}. En partant d’un placard vide, les mêmes dîners demandent ${money(sansStock)} de courses.

| Pour 5 dîners à 2 | Courses à faire |
|---|---|
| Placard et congélateur remplis | ${money(resteTotal)} |
| Placard vide | ${money(sansStock)} |

Coût estimé des ingrédients : prix relevés le 7 octobre 2026 sur carrefour.fr, marques distributeur, hors promotions. Les lentilles corail du curry et de la bolognaise coûtent ${kiloPrice('red-lentils')}.

![Curry de lentilles corail et riz dans une assiette](/images/recettes/curry-corail.jpg "Le curry de lentilles corail : le placard, le congélateur et un oignon.")

## Quelles recettes faire avec des conserves et des légumes secs ?

- **Pois chiches** : poêlée aux épinards, pâtes à la tomate, semoule aux légumes. Plus d’idées dans nos [recettes de pois chiches](/blog/recettes-pois-chiches).
- **Lentilles** : curry, bolognaise, soupe. Voir nos [recettes de lentilles pas chères](/blog/recettes-lentilles-pas-cheres).
- **Haricots blancs** : à la tomate, en soupe ou écrasés sur du pain. Voir nos [recettes de haricots blancs en conserve](/blog/recettes-haricots-blancs).
- **Haricots rouges** : chili, [wraps aux haricots et au maïs](/recettes/wrap-haricots) ou salade de riz.

## Quels ingrédients garder dans le placard pour toujours avoir un repas ?

| Rayon | À garder |
|---|---|
| Féculents | riz, pâtes, semoule |
| Légumineuses | lentilles sèches, pois chiches et haricots en conserve |
| Conserves | tomates concassées, lait de coco, maïs |
| Congélateur | épinards, petits pois, brocoli |
| Épices | cumin, curry, paprika |

Le détail des quantités et des prix est dans notre [liste de courses de base pas chère](/blog/liste-courses-de-base). Pour les jours où il reste très peu, voyez aussi [que manger en fin de mois](/blog/que-manger-fin-de-mois).

## Conserve à la date dépassée : peut-on encore la manger ?

Tout dépend de la mention. La DLC (« à consommer jusqu’au ») est une limite impérative : on ne mange pas le produit après. La DDM (« à consommer de préférence avant »), celle des conserves, du riz ou des pâtes, indique seulement jusqu’à quand le produit garde toutes ses qualités.

> Selon la DGCCRF, un produit dont la DDM est dépassée peut être consommé sans risque si son emballage n’a pas été altéré. Il a seulement pu perdre un peu de goût.

D’autres dîners du placard, avec une carotte ou un citron en plus :

@recettes riz-saute, semoule-pois, pates-brocoli

@cta Tenez compte de ce que vous avez déjà
`,
  faq: [
    ['Que manger quand le frigo est vide ?', `Un dîner de placard : un féculent, une légumineuse et des tomates en conserve ou un légume surgelé. Le curry de lentilles corail ou la poêlée d’épinards aux pois chiches ne demandent rien de frais à part un oignon, pour ${cost('curry-corail')} et ${cost('epinards-pois-chiches')} la portion en ingrédients.`],
    ['Quelle recette faire avec des conserves ?', `Un chili de haricots rouges, maïs et tomates en conserve servi sur du riz (${cost('chili-haricots')} la portion en ingrédients), ou des pâtes aux pois chiches et à la tomate (${cost('penne-pois-chiches')} la portion).`],
    ['Peut-on manger une conserve dont la date est dépassée ?', 'Oui, si c’est une DDM (« à consommer de préférence avant ») et que la boîte est intacte : selon la DGCCRF, le produit se mange sans risque mais peut avoir perdu un peu de goût. Une DLC (« à consommer jusqu’au ») ne se dépasse pas.'],
    ['Que faire avec une boîte de pois chiches ?', `Une poêlée aux épinards et au cumin servie sur du riz (${cost('epinards-pois-chiches')} la portion), des pâtes à la tomate ou une semoule aux petits pois et aux carottes.`],
    ['Comment faire un repas complet sans viande avec des conserves ?', 'Associez une légumineuse en conserve (pois chiches, haricots) à un féculent comme le riz ou les pâtes, et ajoutez un légume, même surgelé ou en conserve.'],
  ],
  sources: [
    ['Date limite de consommation et date de durabilité minimale (DGCCRF)', 'https://www.economie.gouv.fr/dgccrf/les-fiches-pratiques-et-les-faq/date-limite-de-consommation-et-date-de-durabilite-minimale'],
    ['DLC et DDM : ce que vous devez savoir (sante.fr)', 'https://www.sante.fr/node/1268413'],
    ['Les indispensables à avoir chez soi pour varier ses repas (Manger Bouger)', 'https://www.mangerbouger.fr/manger-mieux/se-faire-plaisir-en-mangeant-equilibre/manger-equilibre-ca-veut-dire-quoi-et-comment-y-arriver/les-indispensables-a-avoir-chez-soi-pour-varier-ses-repas'],
  ],
} satisfies Article;
