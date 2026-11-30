import type { Article } from '@/lib/blog-articles';
import { amountPrice, cost, packPrice } from '@/lib/blog-cost';
import { ingredients } from '@/lib/catalog';
import { findFoyer, foyerPath, menuFoyer } from '@/lib/menu-foyer';
import { money } from '@/lib/planner';
import { findRecipe, portionCost } from '@/lib/seo';

// Repas pas cher pour une personne : coût d'une portion (recette pour 1) et quantités pour 1, calculés avec
// les prix et les quantités du catalogue (lib/catalog.ts). Le menu de 5 dîners pour 1 est celui de la page
// /menu-vegetarien-semaine/1-personne (lib/menu-foyer.ts). Rien n'est écrit en dur.
const recette = (id: string) => {
  const r = findRecipe(id);
  if (!r) throw new Error(`Recette ${id} absente : revoir /blog/repas-pas-cher-une-personne.`);
  return r;
};
const ing = (id: string) => {
  const i = ingredients.find(x => x.id === id);
  if (!i) throw new Error(`${id} absent du catalogue : revoir /blog/repas-pas-cher-une-personne.`);
  return i;
};
// Quantité d'un ingrédient pour une portion (les recettes du catalogue sont écrites pour 2).
const pourUn = (recipeId: string, ingredientId: string) => {
  const x = recette(recipeId).ingredients.find(v => v.id === ingredientId);
  if (!x) throw new Error(`${ingredientId} absent de ${recipeId} : revoir /blog/repas-pas-cher-une-personne.`);
  return x.qty / 2;
};

const CARTES = ['riz-saute', 'semoule-pois', 'epinards-pois-chiches', 'pates-brocoli', 'tartines-haricots'];
const couts = CARTES.map(id => portionCost(recette(id)));
const moins = money(Math.min(...couts));
const plus = money(Math.max(...couts));

// Une boîte de pois chiches pour 3 dîners en solo.
const boite = ing('chickpeas').pack;
const pc = { epinards: pourUn('epinards-pois-chiches', 'chickpeas'), brocoli: pourUn('pates-brocoli', 'chickpeas'), semoule: pourUn('semoule-pois', 'chickpeas') };
const pcTotal = pc.epinards + pc.brocoli + pc.semoule;
if (pcTotal > boite) throw new Error('Les 3 dîners aux pois chiches dépassent une boîte : revoir /blog/repas-pas-cher-une-personne.');
// Le sachet de petits pois surgelés : 3 dîners pour 1.
const pp = { riz: pourUn('riz-saute', 'peas'), soupe: pourUn('soupe-petits-pois', 'peas'), semoule: pourUn('semoule-pois', 'peas') };
const ppTotal = pp.riz + pp.soupe + pp.semoule;
if (ppTotal >= ing('peas').pack) throw new Error('Les 3 dîners aux petits pois finissent le sachet : revoir /blog/repas-pas-cher-une-personne.');

// Le menu de la semaine pour 1 personne, placard vide.
const foyer = findFoyer('1-personne');
if (!foyer) throw new Error('Foyer 1 personne absent : revoir /blog/repas-pas-cher-une-personne.');
const menu = menuFoyer(foyer);
if (menu.diners.length !== 5 || menu.achat <= menu.utilise) throw new Error('Le menu pour 1 a changé : revoir /blog/repas-pas-cher-une-personne.');
const lienMenu = foyerPath(foyer);

export default {
  slug: 'repas-pas-cher-une-personne',
  title: 'Repas pas cher pour une personne : 5 dîners sans viande, sans rien jeter',
  seoTitle: `Repas pas cher pour une personne : 5 dîners dès ${moins}`,
  description: `Repas pas cher pour une personne : 5 idées de dîners sans viande de ${moins} à ${plus} la portion, et comment finir boîtes et sachets quand on cuisine seul.`,
  lead: `Un repas pas cher pour une personne revient de ${moins} à ${plus} d’ingrédients la portion avec les dîners sans viande ci-dessous. Quand on cuisine seul, le vrai coût, ce sont les boîtes et les sachets entamés : voici comment les finir.`,
  category: 'Budget',
  keywords: ['repas pas cher pour une personne', 'idée repas pour 1 personne', 'cuisiner pour une personne seule', 'dîner pour 1 personne', 'recette pour une personne pas chère', 'faire les courses pour une personne', 'que manger seul le soir'],
  date: '2026-11-30',
  coverAlt: 'Repas pas cher pour une personne : une assiette de riz aux petits pois, une boîte de pois chiches à moitié pleine et une boîte de congélation',
  body: `
@essentiel
- 5 dîners pour une personne, de ${moins} à ${plus} d’ingrédients la portion.
- Le piège en solo : les paquets entiers, pas le prix de la recette.
- Une boîte de pois chiches suffit pour 3 dîners ; les surgelés se prennent à la quantité du soir.
- Restes : 48 heures au plus au réfrigérateur, sinon au congélateur le jour même.

@chiffres ${moins} | la portion la moins chère ; ${money(menu.utilise)} | d’ingrédients pour 5 dîners ; 48 h | pour finir un reste, au plus

## Que manger seul le soir ? 5 idées de repas pas cher pour une personne

Cinq dîners de notre catalogue. Les recettes sont écrites pour 2 : divisez les quantités par deux, ou cuisinez tout et gardez la seconde portion.

@recette riz-saute | Riz, petits pois surgelés, carottes et oignon dans une seule poêle. Prenez ${pourUn('riz-saute', 'rice')} g de riz cru pour vous seul.

@recette semoule-pois | Semoule, petits pois et pois chiches au cumin. Une portion prend ${pc.semoule} g de pois chiches : le reste de la boîte sert aux deux dîners suivants.

@recette epinards-pois-chiches | Épinards surgelés et pois chiches sur du riz. Vous ne sortez du sachet que les épinards du soir.

@cta-court Quand on vit seul, le plus dur est de finir les paquets : VégéBudget prépare vos dîners pour 1 personne selon votre budget et ce qui reste dans vos placards, avec la liste de courses chiffrée.

@recette pates-brocoli | Pâtes, brocoli surgelé, citron et ${pc.brocoli} g de pois chiches pour vous seul.

@recette tartines-haricots | Haricots blancs écrasés au citron sur du pain grillé, prêts en ${recette('tartines-haricots').minutes} min.

## Combien coûte un repas fait maison pour une personne ?

| Dîner pour 1 | La portion |
|---|---|
| [Riz sauté aux petits pois](/recettes/riz-saute) | ${cost('riz-saute')} |
| [Semoule aux petits pois](/recettes/semoule-pois) | ${cost('semoule-pois')} |
| [Épinards et pois chiches](/recettes/epinards-pois-chiches) | ${cost('epinards-pois-chiches')} |
| [Pâtes au brocoli](/recettes/pates-brocoli) | ${cost('pates-brocoli')} |
| [Tartines aux haricots blancs](/recettes/tartines-haricots) | ${cost('tartines-haricots')} |

Coût estimé des ingrédients utilisés : prix relevés le 7 octobre 2026 sur carrefour.fr, marques distributeur, hors promotions.

En caisse, c’est autre chose. Notre [menu de la semaine pour 1 personne](${lienMenu}) utilise ${money(menu.utilise)} d’ingrédients pour 5 dîners, mais les courses montent à ${money(menu.achat)} si le placard est vide, car chaque produit s’achète en paquet entier. Ce reste n’est pas perdu s’il sert la semaine suivante.

## Comment cuisiner pour une personne seule sans gaspiller ?

- **Pensez en boîte, pas en recette** : une boîte de pois chiches (${packPrice('chickpeas')} égouttés) fait 3 dîners pour une personne.
- **Préférez les surgelés** : petits pois, épinards, brocoli se prennent à la quantité du soir.
- **Misez sur les féculents secs** : riz, pâtes et semoule se gardent longtemps au placard.
- **Cuisinez pour 2, mangez pour 1** : la seconde portion fait le dîner du surlendemain ou part au congélateur.

Vous êtes deux ? Lisez plutôt nos [repas pas chers pour 2](/blog/repas-pas-cher-pour-2).

## Que faire d’une demi-boîte de pois chiches ?

Une fois la boîte ouverte, versez le reste dans une boîte fermée, au réfrigérateur, et finissez-la en trois soirs rapprochés :

| Soir | Dîner | Pois chiches pour 1 |
|---|---|---|
| 1 | Épinards et pois chiches | ${pc.epinards} g |
| 2 | Pâtes au brocoli | ${pc.brocoli} g |
| 3 | Semoule aux petits pois | ${pc.semoule} g |

Total : ${pcTotal} g sur ${boite} g égouttés. Si les trois soirs s’étalent, congelez le reste des pois chiches dès le premier. Pour d’autres idées, voyez nos [recettes de pois chiches](/blog/recettes-pois-chiches).

Même logique pour les petits pois : riz sauté, soupe et semoule n’en prennent que ${ppTotal} g pour une personne, soit ${amountPrice('peas', ppTotal)}. Le reste du sachet (${packPrice('peas')}) attend au congélateur.

## Comment congeler une portion quand on vit seul ?

![Soupe de petits pois servie avec des tartines de pain grillé](/images/recettes/soupe-petits-pois.jpg "La soupe de petits pois : une portion ce soir, une au congélateur.")

- **Refroidissez vite** : moins de 2 heures à température ambiante, puis au frais.
- **Une boîte par portion**, avec la date dessus.
- **Décongelez au réfrigérateur** la veille, et ne recongelez jamais, rappelle le ministère de l’Agriculture.

Soupes, mijotés et chili se congèlent bien. Notre article [que peut-on congeler](/blog/que-peut-on-congeler) donne les durées.

## Comment faire les courses pour une personne ?

Choisissez vos dîners avant d’aller au magasin, en enchaînant ceux qui partagent une boîte ou un sachet. Faites d’abord le tour du placard : nos [idées pour les restes](/blog/que-faire-avec-des-restes) aident à finir ce qui traîne.

VégéBudget le fait pour vous : indiquez 1 personne, votre budget et ce que vous avez déjà. Il prépare les dîners de la semaine, la liste de courses et son montant estimé. La première semaine est gratuite, sans compte ni carte bancaire.

## D’autres idées de dîner pour 1 personne, à cuisiner pour deux soirs

@recettes mijote-lentilles, minestrone-haricots, chili-haricots

@cta Préparez vos dîners pour une personne selon votre budget
`,
  faq: [
    ['Quel est le repas le moins cher pour une personne ?', `Dans notre sélection, le moins cher revient à ${moins} la portion d’ingrédients, avec des prix relevés le 7 octobre 2026 sur carrefour.fr (marques distributeur, hors promotions). Le riz, les pâtes, la semoule, les légumes secs et les surgelés font les dîners les moins chers.`],
    ['Combien de temps garder des restes au réfrigérateur ?', 'Le ministère de l’Agriculture conseille de manger les restes de plats faits maison le plus vite possible, en 48 heures au plus, après moins de 2 heures à température ambiante. Au-delà, congelez-les le jour même.'],
    ['Faut-il diviser une recette ou cuisiner pour 2 et congeler ?', 'Les deux marchent. Divisez par deux les plats rapides (riz sauté, pâtes) et cuisinez pour 2 les soupes et les mijotés : la seconde portion se mange le surlendemain ou se congèle.'],
    ['Combien coûtent les courses d’une semaine de dîners pour une personne ?', `Pour notre menu de 5 dîners pour 1, les ingrédients utilisés coûtent ${money(menu.utilise)}, mais les courses atteignent ${money(menu.achat)} avec un placard vide, car on achète des paquets entiers. Le reste sert les semaines suivantes.`],
  ],
  sources: [
    ['Cuisiner fait maison : comment éviter les intoxications alimentaires (ministère de l’Agriculture)', 'https://agriculture.gouv.fr/cuisiner-fait-maison-comment-eviter-les-intoxications-alimentaires'],
    ['Les bonnes pratiques de la congélation (ministère de l’Agriculture)', 'https://agriculture.gouv.fr/les-bonnes-pratiques-de-la-congelation'],
    ['Pourquoi ne faut-il pas recongeler un produit décongelé ? (ministère de l’Agriculture)', 'https://agriculture.gouv.fr/pourquoi-ne-faut-il-pas-recongeler-un-produit-decongele'],
  ],
} satisfies Article;
