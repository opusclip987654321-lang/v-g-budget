import type { Article } from '@/lib/blog-articles';
import { amountPrice, cost, kiloPrice } from '@/lib/blog-cost';
import { ingredients, recipes } from '@/lib/catalog';

// Fer végétarien : sources de fer citées par l'Anses, avec les prix du site.
// La portion de chaque aliment vient d'une recette du catalogue (quantités pour 2 personnes, divisées par 2) :
// si la recette change, le tableau suit. Aucune teneur en fer chiffrée : faute de valeur Ciqual lue, on n'en écrit pas.
const portion = (ingredientId: string, recipeId: string) => {
  const r = recipes.find(x => x.id === recipeId);
  const line = r?.ingredients.find(x => x.id === ingredientId);
  if (!line) throw new Error(`${ingredientId} absent de ${recipeId} : revoir /blog/fer-vegetarien.`);
  return line.qty / 2;
};
// [ingrédient, recette de référence, famille de sources de fer citée par l'Anses, libellé]
const SOURCES: [string, string, string, string][] = [
  ['green-lentils', 'salade-lentilles', 'Légumineuses', 'Lentilles vertes (sèches)'],
  ['red-lentils', 'curry-corail', 'Légumineuses', 'Lentilles corail (sèches)'],
  ['kidney', 'chili-haricots', 'Légumineuses', 'Haricots rouges (conserve, égouttés)'],
  ['white-beans', 'poelee-chou', 'Légumineuses', 'Haricots blancs (conserve, égouttés)'],
  ['chickpeas', 'taboule', 'Légumineuses', 'Pois chiches (conserve, égouttés)'],
  ['tofu', 'tofu-cacahuete', 'Légumineuses (soja)', 'Tofu nature'],
  ['spinach', 'curry-corail', 'Légumes à feuilles vertes', 'Épinards surgelés'],
  ['oats', 'galettes-lentilles', 'Céréales', 'Flocons d’avoine'],
];
const perKilo = (id: string) => {
  const i = ingredients.find(x => x.id === id);
  if (!i) throw new Error(`${id} absent du catalogue : revoir /blog/fer-vegetarien.`);
  return i.price / i.pack;
};
const tableau = SOURCES
  .map(([id, recette, , nom]) => { const g = portion(id, recette); return `| **${nom}** | ${kiloPrice(id)} | ${amountPrice(id, g)} (${g} g) |`; })
  .join('\n');
// Garde-fous : le texte dit que la portion de lentilles vertes est la moins chère des légumineuses du tableau,
// que les épinards surgelés et les flocons d’avoine sont les moins chers au kilo, et que le tofu est le plus cher (au kilo et à la portion).
const parPortion = (id: string, recette: string) => perKilo(id) * portion(id, recette);
const legumineuses = SOURCES.filter(([, , famille]) => famille.startsWith('Légumineuses'));
const triPortion = legumineuses.map(([id, recette]) => ({ id, p: parPortion(id, recette) })).sort((a, b) => a.p - b.p).map(x => x.id);
if (triPortion[0] !== 'green-lentils') throw new Error('La portion de lentilles vertes n’est plus la moins chère des légumineuses : revoir /blog/fer-vegetarien.');
if (triPortion[triPortion.length - 1] !== 'tofu') throw new Error('La portion de tofu n’est plus la plus chère : revoir /blog/fer-vegetarien.');
const triKilo = SOURCES.map(([id]) => id).sort((a, b) => perKilo(a) - perKilo(b));
if (!['spinach', 'oats'].every(id => triKilo.slice(0, 2).includes(id))) throw new Error('Épinards et avoine ne sont plus les moins chers au kilo : revoir /blog/fer-vegetarien.');
if (triKilo[triKilo.length - 1] !== 'tofu') throw new Error('Le tofu n’est plus le plus cher au kilo : revoir /blog/fer-vegetarien.');
const lentilles = portion('green-lentils', 'salade-lentilles');
// Les cartes recettes disent « citron » : chacune doit en contenir.
for (const id of ['salade-lentilles', 'taboule', 'riz-lentilles-oignons', 'falafels-four', 'coleslaw-pois-chiches']) {
  if (!recipes.find(r => r.id === id)?.ingredients.some(x => x.id === 'lemon')) throw new Error(`${id} sans citron : revoir /blog/fer-vegetarien.`);
}

export default {
  slug: 'fer-vegetarien',
  title: 'Fer végétarien : les aliments riches en fer sans viande, leur prix et 5 dîners',
  seoTitle: 'Fer végétarien : aliments riches en fer, prix et dîners',
  description: 'Fer végétarien : où trouver du fer sans viande, combien il en faut par jour (Anses), l’astuce du citron et 5 dîners pas chers aux légumes secs.',
  lead: 'Le fer végétarien se trouve surtout dans les légumes secs, les légumes à feuilles vertes, les céréales et les noix. Il est moins bien absorbé que celui de la viande (Anses) : servez-le avec un aliment riche en vitamine C, comme le citron, et gardez le thé loin des repas.',
  category: 'Nutrition',
  keywords: ['fer végétarien', 'aliments riches en fer végétarien', 'fer végétal', 'carence en fer végétarien', 'fer et vitamine C', 'thé et fer', 'aliments riches en fer pas cher'],
  date: '2026-11-29',
  coverAlt: 'Fer végétarien : des bols de lentilles vertes, de pois chiches et d’épinards sur une planche, à côté d’un citron coupé et d’un bloc de tofu',
  body: `
@essentiel
- **Où trouver le fer** : légumineuses, légumes à feuilles vertes, céréales et noix, selon l’Anses.
- **Le légume sec le moins cher** : les lentilles vertes, ${amountPrice('green-lentils', lentilles)} la portion dans nos relevés.
- **Le bon réflexe** : du citron dans l’assiette, et le thé loin des repas.
- **Un doute** : parlez-en à votre médecin avant tout complément.

@chiffres 11 mg | par jour, repère Anses (hommes) ; 16 mg | femmes aux règles abondantes ; ${amountPrice('green-lentils', lentilles)} | une portion de lentilles vertes

## Quels aliments végétaux sont riches en fer ?

L’Anses cite parmi les principales sources de fer les légumineuses, les noix, les céréales et les légumes à feuilles vertes. Voici ce qu’ils coûtent, avec la portion utilisée dans nos recettes.

| Aliment | Prix au kilo | Une portion |
|---|---|---|
${tableau}

Prix relevés le 7 octobre 2026 sur carrefour.fr, marques distributeur, hors promotions. La teneur en fer varie selon les produits : regardez l’étiquette ou la table Ciqual de l’Anses.

- **Lentilles vertes** : la portion la moins chère des légumineuses du tableau.
- **Épinards surgelés et flocons d’avoine** : les moins chers au kilo.
- **Conserves** : déjà cuites, il suffit de les rincer.
- **Tofu** : le plus cher du tableau, pratique pour varier.

## Le fer végétal est-il moins bien absorbé ?

Oui. Le fer dit « héminique » se trouve seulement dans les aliments d’origine animale, et il est mieux absorbé. Les végétaux apportent du fer « non héminique », que le corps absorbe moins bien (Anses).

Ce que vous mettez dans la même assiette compte donc : certains aliments aident à absorber ce fer, d’autres le freinent.

## Comment mieux absorber le fer végétal : vitamine C et thé ?

- **Vitamine C** : elle augmente l’absorption du fer végétal. Les agrumes en apportent : un filet de citron sur les lentilles, une orange en dessert.
- **Thé** : ses tanins diminuent l’absorption. L’Anses conseille d’éviter le thé à proximité des repas.
- **Légumes secs souvent** : Manger Bouger conseille d’en manger au moins 2 fois par semaine.
- **Variété** : alternez lentilles, pois chiches, haricots, céréales et légumes à feuilles vertes.

![Riz aux lentilles et aux oignons, servi avec du citron](/images/recettes/riz-lentilles-oignons.jpg "Lentilles et citron dans la même assiette : le bon réflexe.")

## Fer végétarien : quels dîners pas chers ?

Cinq dîners de notre catalogue qui réunissent un légume sec et du citron dans la même assiette. Servez-en deux dans la semaine et vous suivez le repère de Manger Bouger sur les légumes secs.

@recette salade-lentilles | Lentilles vertes, pommes de terre et carottes, avec une vinaigrette au citron et à la moutarde. Se prépare à l’avance.

@recette taboule | Semoule, pois chiches, tomates et concombre, avec un citron entier pressé dans la vinaigrette.

@cta-court Ces dîners aux légumes secs font partie des recettes de VégéBudget : indiquez votre budget, le service prépare vos dîners de la semaine et la liste de courses.

@recette riz-lentilles-oignons | Le plat libanais du quotidien : riz, lentilles, oignons dorés, carottes au citron et yaourt.

@recette falafels-four | Des boulettes de pois chiches et de persil cuites au four, avec une sauce au citron.

@recette coleslaw-pois-chiches | Chou, carottes et pois chiches, avec une sauce au yaourt et au citron, et des croûtons.

Pour aller plus loin : nos [recettes de lentilles pas chères](/blog/recettes-lentilles-pas-cheres), nos [recettes de pois chiches](/blog/recettes-pois-chiches) et le [temps de cuisson des légumes secs](/blog/cuisson-legumes-secs).

## Végétarien : risque-t-on une carence en fer ?

Le fer des végétaux étant moins bien absorbé, mieux vaut mettre souvent des légumes secs au menu et soigner les associations. Les repères de l’Anses : 11 mg par jour pour un homme, une femme aux règles faibles à normales ou une femme ménopausée, 16 mg pour une femme aux règles abondantes.

> Fatigue inhabituelle, doute sur vos apports : parlez-en à votre médecin, qui peut demander une prise de sang. Ne prenez pas de complément de fer sans avis médical.

Le fer n’est qu’un des points à regarder quand on mange moins de viande : comparez aussi les [protéines végétales et leur coût](/blog/proteines-vegetales), ou lisez comment [devenir flexitarien](/blog/devenir-flexitarien).

@recettes curry-corail, epinards-pois-chiches, chili-haricots

@cta Préparez vos dîners sans viande selon votre budget
`,
  faq: [
    ['Quels aliments végétaux sont riches en fer ?', 'L’Anses cite les légumineuses (lentilles, pois chiches, haricots, soja), les noix, les céréales et les légumes à feuilles vertes parmi les principales sources de fer.'],
    ['Combien de fer faut-il par jour ?', 'L’Anses retient 11 mg par jour pour les hommes, pour les femmes aux règles faibles à normales et pour les femmes ménopausées, et 16 mg pour les femmes aux règles abondantes.'],
    ['Faut-il éviter le thé pendant le repas ?', 'Oui, mieux vaut le boire à distance des repas : les tanins du thé diminuent l’absorption du fer des végétaux, selon l’Anses.'],
    ['Comment mieux absorber le fer végétal ?', 'Servez les lentilles, pois chiches ou épinards avec un aliment riche en vitamine C, par exemple un filet de citron ou une orange en dessert. La vitamine C augmente l’absorption du fer végétal.'],
    ['Faut-il prendre un complément de fer quand on est végétarien ?', 'Pas sans avis médical. En cas de doute ou de fatigue inhabituelle, parlez-en à votre médecin, qui peut demander une prise de sang.'],
  ],
  sources: [
    ['Tout savoir sur le fer (Anses)', 'https://www.anses.fr/fr/content/tout-savoir-sur-le-fer'],
    ['Les références nutritionnelles en vitamines et minéraux (Anses)', 'https://www.anses.fr/fr/content/les-references-nutritionnelles-en-vitamines-et-mineraux'],
    ['Augmenter les légumes secs (Manger Bouger, Santé publique France)', 'https://www.mangerbouger.fr/l-essentiel/les-recommandations-sur-l-alimentation-l-activite-physique-et-la-sedentarite/augmenter/augmenter-les-legumes-secs'],
    ['Table de composition nutritionnelle Ciqual (Anses)', 'https://ciqual.anses.fr'],
  ],
} satisfies Article;
