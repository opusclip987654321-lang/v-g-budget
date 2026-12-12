import type { Article } from '@/lib/blog-articles';
import { cost, kiloPrice, packPrice } from '@/lib/blog-cost';
import { ingredients, recipes } from '@/lib/catalog';
import { money, shopping, totals, type Entry } from '@/lib/planner';
import { findRecipe, portionCost } from '@/lib/seo';

// Galettes de lentilles (steak végétal maison) : la recette « galettes-lentilles » du catalogue (lib/catalog.ts), pour 2 personnes.
// Prix, grammes et étapes sont lus dans le catalogue ; la liste de courses vient du calcul de l'appli (lib/planner.ts).
// Si la recette change, la construction échoue ici plutôt que d'afficher un texte faux.
const recette = (id: string) => {
  const r = findRecipe(id);
  if (!r) throw new Error(`Recette ${id} absente : revoir /blog/galettes-de-lentilles.`);
  return r;
};
const g = recette('galettes-lentilles');
const qte = (id: string) => g.ingredients.find(x => x.id === id)?.qty ?? 0;
const texte = JSON.stringify(g);
// Le texte dit : 6 galettes, 4 minutes de chaque côté, repos 5 minutes, bien égoutter, petites galettes, pas d'œuf ni de four.
for (const morceau of ['{6 galettes}', '4 minutes de chaque côté', 'Laisser reposer 5 minutes', 'bien les égoutter', 'petites galettes', 'compactes']) {
  if (!texte.includes(morceau)) throw new Error(`La recette des galettes ne dit plus « ${morceau} » : revoir /blog/galettes-de-lentilles.`);
}
if (g.ingredients.some(x => /egg|oeuf/.test(x.id)) || g.tags.includes('Au four') || g.category === 'Au four') throw new Error('Les galettes ont changé (œuf ou four) : revoir /blog/galettes-de-lentilles.');
if (!['green-lentils', 'oats', 'carrot', 'onion', 'cucumber', 'lemon'].every(id => qte(id) > 0)) throw new Error('Un ingrédient cité des galettes a disparu : revoir /blog/galettes-de-lentilles.');
const NB = 6;
const prix = (id: string) => {
  const i = ingredients.find(x => x.id === id);
  if (!i) throw new Error(`Ingrédient ${id} absent : revoir /blog/galettes-de-lentilles.`);
  return i;
};
// Coût des galettes seules (sans le concombre ni le citron servis à côté).
const ACCOMP = ['cucumber', 'lemon'];
const pateIds = g.ingredients.filter(x => !ACCOMP.includes(x.id));
const coutPate = pateIds.reduce((s, x) => s + prix(x.id).price / prix(x.id).pack * x.qty, 0);
const parGalette = money(coutPate / NB);
const lentilles = prix('green-lentils');
if (lentilles.unit !== 'g' || lentilles.pack !== 500) throw new Error('Le paquet de lentilles ne fait plus 500 g : revoir /blog/galettes-de-lentilles.');
const fournees = Math.floor(lentilles.pack / qte('green-lentils'));
const ligne = (id: string, nom: string) => `| ${nom} | ${qte(id)} g | ${money(prix(id).price / prix(id).pack * qte(id))} |`;

// Un dîner de galettes pour 2, placard vide : ce qu'on achète et ce qu'on utilise vraiment.
const jour = '2026-12-14';
const entrees: Entry[] = [{ id: 'galettes', recipeId: 'galettes-lentilles', date: jour, servings: 2, cooked: false, locked: false }];
const liste = shopping(entrees, [], {}, recipes, ingredients).filter(i => i.packages > 0);
const t = totals(liste);
const achat = money(t.purchase);
const utilise = money(t.used);
// Pour la FAQ : la galette est-elle la recette de lentilles la plus chère ? On ne l'écrit que si c'est vrai.
const avecLentilles = recipes.filter(r => r.ingredients.some(x => x.id === 'green-lentils' || x.id === 'red-lentils'));
const moinsChere = [...avecLentilles].sort((a, b) => portionCost(a) - portionCost(b))[0];

export default {
  slug: 'galettes-de-lentilles',
  title: 'Galettes de lentilles sans œuf : le steak végétal maison qui tient à la poêle',
  seoTitle: `Galettes de lentilles sans œuf : ${parGalette} la galette`,
  description: `Galettes de lentilles vertes sans œuf, liées aux flocons d’avoine : ${parGalette} la galette, 4 min par face à la poêle. Astuces pour qu’elles ne cassent pas.`,
  lead: `Pour des galettes de lentilles qui tiennent sans œuf, écrasez des lentilles vertes bien égouttées avec des flocons d’avoine, une carotte râpée et un oignon, puis cuisez les galettes 4 minutes par face à la poêle. Avec les prix relevés par VégéBudget, une galette revient à ${parGalette} d’ingrédients.`,
  category: 'Recettes',
  keywords: ['galette de lentilles', 'galettes de lentilles vertes', 'galette de lentilles sans œuf', 'steak de lentilles', 'steak végétal maison pas cher', 'galettes de lentilles qui se cassent', 'congeler des galettes de lentilles'],
  date: '2026-12-12',
  coverAlt: 'Galettes de lentilles dorées dans une assiette, avec des rondelles de concombre, un citron, un bol de lentilles vertes et des carottes',
  body: `
@essentiel
- **Sans œuf** : les flocons d’avoine et les lentilles écrasées font tenir la pâte.
- **${parGalette} la galette**, ${cost('galettes-lentilles')} la portion avec le concombre au citron.
- **${NB} petites galettes pour 2**, 4 min par face à la poêle.
- **Elles cassent ?** Égouttez bien, laissez reposer 5 min, formez-les petites et compactes.

@chiffres ${parGalette} | la galette, ingrédients ; ${g.minutes} min | du début à l’assiette ; 2 fois | légumes secs par semaine, Manger Bouger

## Comment faire des galettes de lentilles sans œuf ?

@recette galettes-lentilles | Lentilles vertes, flocons d’avoine, carotte râpée, oignon et cumin, cuites à la poêle. Servies avec un concombre au citron.

Les grandes étapes, pour 2 personnes :
- **Cuire ${qte('green-lentils')} g de lentilles vertes** selon le paquet, puis **bien les égoutter**.
- **Écraser** avec ${qte('oats')} g de flocons d’avoine, ${qte('carrot')} g de carotte râpée, ${qte('onion')} g d’oignon très finement émincé, le cumin et le sel.
- **Laisser reposer 5 min** avant de façonner.
- **Former ${NB} galettes compactes** et les cuire dans une poêle huilée, **4 min de chaque côté**.

Les lentilles vertes cuisent sans trempage, en 10 à 25 min selon la variété, d’après l’Ademe. Tous les détails dans notre article sur la [cuisson des légumes secs](/blog/cuisson-legumes-secs).

@cta-court Un paquet de lentilles de ${lentilles.pack} g pour ${fournees} fournées : VégéBudget choisit vos dîners en comptant les paquets entiers et ce qui reste au placard, puis ne met sur la liste que ce qui manque.

## Combien coûte une galette de lentilles maison ?

| Ingrédient | Pour ${NB} galettes | Prix |
|---|---|---|
${ligne('green-lentils', 'Lentilles vertes sèches')}
${ligne('oats', 'Flocons d’avoine')}
${ligne('carrot', 'Carotte')}
${ligne('onion', 'Oignon')}

Avec l’huile, le cumin et le sel, les ${NB} galettes coûtent **${money(coutPate)}**, soit ${parGalette} pièce. Coût estimé des ingrédients, prix relevés le 7 octobre 2026 sur carrefour.fr, marques distributeur, hors promotions.

En partant d’un placard vide, ce dîner pour 2 demande **${achat} de courses** (paquets entiers), dont **${utilise}** réellement utilisés. Le paquet de lentilles à ${packPrice('green-lentils')} suffit pour ${fournees} fournées de galettes.

## Pourquoi mes galettes de lentilles se cassent-elles ?

![Galettes de lentilles et de carottes dorées, avec des rondelles de concombre](/images/recettes/galettes-lentilles.jpg "Six petites galettes pour 2, servies avec un concombre au citron.")

Les quatre points à surveiller, tirés de notre recette :
- **Lentilles mal égouttées** : égouttez-les bien après la cuisson.
- **Pas de repos** : laissez la pâte reposer 5 min avant de façonner.
- **Galettes peu serrées** : formez-les bien compactes.
- **Retournées trop tôt** : attendez 4 min avant de les retourner.

> Le conseil de la recette : les petites galettes sont plus faciles à retourner que les grandes.

## Comment conserver et congeler des galettes de lentilles ?

Les règles du ministère de l’Agriculture pour les plats faits maison :
- **Vite au frais** : moins de 2 heures après la cuisson, dans une boîte fermée.
- **48 heures au plus** au réfrigérateur.
- **Au congélateur** pour aller au-delà, le jour même, en petites portions datées : voir [ce que l’on peut congeler](/blog/que-peut-on-congeler).
- **Jamais recongelées** une fois décongelées, et réchauffées jusqu’au cœur.

## Avec quoi servir des galettes de lentilles ?

Notre recette les sert avec un concombre au citron. Pour un repas plus copieux, servez-les comme un steak de lentilles, avec du riz, de la semoule ou du pain : Manger Bouger conseille d’associer les légumes secs à un produit céréalier quand ils remplacent la viande.

D’autres idées pour [remplacer la viande pas cher](/blog/remplacer-la-viande-pas-cher), nos [recettes de lentilles pas chères](/blog/recettes-lentilles-pas-cheres) et des [falafels au four](/blog/falafel-au-four), le même principe avec des pois chiches.

@recettes falafels-four, hachis-lentilles, mijote-lentilles

@cta Organisez vos dîners de la semaine
`,
  faq: [
    ['Comment faire tenir des galettes de lentilles sans œuf ?', 'Égouttez bien les lentilles, écrasez-les avec des flocons d’avoine, laissez reposer la pâte 5 minutes, puis formez de petites galettes compactes. Ne les retournez qu’après 4 minutes de cuisson.'],
    ['Lentilles vertes ou lentilles corail pour des galettes ?', 'Notre recette utilise des lentilles vertes : elles cuisent sans trempage en 10 à 25 minutes selon la variété, d’après l’Ademe. Bien égouttées puis écrasées avec les flocons d’avoine, elles se façonnent en petites galettes compactes.'],
    ['Combien de temps se gardent des galettes de lentilles au réfrigérateur ?', '48 heures au plus, dans une boîte fermée, d’après le ministère de l’Agriculture pour les plats faits maison. Mettez-les au frais moins de 2 heures après la cuisson.'],
    ['Combien coûte une galette de lentilles maison ?', `Environ ${parGalette} la galette, en ingrédients, avec les prix relevés le 7 octobre 2026 sur carrefour.fr (marques distributeur). Les lentilles vertes coûtent ${kiloPrice('green-lentils')}.`],
    ['Quelle est la recette de lentilles la moins chère ?', `Dans notre catalogue, c’est « ${moinsChere.title} » : ${cost(moinsChere.id)} la portion, contre ${cost('galettes-lentilles')} pour les galettes avec leur concombre au citron.`],
  ],
  sources: [
    ['Augmenter les légumes secs (Manger Bouger, Santé publique France)', 'https://www.mangerbouger.fr/l-essentiel/les-recommandations-sur-l-alimentation-l-activite-physique-et-la-sedentarite/augmenter/augmenter-les-legumes-secs'],
    ['Les légumes secs aux petits oignons, infographie (Ademe)', 'https://librairie.ademe.fr/cadic/7383/infographie-legumes-secs-202209.pdf'],
    ['Les bonnes pratiques de la congélation (ministère de l’Agriculture)', 'https://agriculture.gouv.fr/les-bonnes-pratiques-de-la-congelation'],
    ['Pourquoi ne faut-il pas recongeler un produit décongelé ? (ministère de l’Agriculture)', 'https://agriculture.gouv.fr/pourquoi-ne-faut-il-pas-recongeler-un-produit-decongele'],
    ['Cuisiner fait maison : comment éviter les intoxications alimentaires (ministère de l’Agriculture)', 'https://agriculture.gouv.fr/cuisiner-fait-maison-comment-eviter-les-intoxications-alimentaires'],
  ],
} satisfies Article;
