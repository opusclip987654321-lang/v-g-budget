import type { Article } from '@/lib/blog-articles';
import { cost } from '@/lib/blog-cost';
import { ingredients, recipes } from '@/lib/catalog';
import { money, shopping, totals, type Entry } from '@/lib/planner';
import { findRecipe, portionCost } from '@/lib/seo';

// Dîner entre amis végétarien pas cher : plats du catalogue (lib/catalog.ts) qui se préparent la veille,
// chiffrés pour 6 personnes avec le calcul de la liste de courses de l'appli (lib/planner.ts, shopping).
// Rien n'est écrit en dur : si une recette change, la construction échoue ici plutôt que d'afficher un texte faux.
const recette = (id: string) => {
  const r = findRecipe(id);
  if (!r) throw new Error(`Recette ${id} absente : revoir /blog/diner-entre-amis-vegetarien.`);
  return r;
};
const PERSONNES = 6;
const samedi = `2026-12-${7 + 5}`;
// Plats chauds présentés pour recevoir : tous doivent rester « À préparer en avance » dans le catalogue.
const PLATS = ['hachis-lentilles', 'chili-haricots', 'curry-courge-haricots', 'falafels-four'];
const SALADE = 'coleslaw-pois-chiches';
for (const id of [...PLATS, SALADE]) if (!recette(id).tags.includes('À préparer en avance')) throw new Error(`${id} n’est plus « à préparer en avance » : revoir /blog/diner-entre-amis-vegetarien.`);
// Le texte dit : le hachis se prépare la veille et se réchauffe environ 20 minutes au four.
const hachis = JSON.stringify(recette('hachis-lentilles'));
if (!hachis.includes('la veille') || !hachis.includes('20 minutes')) throw new Error('Le conseil du hachis a changé : revoir /blog/diner-entre-amis-vegetarien.');
// Le texte dit : les falafels cuits se réchauffent 5 minutes au four ; le coleslaw se garde 2 jours, croûtons ajoutés au dernier moment.
const falafels = JSON.stringify(recette('falafels-four'));
if (!falafels.includes('5 minutes au four')) throw new Error('Le conseil des falafels a changé : revoir /blog/diner-entre-amis-vegetarien.');
const coleslaw = JSON.stringify(recette(SALADE));
if (!coleslaw.includes('2 jours') || !coleslaw.includes('croûtons')) throw new Error('Le conseil du coleslaw a changé : revoir /blog/diner-entre-amis-vegetarien.');
// Le texte dit : les fiches sont écrites pour 2 portions, et l'appli va jusqu'à 8 personnes.
const pour = (id: string) => {
  const entries: Entry[] = [{ id: `amis-${id}`, recipeId: id, date: samedi, servings: PERSONNES, cooked: false, locked: false }];
  const t = totals(shopping(entries, [], {}, recipes, ingredients).filter(i => i.packages > 0));
  return { utilise: t.used, achat: t.purchase };
};
const lignes = PLATS.map(id => ({ id, titre: recette(id).title, ...pour(id) }));
const utiliseMin = money(Math.min(...lignes.map(l => l.utilise)));
const utiliseMax = money(Math.max(...lignes.map(l => l.utilise)));
const achatMin = money(Math.min(...lignes.map(l => l.achat)));
const achatMax = money(Math.max(...lignes.map(l => l.achat)));
const portionMin = money(Math.min(...PLATS.map(id => portionCost(recette(id)))));
const moinsCher = lignes.reduce((a, b) => (b.utilise < a.utilise ? b : a));
if (moinsCher.id !== 'hachis-lentilles') throw new Error('Le plat le moins cher pour 6 a changé : revoir /blog/diner-entre-amis-vegetarien.');

export default {
  slug: 'diner-entre-amis-vegetarien',
  title: 'Dîner entre amis végétarien pas cher : 4 plats à préparer la veille pour 6',
  seoTitle: 'Dîner entre amis végétarien pas cher : 4 plats pour 6',
  description: `Dîner entre amis végétarien pas cher : 4 plats à préparer la veille, de ${utiliseMin} à ${utiliseMax} d’ingrédients pour 6, les quantités et la conservation.`,
  lead: `Pour un dîner entre amis végétarien pas cher, choisissez un grand plat qui se prépare la veille : hachis de lentilles, chili, curry ou falafels. Pour 6 personnes, comptez de ${utiliseMin} à ${utiliseMax} d’ingrédients pour le plat, et de ${achatMin} à ${achatMax} de courses en partant d’un placard vide.`,
  category: 'Recettes',
  keywords: ['dîner entre amis végétarien pas cher', 'repas entre amis pas cher', 'repas végétarien pour 6 personnes', 'plat végétarien à préparer la veille', 'menu végétarien pour recevoir', 'quantité par personne repas'],
  date: '2026-12-06',
  coverAlt: 'Dîner entre amis végétarien pas cher : un grand plat à partager au centre d’une table dressée pour six',
  body: `
@essentiel
- **Un seul grand plat**, cuisiné la veille et réchauffé : vous profitez de vos invités.
- **Pour 6 personnes**, prenez 3 fois les quantités des fiches, prévues pour 2.
- **Le moins cher** : le hachis parmentier de lentilles, ${money(moinsCher.utilise)} d’ingrédients pour 6.
- **Au réfrigérateur** moins de 2 heures après la cuisson, et à manger dans les 48 heures.

@chiffres ${portionMin} | la portion la moins chère ; ${achatMin} | de courses au minimum, pour 6 ; 48 h | au réfrigérateur, au plus

## Quel plat végétarien préparer la veille pour recevoir ?

Pour un repas entre amis pas cher, choisissez un plat qui se réchauffe bien et se pose au centre de la table. Ces quatre recettes du site se cuisinent la veille : le soir venu, il ne reste qu’à réchauffer.

@recette hachis-lentilles | Des lentilles à la tomate sous une purée. Préparé la veille, il se réchauffe environ 20 minutes au four.

@recette chili-haricots | Haricots rouges, maïs et tomates en conserve : une grande marmite, et le riz à cuire le soir même.

@cta-court Indiquez ${PERSONNES} personnes dans VégéBudget : les quantités de chaque recette et la liste de courses s’ajustent, en paquets entiers, en tenant compte de ce que vous avez déjà.

@recette curry-courge-haricots | Un curry doux au lait de coco, à faire quand la courge est de saison. Il se réchauffe à feu doux.

@recette falafels-four | Des boulettes de pois chiches cuites au four, servies sur de la semoule avec une sauce au yaourt. Cuites la veille, elles se réchauffent 5 minutes au four.

## Combien coûte un dîner entre amis végétarien pour 6 personnes ?

| Plat pour ${PERSONNES} | Ingrédients utilisés | Courses, placard vide |
|---|---|---|
${lignes.map(l => `| ${l.titre} | ${money(l.utilise)} | ${money(l.achat)} |`).join('\n')}

Les courses coûtent plus que les ingrédients utilisés, car on achète des paquets entiers : le reste servira pour d’autres repas. Coût estimé des ingrédients : prix relevés le 7 octobre 2026 sur carrefour.fr, marques distributeur, hors promotions.

![Hachis parmentier de lentilles dans un plat](/images/recettes/hachis-lentilles.jpg "Le hachis de lentilles : le plus économique des quatre pour 6.")

## Quelle quantité prévoir par personne ?

Les fiches recettes de VégéBudget sont écrites pour 2 portions. Pour recevoir :

| Invités | Quantités de la fiche |
|---|---|
| 6 personnes | × 3 |
| 8 personnes | × 4 |
| 10 personnes | × 5 |

Dans l’appli VégéBudget, le réglage « Nombre de personnes » recalcule les quantités jusqu’à 8 personnes. Au-delà, préparez deux plats plutôt qu’un très grand.

## Quel menu végétarien servir pour recevoir ?

Autour du plat principal, une salade froide préparée à l’avance complète le repas sans travail de dernière minute.

@recette ${SALADE} | Du chou, des carottes râpées et des pois chiches, avec une sauce au yaourt et au citron. Elle se garde 2 jours au frais : ajoutez les croûtons au dernier moment.

Pour l’apéritif et le dessert, faites simple : des crudités en bâtonnets, puis des fruits de saison. Voir nos [fruits et légumes de décembre](/blog/fruits-legumes-decembre).

## Comment conserver et réchauffer un plat préparé la veille ?

- **Refroidir vite** : au réfrigérateur moins de 2 heures après la cuisson, dans une boîte ou un plat fermé.
- **48 heures au plus** : le ministère de l’Agriculture conseille de manger les plats faits maison dans ce délai.
- **Bien réchauffer** : au four pour le hachis et les falafels, à feu doux pour le chili et le curry.
- **Les restes** : ce qui ne sera pas mangé dans les 48 heures part au congélateur. Voir [les aliments que l’on peut congeler](/blog/que-peut-on-congeler).

Pour cuisiner plusieurs plats d’un coup, lisez aussi notre article sur le [batch cooking pas cher](/blog/batch-cooking-pas-cher), et nos idées pour [remplacer la viande sans dépenser plus](/blog/remplacer-la-viande-pas-cher).

D’autres plats à partager, qui se préparent aussi à l’avance :

@recettes mijote-lentilles, couscous-legumes, minestrone-haricots

@cta Préparez vos menus en fonction de votre budget
`,
  faq: [
    ['Quel plat végétarien préparer pour 6 personnes ?', `Un plat qui se prépare la veille et se réchauffe : hachis parmentier de lentilles (${cost('hachis-lentilles')} la portion en ingrédients), chili aux haricots rouges (${cost('chili-haricots')}) ou curry de courge et de haricots blancs (${cost('curry-courge-haricots')}).`],
    ['Combien coûte un repas entre amis végétarien pour 6 ?', `Pour le plat principal, de ${utiliseMin} à ${utiliseMax} d’ingrédients avec les recettes de VégéBudget. En partant d’un placard vide, les courses vont de ${achatMin} à ${achatMax}, car on achète des paquets entiers.`],
    ['Combien de temps peut-on garder un plat cuisiné la veille au réfrigérateur ?', 'Le ministère de l’Agriculture conseille de mettre un plat fait maison au réfrigérateur moins de 2 heures après la cuisson et de le manger en 48 heures au plus.'],
    ['Quel menu végétarien pour recevoir sans trop dépenser ?', 'Un grand plat préparé la veille (hachis de lentilles, chili ou curry), une salade de chou et de pois chiches faite à l’avance, des crudités en bâtonnets à l’apéritif et des fruits de saison au dessert.'],
    ['Comment calculer les quantités pour 10 personnes ?', 'Prenez 5 fois les quantités d’une fiche prévue pour 2 portions. Pour autant d’invités, deux plats différents sont plus faciles à cuire qu’une seule très grande marmite.'],
  ],
  sources: [
    ['Cuisiner fait maison : comment éviter les intoxications alimentaires (ministère de l’Agriculture)', 'https://agriculture.gouv.fr/cuisiner-fait-maison-comment-eviter-les-intoxications-alimentaires'],
  ],
} satisfies Article;
