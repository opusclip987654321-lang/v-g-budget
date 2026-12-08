import type { Article } from '@/lib/blog-articles';
import { cost, kiloPrice } from '@/lib/blog-cost';
import { ingredients, recipes } from '@/lib/catalog';
import { money, shopping, totals, type Entry } from '@/lib/planner';
import { findRecipe, portionCost } from '@/lib/seo';

// Recettes de pommes de terre pas chères : les recettes du catalogue (lib/catalog.ts) avec l'ingrédient « potato », pour 2 personnes.
// Coûts, temps et grammes sont lus dans le catalogue ; la liste de courses des 3 dîners vient du calcul de l'appli (lib/planner.ts).
// Rien n'est écrit en dur : si une recette change, la construction échoue ici plutôt que d'afficher un texte faux.
const CARTES = ['poelee-chou', 'salade-lentilles', 'hachis-lentilles', 'pois-chiches-rotis', 'poelee-forestiere-lentilles'];
const AUTRES = ['mijote-lentilles', 'soupe-petits-pois', 'minestrone-haricots'];
const SEMAINE = ['poelee-chou', 'salade-lentilles', 'mijote-lentilles'];
const recette = (id: string) => {
  const r = findRecipe(id);
  if (!r) throw new Error(`Recette ${id} absente : revoir /blog/recettes-pommes-de-terre-pas-cheres.`);
  return r;
};
const avecPdt = recipes.filter(r => r.ingredients.some(x => x.id === 'potato')).map(r => r.id);
const TOUTES = [...CARTES, ...AUTRES];
if (avecPdt.length !== TOUTES.length || !TOUTES.every(id => avecPdt.includes(id))) throw new Error('Les recettes aux pommes de terre du catalogue ont changé : revoir /blog/recettes-pommes-de-terre-pas-cheres.');
const grammes = (id: string, ing: string) => recette(id).ingredients.find(y => y.id === ing)?.qty ?? 0;
const sac = ingredients.find(i => i.id === 'potato');
// Le texte dit : un sac de 1 kg.
if (!sac || sac.unit !== 'g' || sac.pack !== 1000) throw new Error('Le sac de pommes de terre ne fait plus 1 kg : revoir /blog/recettes-pommes-de-terre-pas-cheres.');
// Le texte dit : le hachis et les pommes de terre rôties passent au four, les 3 autres cartes non.
const auFour = CARTES.filter(id => recette(id).tags.includes('Au four'));
if (auFour.length !== 2 || !auFour.includes('hachis-lentilles') || !auFour.includes('pois-chiches-rotis')) throw new Error('Les recettes au four ont changé : revoir /blog/recettes-pommes-de-terre-pas-cheres.');
// Le texte dit : le hachis se prépare la veille ; la salade est tiède ; la poêlée forestière dore les pommes de terre à la poêle.
if (!recette('hachis-lentilles').tags.includes('À préparer en avance') || !JSON.stringify(recette('hachis-lentilles')).includes('la veille')) throw new Error('Le hachis ne se prépare plus la veille : revoir /blog/recettes-pommes-de-terre-pas-cheres.');
if (!JSON.stringify(recette('poelee-forestiere-lentilles')).includes('dorer')) throw new Error('La poêlée forestière ne dore plus les pommes de terre : revoir /blog/recettes-pommes-de-terre-pas-cheres.');
// Le texte dit : légumes secs dans les 5 cartes (lentilles, pois chiches ou haricots blancs).
const SECS = ['green-lentils', 'red-lentils', 'chickpeas', 'white-beans', 'kidney'];
if (!CARTES.every(id => recette(id).ingredients.some(x => SECS.includes(x.id)))) throw new Error('Une recette n’a plus de légumes secs : revoir /blog/recettes-pommes-de-terre-pas-cheres.');

const parPortion = CARTES.map(id => portionCost(recette(id)));
const moinsCher = money(Math.min(...parPortion));
const plusCher = money(Math.max(...parPortion));
const parPersonne = CARTES.map(id => grammes(id, 'potato') / 2);
const pMin = Math.min(...parPersonne);
const pMax = Math.max(...parPersonne);
const minutes = CARTES.map(id => recette(id).minutes);
const rapide = Math.min(...minutes);
const lent = Math.max(...minutes);
// Recette la moins chère de tout le catalogue aux pommes de terre (pour la FAQ).
const toutes = TOUTES.map(id => recette(id)).sort((a, b) => portionCost(a) - portionCost(b));
const laMoinsChere = toutes[0];

// 3 dîners de la même semaine, pour 2 : un seul sac de pommes de terre.
const lundi = (k: number) => `2026-12-${String(14 + k).padStart(2, '0')}`;
const entrees: Entry[] = SEMAINE.map((id, k) => ({ id: `pdt-${id}`, recipeId: id, date: lundi(k), servings: 2, cooked: false, locked: false }));
const liste = shopping(entrees, [], {}, recipes, ingredients).filter(i => i.packages > 0);
const t = totals(liste);
const achat = money(t.purchase);
const utilise = money(t.used);
const pdtSemaine = SEMAINE.reduce((s, id) => s + grammes(id, 'potato'), 0);
if (liste.find(i => i.id === 'potato')?.packages !== 1 || pdtSemaine > 1000) throw new Error('Les 3 dîners ne tiennent plus dans un sac de 1 kg : revoir /blog/recettes-pommes-de-terre-pas-cheres.');

const tableau = CARTES.map(id => `| [${recette(id).title}](/recettes/${id}) | ${grammes(id, 'potato')} g | ${recette(id).minutes} min | ${cost(id)} |`).join('\n');

export default {
  slug: 'recettes-pommes-de-terre-pas-cheres',
  title: 'Recettes de pommes de terre pas chères : 5 dîners sans viande',
  seoTitle: `Recette de pomme de terre pas chère : 5 dîners dès ${moinsCher}`,
  description: `Recettes de pommes de terre pas chères et sans viande, dès ${moinsCher} la portion : hachis de lentilles, poêlées, salade tiède. Quantité par personne, conservation.`,
  lead: `Nos 5 recettes de pommes de terre pas chères coûtent de ${moinsCher} à ${plusCher} la portion : hachis parmentier de lentilles, poêlées, salade tiède et plaque au four. Les pommes de terre valent ${kiloPrice('potato')} : avec des lentilles, des pois chiches ou des haricots, elles font un dîner complet sans viande.`,
  category: 'Recettes',
  keywords: ['recette pomme de terre pas cher', 'recettes pommes de terre pas chères', 'que faire avec des pommes de terre', 'repas pomme de terre sans viande', 'hachis parmentier végétarien', 'combien de pommes de terre par personne', 'comment conserver les pommes de terre', 'pommes de terre germées'],
  date: '2026-12-08',
  coverAlt: 'Recettes de pommes de terre pas chères : un filet de pommes de terre, un hachis parmentier de lentilles et une poêlée de pommes de terre au chou',
  body: `
@essentiel
- **5 dîners sans viande** à base de pommes de terre, de ${moinsCher} à ${plusCher} la portion.
- **Toujours avec un légume sec** (lentilles, pois chiches ou haricots blancs) pour remplacer la viande.
- **${pMin} à ${pMax} g de pommes de terre** par personne dans nos recettes.
- **Un sac de 1 kg** suffit pour 3 dîners à 2 dans la même semaine.

@chiffres ${kiloPrice('potato')} | pommes de terre, marque distributeur ; ${rapide} à ${lent} min | en cuisine selon la recette ; 2 fois | légumes secs par semaine, Manger Bouger

## Quelles recettes de pommes de terre pas chères pour le dîner ?

@recette poelee-chou | Des dés de pommes de terre précuits, du chou blanc et des haricots blancs, le tout dans une seule poêle. Le reste du chou sert à d’autres repas.

@recette salade-lentilles | Pommes de terre et lentilles vertes servies tièdes, avec une sauce au citron et à la moutarde. Elle se prépare à l’avance.

@recette hachis-lentilles | Le hachis parmentier sans viande : des lentilles à la tomate sous une purée, 15 min au four. Il peut se préparer la veille.

@recette pois-chiches-rotis | Une plaque au four : quartiers de pommes de terre, carottes et pois chiches au paprika, avec une sauce au yaourt citronnée.

@recette poelee-forestiere-lentilles | Des pommes de terre dorées à la poêle, des champignons et des lentilles vertes. Pour dépenser moins, remplacez les champignons par des carottes.

@cta-court Un sac de pommes de terre à finir ? Indiquez-le à VégéBudget : il prépare vos dîners sans viande de la semaine selon votre budget et ce que vous avez déjà, avec la liste de courses.

## Combien coûte un dîner aux pommes de terre ?

| Recette | Pommes de terre pour 2 | Temps | Coût par portion |
|---|---|---|---|
${tableau}

Coût estimé des ingrédients, prix relevés le 7 octobre 2026 sur carrefour.fr, marques distributeur, hors promotions. Deux recettes passent au four, les trois autres se font à la poêle ou à la casserole : pratique si vous cuisinez [sans four](/blog/repas-sans-four).

## Que faire avec des pommes de terre pour remplacer la viande ?

![Hachis parmentier de lentilles dans son plat](/images/recettes/hachis-lentilles.jpg "Le hachis parmentier de lentilles : les lentilles remplacent la viande hachée.")

Seules, les pommes de terre font un accompagnement. Avec un légume sec, elles deviennent un plat complet : c’est le cas des 5 recettes ci-dessus. Manger Bouger conseille de manger des légumes secs au moins 2 fois par semaine.

Pour le hachis, les lentilles à la tomate prennent la place de la viande hachée. D’autres idées dans nos articles sur les [recettes de lentilles pas chères](/blog/recettes-lentilles-pas-cheres) et sur [comment remplacer la viande sans dépenser plus](/blog/remplacer-la-viande-pas-cher).

## Combien de pommes de terre par personne ?

Dans nos recettes, comptez **${pMin} à ${pMax} g de pommes de terre par personne** quand elles partagent l’assiette avec un légume sec.

**Exemple pour une semaine à 2**, calculé comme le fait VégéBudget :
- **3 dîners** : la poêlée au chou, la salade tiède et les [lentilles vertes aux carottes](/recettes/mijote-lentilles).
- **${pdtSemaine} g de pommes de terre** : un seul sac de 1 kg.
- **${achat} de courses** en partant d’un placard vide, huile, sel et épices compris.
- **${utilise} réellement utilisés** : le reste des paquets sert à d’autres repas.

## Comment conserver les pommes de terre ? Et si elles sont germées ou vertes ?

- **Au frais, au sec et à l’abri de la lumière** : la lumière les fait verdir.
- **Parties vertes et germes** : retirez-les largement, puis épluchez avant la cuisson.
- **Très vertes ou très germées** : ne les mangez pas.
- **Goût amer** : arrêtez d’en manger : la cuisson ne détruit pas les substances en cause.

> Ces conseils viennent de la Sécurité alimentaire du Luxembourg et de l’Agence canadienne d’inspection des aliments. La partie verte contient des glycoalcaloïdes, comme la solanine.

## Que faire d’autre avec des pommes de terre ?

Coupées en dés, elles épaississent les soupes et les plats mijotés. D’autres idées dans nos [soupes maison pas chères](/blog/soupe-maison-pas-chere) et dans le calendrier des [fruits et légumes de décembre](/blog/fruits-legumes-decembre).

@recettes mijote-lentilles, soupe-petits-pois, minestrone-haricots

@cta Préparez vos menus en fonction de votre budget
`,
  faq: [
    ['Quelle est la recette de pommes de terre la moins chère ?', `Dans notre catalogue, c’est ${laMoinsChere.title.toLowerCase()} : ${cost(laMoinsChere.id)} la portion, coût estimé des ingrédients avec les prix relevés le 7 octobre 2026 sur carrefour.fr.`],
    ['Combien de grammes de pommes de terre par personne ?', `Dans nos 5 recettes de dîners sans viande, de ${pMin} à ${pMax} g par personne, car elles sont servies avec un légume sec (lentilles, pois chiches ou haricots).`],
    ['Comment conserver les pommes de terre ?', 'Au frais, au sec et à l’abri de la lumière, qui les fait verdir. Retirez largement les parties vertes et les germes avant de les cuisiner.'],
    ['Peut-on manger des pommes de terre germées ou vertes ?', 'Retirez largement les germes et les parties vertes, puis épluchez. Si la pomme de terre est très verte ou très germée, ou si elle a un goût amer, ne la mangez pas : la cuisson ne détruit pas les substances en cause.'],
    ['Par quoi remplacer la viande dans un hachis parmentier ?', 'Par des lentilles vertes cuites avec de la tomate, de l’oignon et de la carotte, comme dans notre hachis parmentier de lentilles.'],
  ],
  sources: [
    ['Les glycoalcaloïdes dans les pommes de terre, fiche F-234 (Sécurité alimentaire, Luxembourg)', 'https://securite-alimentaire.public.lu/dam-assets/fr/publications/conseils/f-234-glycoalcaloides.pdf'],
    ['Toxines naturelles dans les fruits et légumes (Agence canadienne d’inspection des aliments)', 'https://inspection.canada.ca/fr/salubrite-alimentaire-consommateurs/fiches-renseignements/produits-risques/fruits-legumes/toxines-naturelles'],
    ['Augmenter les légumes secs (Manger Bouger, Santé publique France)', 'https://www.mangerbouger.fr/l-essentiel/les-recommandations-sur-l-alimentation-l-activite-physique-et-la-sedentarite/augmenter/augmenter-les-legumes-secs'],
  ],
} satisfies Article;
