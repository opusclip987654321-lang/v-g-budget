import type { Article } from '@/lib/blog-articles';
import { amountPrice, cost, packPrice } from '@/lib/blog-cost';
import { ingredients, recipes } from '@/lib/catalog';
import { money, shopping, totals, type Entry } from '@/lib/planner';
import { findRecipe, portionCost } from '@/lib/seo';

// Soupe de lentilles corail : la recette du catalogue (lib/catalog.ts, « soupe-lentilles-corail-citron ») et les autres recettes aux lentilles corail, pour 2 personnes.
// Coûts, temps et grammes sont lus dans le catalogue ; la liste de courses de la semaine vient du calcul de l'appli (lib/planner.ts).
// Rien n'est écrit en dur : si une recette change, la construction échoue ici plutôt que d'afficher un texte faux.
const SOUPE = 'soupe-lentilles-corail-citron';
const SEMAINE = [SOUPE, 'courge-lentilles', 'curry-corail'];
const recette = (id: string) => {
  const r = findRecipe(id);
  if (!r) throw new Error(`Recette ${id} absente : revoir /blog/soupe-de-lentilles-corail.`);
  return r;
};
const contient = (id: string, texte: string) => JSON.stringify(recette(id)).includes(texte);
const grammes = (id: string, ing = 'red-lentils') => recette(id).ingredients.find(y => y.id === ing)?.qty ?? 0;
const soupe = recette(SOUPE);
const paquet = ingredients.find(i => i.id === 'red-lentils');
// Le texte dit : paquet de 500 g de lentilles corail.
if (!paquet || paquet.unit !== 'g' || paquet.pack !== 500) throw new Error('Le paquet de lentilles corail ne fait plus 500 g : revoir /blog/soupe-de-lentilles-corail.');
// Le texte de la recette résumée en étapes.
const ETAPES = ['4 minutes', 'Ajouter l’ail et le cumin', '{1000 ml} d’eau', 'cuire 20 minutes à petits bouillons', 'Les lentilles doivent se défaire', 'mixeur plongeant', 'jus de citron', 'paprika', 'il ne doit pas brunir'];
if (!ETAPES.every(t => contient(SOUPE, t))) throw new Error('La soupe de lentilles corail a changé : revoir /blog/soupe-de-lentilles-corail.');
if (!['carrot', 'onion', 'tomato', 'rice', 'lemon'].every(i => grammes(SOUPE, i) > 0)) throw new Error('Les ingrédients de la soupe ont changé : revoir /blog/soupe-de-lentilles-corail.');
if (!contient('courge-lentilles', 'Mixer') || !contient('courge-lentilles', 'curry') || !contient('courge-lentilles', '{700 ml} d’eau')) throw new Error('Le velouté de courge a changé : revoir /blog/soupe-de-lentilles-corail.');
if (!contient('curry-corail', 'lait de coco') || !contient('curry-corail', 'épinards') || !contient('curry-corail', 'Cuire le riz')) throw new Error('Le curry corail a changé : revoir /blog/soupe-de-lentilles-corail.');
if (!contient('harira-pois-chiches', 'pois chiches') || !contient('harira-pois-chiches', 'citron')) throw new Error('La harira a changé : revoir /blog/soupe-de-lentilles-corail.');

const parPersonne = grammes(SOUPE) / 2;
const soupesParPaquet = Math.floor(paquet.pack / grammes(SOUPE));
// Le texte dit : un paquet fait 3 soupes pour 2.
if (soupesParPaquet !== 3) throw new Error('Un paquet ne fait plus 3 soupes pour 2 : revoir /blog/soupe-de-lentilles-corail.');
const avecCorail = recipes.filter(r => r.ingredients.some(x => x.id === 'red-lentils'));

// 3 dîners de la même semaine, pour 2, avec un seul paquet de lentilles corail.
const jour = (k: number) => `2026-12-${String(15 + k).padStart(2, '0')}`;
const entrees: Entry[] = SEMAINE.map((id, k) => ({ id: `corail-${id}`, recipeId: id, date: jour(k), servings: 2, cooked: false, locked: false }));
const liste = shopping(entrees, [], {}, recipes, ingredients).filter(i => i.packages > 0);
const t = totals(liste);
const achat = money(t.purchase);
const utilise = money(t.used);
const corailSemaine = SEMAINE.reduce((s, id) => s + grammes(id), 0);
if (corailSemaine > paquet.pack || liste.find(i => i.id === 'red-lentils')?.packages !== 1) throw new Error('Les 3 dîners ne tiennent plus dans un paquet : revoir /blog/soupe-de-lentilles-corail.');

const tableau = SEMAINE
  .map(id => recette(id))
  .map(r => `| [${r.title}](/recettes/${r.id}) | ${grammes(r.id) / 2} g | ${r.minutes} min | ${cost(r.id)} |`)
  .join('\n');

export default {
  slug: 'soupe-de-lentilles-corail',
  title: 'Soupe de lentilles corail : la recette facile et son prix par portion',
  seoTitle: `Soupe de lentilles corail facile : ${cost(SOUPE)} la portion`,
  description: `Soupe de lentilles corail facile pour 2, à la carotte, à la tomate et au citron : ${cost(SOUPE)} la portion, la quantité par personne et deux variantes.`,
  lead: `Une soupe de lentilles corail se prépare dans une seule casserole : oignon, carottes, tomates et lentilles cuisent 20 minutes dans un litre d’eau, puis on mixe et on ajoute du citron. Pour 2, elle revient à ${cost(SOUPE)} la portion en ingrédients.`,
  category: 'Recettes',
  keywords: ['soupe de lentilles corail', 'soupe lentilles corail facile', 'soupe lentilles corail carotte', 'soupe de lentilles corail pas chère', 'soupe de lentilles turque', 'combien de lentilles corail par personne', 'faut-il mixer la soupe de lentilles corail'],
  date: '2026-12-15',
  coverAlt: 'Soupe de lentilles corail dans un bol, avec un bocal de lentilles corail, un citron et des carottes',
  body: `
@essentiel
- **Une soupe-repas** pour 2 : lentilles corail, carottes, tomates, un peu de riz, puis citron.
- **${cost(SOUPE)} la portion** en ingrédients, ${soupe.minutes} min en tout.
- **${parPersonne} g de lentilles corail** par personne pour un dîner : un paquet de ${paquet.pack} g fait ${soupesParPaquet} soupes pour 2.
- **Pas de trempage** : les lentilles corail cuisent directement dans la soupe.

@chiffres ${cost(SOUPE)} | la portion, ingrédients compris ; ${parPersonne} g | de lentilles corail par personne ; 2 fois | par semaine, légumes secs (Manger Bouger)

## Comment faire une soupe de lentilles corail facile ?

@recette soupe-lentilles-corail-citron | Notre soupe de lentilles corail du soir : carottes, tomates, cumin et une poignée de riz pour un vrai dîner, avec du citron et un filet d’huile au paprika.

Les étapes, pour 2 :

- **Faire revenir** l’oignon et les carottes en dés 4 minutes dans un peu d’huile, puis l’ail et le cumin 1 minute.
- **Ajouter** les tomates, les lentilles et le riz rincés, 1 litre d’eau et le sel.
- **Cuire 20 minutes** à petits bouillons, à moitié couvert : les lentilles doivent se défaire.
- **Mixer**, puis ajouter le jus de citron et le poivre.
- **Servir** avec un filet d’huile chauffée 1 minute, puis mélangée au paprika hors du feu : il ne doit pas brunir.

Inutile de faire tremper les lentilles corail : la recette les rince simplement avant la cuisson, comme pour notre [dahl de lentilles corail](/blog/dahl-lentilles-corail).

@cta-court Indiquez votre budget : VégéBudget compose vos dîners de la semaine, calcule la liste de courses et retire ce que vous avez déjà dans « Mon placard ».

## Combien coûte une soupe de lentilles corail par personne ?

Les lentilles corail coûtent ${packPrice('red-lentils')}. Les ${parPersonne} g d’une portion reviennent à ${amountPrice('red-lentils', parPersonne)} ; avec les carottes, les tomates, le riz, le citron et les épices, la portion monte à ${cost(SOUPE)}. Coût estimé des ingrédients, prix relevés le 7 octobre 2026 sur carrefour.fr, marques distributeur, hors promotions.

| Recette (pour 2) | Lentilles par personne | Temps | Coût par portion |
|---|---|---|---|
${tableau}

**Exemple pour une semaine à 2**, calculé comme le fait VégéBudget :

- **3 dîners** : la soupe au citron, le velouté de courge et le curry corail.
- **${corailSemaine} g de lentilles corail** : un seul paquet de ${paquet.pack} g suffit.
- **${achat} de courses** en partant d’un placard vide, huile, sel et épices compris.
- **${utilise} réellement utilisés** : le reste des paquets entamés attend d’autres dîners.

L’écart vient des paquets entiers. Notez ces restes dans « Mon placard » : l’appli les déduit de votre prochaine liste de courses.

## Combien de lentilles corail par personne pour une soupe ?

Pour une soupe qui fait tout le dîner, comptez ${parPersonne} g de lentilles corail sèches par personne, comme dans notre recette. Le velouté de courge en prend ${grammes('courge-lentilles') / 2} g, parce que la courge épaissit déjà la soupe.

> Les légumes secs, dont les lentilles, sont à mettre au menu au moins 2 fois par semaine, recommande Manger Bouger. Une soupe de lentilles en compte pour une.

## C’est quoi la soupe de lentilles turque (mercimek) ?

![Soupe de lentilles corail au citron](/images/recettes/soupe-lentilles-corail-citron.jpg "La soupe de lentilles corail, servie avec un quartier de citron et un filet d’huile au paprika.")

Notre recette s’inspire de la mercimek çorbası, la soupe de lentilles corail turque : une soupe mixée, relevée au cumin, avec du citron. Le filet d’huile se prépare à part : 1 minute sur feu doux, puis le paprika hors du feu.

## Quelles variantes pour la soupe de lentilles corail ?

@recette courge-lentilles | La version douce : la courge cuit 20 minutes avec les lentilles et un peu de curry, puis on mixe.

@recette curry-corail | La version épaisse au lait de coco : les lentilles mijotent avec les tomates et les épinards, à servir sur du riz.

Pour une soupe non mixée, la [harira aux pois chiches](/recettes/harira-pois-chiches) mélange lentilles, pois chiches et petites pâtes. Plus d’idées dans nos [recettes de lentilles pas chères](/blog/recettes-lentilles-pas-cheres) ; ${avecCorail.length} de nos [recettes sans viande](/recettes) contiennent des lentilles corail.

## Combien de temps se garde une soupe de lentilles corail ?

- **Au réfrigérateur** : 48 heures au plus pour un plat fait maison, selon le ministère de l’Agriculture.
- **Au congélateur** : le ministère cite les soupes parmi les préparations qui se congèlent. Congelez-la une fois refroidie, en portions d’un dîner datées.
- **Au réchauffage** : la soupe épaissit en refroidissant ; ajoutez un peu d’eau.

Tous les conseils de conservation sont dans notre article sur la [soupe maison pas chère](/blog/soupe-maison-pas-chere).

@recettes harira-pois-chiches, minestrone-haricots, soupe-petits-pois

@cta Préparez vos dîners de la semaine selon votre budget
`,
  faq: [
    ['Que mettre dans une soupe de lentilles corail ?', 'Notre recette réunit oignon, carottes, tomates, lentilles corail et un peu de riz, relevés à l’ail et au cumin. On ajoute du citron après avoir mixé, et un filet d’huile au paprika au service.'],
    ['Faut-il mixer la soupe de lentilles corail ?', 'Notre recette la passe au mixeur plongeant, pour lisser les carottes et le riz. Les lentilles corail, elles, se défont déjà pendant les 20 minutes de cuisson.'],
    ['Combien de lentilles corail par personne pour une soupe ?', `Pour une soupe qui fait tout le dîner, comptez ${parPersonne} g de lentilles corail sèches par personne. Un paquet de ${paquet.pack} g fait ${soupesParPaquet} soupes pour 2.`],
    ['Combien coûte une soupe de lentilles corail ?', `Notre soupe de lentilles corail à la tomate et au citron revient à ${cost(SOUPE)} la portion, coût estimé des ingrédients avec les prix relevés le 7 octobre 2026 sur carrefour.fr, marques distributeur.`],
    ['Peut-on congeler une soupe de lentilles corail ?', 'Oui. Le ministère de l’Agriculture cite les soupes parmi les préparations qui se congèlent. Congelez-la une fois refroidie, en portions datées, et ne la recongelez pas après décongélation.'],
  ],
  sources: [
    ['Les légumes secs aux petits oignons, infographie (Ademe)', 'https://librairie.ademe.fr/cadic/7383/infographie-legumes-secs-202209.pdf'],
    ['Augmenter les légumes secs (Manger Bouger, Santé publique France)', 'https://www.mangerbouger.fr/l-essentiel/les-recommandations-sur-l-alimentation-l-activite-physique-et-la-sedentarite/augmenter/augmenter-les-legumes-secs'],
    ['Cuisiner fait maison : comment éviter les intoxications alimentaires (ministère de l’Agriculture)', 'https://agriculture.gouv.fr/cuisiner-fait-maison-comment-eviter-les-intoxications-alimentaires'],
    ['Les bonnes pratiques de la congélation (ministère de l’Agriculture)', 'https://agriculture.gouv.fr/les-bonnes-pratiques-de-la-congelation'],
  ],
} satisfies Article;
