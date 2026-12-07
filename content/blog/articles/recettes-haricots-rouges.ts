import type { Article } from '@/lib/blog-articles';
import { cost, kiloPrice, packPrice } from '@/lib/blog-cost';
import { ingredients, recipes } from '@/lib/catalog';
import { money, shopping, totals, type Entry } from '@/lib/planner';
import { findRecipe, portionCost } from '@/lib/seo';

// Recettes de haricots rouges en boîte : les recettes du catalogue (lib/catalog.ts) avec l'ingrédient « kidney », pour 2 personnes.
// Coûts, temps et grammes sont lus dans le catalogue ; la liste de courses des 3 dîners vient du calcul de l'appli (lib/planner.ts).
// Rien n'est écrit en dur : si une recette change, la construction échoue ici plutôt que d'afficher un texte faux.
const ROUGES = ['chili-haricots', 'wrap-haricots', 'salade-riz-haricots'];
const recette = (id: string) => {
  const r = findRecipe(id);
  if (!r) throw new Error(`Recette ${id} absente : revoir /blog/recettes-haricots-rouges.`);
  return r;
};
const avecRouges = recipes.filter(r => r.ingredients.some(x => x.id === 'kidney')).map(r => r.id);
if (avecRouges.length !== ROUGES.length || !ROUGES.every(id => avecRouges.includes(id))) throw new Error('Les recettes aux haricots rouges du catalogue ont changé : revoir /blog/recettes-haricots-rouges.');
const grammes = (id: string, ing: string) => recette(id).ingredients.find(y => y.id === ing)?.qty ?? 0;
const boite = ingredients.find(i => i.id === 'kidney');
if (!boite || boite.unit !== 'g') throw new Error('Haricots rouges absents du catalogue : revoir /blog/recettes-haricots-rouges.');
// Le texte dit : une boîte de 255 g égouttés, 250 g par dîner pour 2, donc une boîte par dîner ; du maïs dans les 3 recettes.
if (boite.pack !== 255) throw new Error('La boîte de haricots rouges ne fait plus 255 g : revoir /blog/recettes-haricots-rouges.');
if (!ROUGES.every(id => grammes(id, 'kidney') === 250)) throw new Error('Les recettes n’utilisent plus 250 g de haricots rouges : revoir /blog/recettes-haricots-rouges.');
if (!ROUGES.every(id => grammes(id, 'corn') > 0)) throw new Error('Le maïs n’est plus dans les 3 recettes : revoir /blog/recettes-haricots-rouges.');
// Le texte dit : le chili et la salade se préparent à l'avance ; la salade se garde 2 jours au frais.
for (const id of ['chili-haricots', 'salade-riz-haricots']) if (!recette(id).tags.includes('À préparer en avance')) throw new Error(`${id} n’est plus « à préparer en avance » : revoir /blog/recettes-haricots-rouges.`);
if (!JSON.stringify(recette('salade-riz-haricots')).includes('2 jours')) throw new Error('La durée de conservation de la salade a changé : revoir /blog/recettes-haricots-rouges.');
// Le texte dit : le chili et la salade rincent les haricots, les wraps les égouttent.
if (!JSON.stringify(recette('chili-haricots')).includes('rincer les haricots') || !JSON.stringify(recette('salade-riz-haricots')).includes('rincer et égoutter les haricots')) throw new Error('Le rinçage des haricots a changé : revoir /blog/recettes-haricots-rouges.');

const parPortion = ROUGES.map(id => portionCost(recette(id)));
const moinsCher = money(Math.min(...parPortion));
const plusCher = money(Math.max(...parPortion));
const minutes = ROUGES.map(id => recette(id).minutes);
const rapide = Math.min(...minutes);
const lent = Math.max(...minutes);
// Le texte dit : les wraps sont les plus rapides ; le chili mijote 15 min.
if (recette('wrap-haricots').minutes !== rapide || minutes.filter(m => m === rapide).length !== 1) throw new Error('Les wraps ne sont plus les plus rapides : revoir /blog/recettes-haricots-rouges.');
if (!JSON.stringify(recette('chili-haricots')).includes('mijoter 15 minutes')) throw new Error('Le temps de mijotage du chili a changé : revoir /blog/recettes-haricots-rouges.');
const lundi = (k: number) => `2026-12-${String(8 + k).padStart(2, '0')}`;
const entrees: Entry[] = ROUGES.map((id, k) => ({ id: `rouges-${id}`, recipeId: id, date: lundi(k), servings: 2, cooked: false, locked: false }));
const liste = shopping(entrees, [], {}, recipes, ingredients).filter(i => i.packages > 0);
const t = totals(liste);
const achat = money(t.purchase);
const utilise = money(t.used);
const nbBoites = liste.find(i => i.id === 'kidney')?.packages;
if (nbBoites !== 3) throw new Error('La liste de courses ne compte plus 3 boîtes de haricots rouges : revoir /blog/recettes-haricots-rouges.');
const maisBoites = liste.find(i => i.id === 'corn')?.packages ?? 0;
const maisGrammes = ROUGES.reduce((s, id) => s + grammes(id, 'corn'), 0);

const tableau = ROUGES.map(id => `| [${recette(id).title}](/recettes/${id}) | ${recette(id).minutes} min | ${cost(id)} |`).join('\n');

export default {
  slug: 'recettes-haricots-rouges',
  title: 'Recettes de haricots rouges en boîte : 3 dîners pas chers, une boîte par soir',
  seoTitle: 'Recette haricots rouges en boîte : 3 dîners pas chers',
  description: 'Recettes de haricots rouges en boîte : chili doux, wraps et salade de riz. Coût par portion, liste de courses des 3 dîners et faut-il les rincer ?',
  lead: `Nos 3 recettes de haricots rouges en boîte coûtent de ${moinsCher} à ${plusCher} la portion : un chili doux, des wraps et une salade de riz. Chacune demande une boîte de haricots déjà cuits (${packPrice('kidney')}) pour 2 personnes.`,
  category: 'Recettes',
  keywords: ['recette haricots rouges en boîte', 'recettes haricots rouges pas chères', 'que faire avec des haricots rouges en boîte', 'faut-il rincer les haricots rouges en conserve', 'haricots rouges recette végétarienne', 'chili végétarien haricots rouges', 'haricots rouges crus toxiques'],
  date: '2026-12-07',
  coverAlt: 'Recette de haricots rouges en boîte : une boîte ouverte, une casserole de chili aux haricots rouges et au maïs, et un bol de salade de riz',
  body: `
@essentiel
- **3 dîners aux haricots rouges**, de ${moinsCher} à ${plusCher} la portion.
- **Une boîte de 255 g** fait un dîner pour 2 dans chaque recette.
- **En boîte, ils sont déjà cuits** : on les égoutte, souvent on les rince, puis on les réchauffe.
- **Du maïs dans les 3** : achetez-le en même temps.

@chiffres ${packPrice('kidney')} | la boîte de haricots rouges ; ${rapide} à ${lent} min | par recette ; 2 fois | par semaine, conseil Manger Bouger

## Quelles recettes faire avec des haricots rouges en boîte ?

@recette chili-haricots | Un chili végétarien : les haricots rouges mijotent 15 min avec la tomate, le poivron, le maïs, le cumin et le paprika. À servir sur du riz. Il se prépare à l’avance.

@recette wrap-haricots | Une garniture chaude de haricots, de maïs et de tomate, roulée dans une tortilla avec du yaourt de soja. La plus rapide des trois.

@recette salade-riz-haricots | Du riz froid, des haricots, du maïs et des carottes râpées, relevés au citron et au paprika. Elle se garde 2 jours au frais : pratique pour le déjeuner du lendemain.

@cta-court Des haricots rouges deux ou trois soirs dans la semaine ? VégéBudget prépare vos dîners sans viande selon votre budget, tient compte de ce qui reste dans vos placards et met tout sur une seule liste de courses.

## Combien coûte une recette de haricots rouges ?

| Recette | Temps | Coût par portion |
|---|---|---|
${tableau}

Coût estimé des ingrédients, prix relevés le 7 octobre 2026 sur carrefour.fr, marques distributeur, hors promotions. Les haricots eux-mêmes reviennent à ${kiloPrice('kidney')} égouttés.

**Et les 3 dîners dans la même semaine ?** Pour 2 personnes, la liste de courses compte ${nbBoites} boîtes de haricots, ${maisBoites} boîtes de maïs pour les ${maisGrammes} g des recettes, du riz, des tomates concassées et des tortillas. Montant estimé : ${achat} en partant d’un placard vide, huile, sel et épices compris. Les quantités réellement utilisées valent ${utilise} : le reste des paquets peut servir à d’autres repas. Pour comparer les boîtes en magasin, regardez le [prix au kilo](/blog/comparer-prix-au-kilo) du poids égoutté.

## Faut-il rincer les haricots rouges en conserve ?

![Chili doux aux haricots rouges servi avec du riz](/images/recettes/chili-haricots.jpg "Le chili doux : une boîte de haricots rouges pour 2.")

Dans nos recettes, on les égoutte toujours. Pour le chili et la salade, on les rince aussi : versez-les dans une passoire, passez-les sous l’eau froide, puis égouttez.

Ils sont déjà cuits : quelques minutes dans la sauce suffisent pour les réchauffer, et ils se mangent froids dans une salade.

## Haricots rouges crus : en boîte ou secs, que faut-il savoir ?

Les haricots rouges crus ou mal cuits contiennent une lectine qui rend malade, rappelle Santé Canada. **En boîte, le problème ne se pose pas** : ils ont été assez chauffés pendant la fabrication.

> Avec des haricots rouges secs : au moins 5 h de trempage, on jette l’eau, puis au moins 10 min à gros bouillons, selon Santé Canada. Pas de mijoteuse, qui ne chauffe pas assez. Tous les temps sont dans notre article sur la [cuisson des légumes secs](/blog/cuisson-legumes-secs).

## Haricots rouges en recette végétarienne : remplacent-ils la viande ?

Ce sont des légumes secs, comme les lentilles et les pois chiches. Manger Bouger conseille d’en manger au moins 2 fois par semaine. Dans un chili, ils prennent la place de la viande hachée : d’autres idées dans notre article pour [remplacer la viande sans dépenser plus](/blog/remplacer-la-viande-pas-cher).

Il vous reste aussi une boîte de haricots blancs ? Retrouvez nos [recettes de haricots blancs en conserve](/blog/recettes-haricots-blancs).

@recettes poelee-blanche, minestrone-haricots, curry-courge-haricots

@cta Organisez les dîners de la semaine selon votre budget
`,
  faq: [
    ['Faut-il rincer les haricots rouges en conserve ?', 'Dans nos recettes, on les égoutte toujours, et on les rince pour le chili et la salade : passez-les sous l’eau froide dans une passoire, puis égouttez.'],
    ['Les haricots rouges en boîte se mangent-ils froids ?', 'Oui, ils sont déjà cuits : après les avoir rincés et égouttés, vous pouvez les mettre directement dans une salade, comme notre salade de riz aux haricots rouges et au maïs.'],
    ['Les haricots rouges crus sont-ils toxiques ?', 'Crus ou mal cuits, ils contiennent une lectine qui rend malade. Santé Canada conseille, pour les secs, au moins 5 h de trempage, de jeter l’eau, puis au moins 10 min à gros bouillons. Les haricots en boîte sont déjà cuits.'],
    ['Combien de haricots rouges par personne ?', 'Dans nos recettes, 125 g de haricots égouttés par personne, soit 250 g pour 2 : presque une boîte de 255 g.'],
    ['Quelle est la recette de haricots rouges la moins chère ?', `Dans notre catalogue, les 3 recettes sont proches : de ${moinsCher} à ${plusCher} la portion, coût estimé des ingrédients avec les prix relevés le 7 octobre 2026 sur carrefour.fr.`],
  ],
  sources: [
    ['Les lectines dans les légumineuses sèches (Santé Canada)', 'https://www.canada.ca/fr/sante-canada/services/aliments-nutrition/salubrite-aliments/contaminants-chimiques/toxines-naturelles/lectines-legumineuses.html'],
    ['Augmenter les légumes secs (Manger Bouger, Santé publique France)', 'https://www.mangerbouger.fr/l-essentiel/les-recommandations-sur-l-alimentation-l-activite-physique-et-la-sedentarite/augmenter/augmenter-les-legumes-secs'],
  ],
} satisfies Article;
