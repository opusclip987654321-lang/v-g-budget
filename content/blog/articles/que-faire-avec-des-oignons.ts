import type { Article } from '@/lib/blog-articles';
import { amountPrice, cost, kiloPrice, packPrice } from '@/lib/blog-cost';
import { ingredients, recipes } from '@/lib/catalog';
import { money, shopping, totals, type Entry } from '@/lib/planner';
import { findRecipe, portionCost } from '@/lib/seo';

// Que faire avec des oignons : les recettes du catalogue (lib/catalog.ts) avec l'ingrédient « onion », pour 2 personnes.
// Coûts, temps et grammes sont lus dans le catalogue ; la liste de courses des 3 dîners vient du calcul de l'appli (lib/planner.ts).
// Rien n'est écrit en dur : si une recette change, la construction échoue ici plutôt que d'afficher un texte faux.
const CARTES = ['riz-lentilles-oignons', 'soupe-petits-pois', 'epinards-pois-chiches', 'bolognaise-lentilles', 'curry-corail'];
const FIN = ['chili-haricots', 'cassoulet-vegetal', 'poelee-forestiere-lentilles'];
const SEMAINE = ['riz-lentilles-oignons', 'bolognaise-lentilles', 'curry-corail'];
const recette = (id: string) => {
  const r = findRecipe(id);
  if (!r) throw new Error(`Recette ${id} absente : revoir /blog/que-faire-avec-des-oignons.`);
  return r;
};
const contient = (id: string, texte: string) => JSON.stringify(recette(id)).includes(texte);
const grammes = (id: string) => recette(id).ingredients.find(y => y.id === 'onion')?.qty ?? 0;
const avecOignons = recipes.filter(r => r.ingredients.some(x => x.id === 'onion'));
if (![...CARTES, ...FIN].every(id => grammes(id) > 0)) throw new Error('Une recette citée n’a plus d’oignon : revoir /blog/que-faire-avec-des-oignons.');
const filet = ingredients.find(i => i.id === 'onion');
// Le texte dit : un filet de 2 kg.
if (!filet || filet.unit !== 'g' || filet.pack !== 2000) throw new Error('Le filet d’oignons ne fait plus 2 kg : revoir /blog/que-faire-avec-des-oignons.');
// Le texte dit : le riz aux lentilles est la recette qui met le plus d'oignons.
const maxOignons = Math.max(...avecOignons.map(r => grammes(r.id)));
if (grammes('riz-lentilles-oignons') !== maxOignons) throw new Error('Le riz aux lentilles n’est plus la recette la plus riche en oignons : revoir /blog/que-faire-avec-des-oignons.');
// Le texte reprend la méthode des oignons caramélisés de la recette.
const METHODE = ['fines lamelles', '20 minutes à feu moyen', '1 pincée de sel', 'remuant souvent', 'bien bruns', 'réduisent beaucoup à la cuisson', 'Mélanger la moitié des oignons'];
if (!METHODE.every(t => contient('riz-lentilles-oignons', t))) throw new Error('La méthode des oignons caramélisés a changé : revoir /blog/que-faire-avec-des-oignons.');
// Le texte des cartes : soupe mixée avec tartines ; épinards surgelés au cumin sur du riz ; bolognaise avec carotte râpée ; curry avec épinards et lait de coco.
if (!contient('soupe-petits-pois', 'mixer') || !contient('soupe-petits-pois', 'Griller le pain')) throw new Error('La soupe de petits pois a changé : revoir /blog/que-faire-avec-des-oignons.');
if (!contient('epinards-pois-chiches', 'épinards surgelés') || !contient('epinards-pois-chiches', 'cumin') || !contient('epinards-pois-chiches', 'riz')) throw new Error('La poêlée d’épinards a changé : revoir /blog/que-faire-avec-des-oignons.');
if (!contient('bolognaise-lentilles', 'Râper la carotte')) throw new Error('La bolognaise ne râpe plus la carotte : revoir /blog/que-faire-avec-des-oignons.');
if (!contient('curry-corail', 'lait de coco') || !contient('curry-corail', 'épinards')) throw new Error('Le curry corail a changé : revoir /blog/que-faire-avec-des-oignons.');
// Le texte dit : un filet de 2 kg couvre environ 20 dîners ; les cartes (sauf la soupe) ont un légume sec.
const SECS = ['green-lentils', 'red-lentils', 'chickpeas', 'white-beans', 'kidney'];
if (!CARTES.filter(id => id !== 'soupe-petits-pois').every(id => recette(id).ingredients.some(x => SECS.includes(x.id)))) throw new Error('Une recette n’a plus de légumes secs : revoir /blog/que-faire-avec-des-oignons.');

const parPortion = CARTES.map(id => portionCost(recette(id)));
const moinsCher = money(Math.min(...parPortion));
const plusCher = money(Math.max(...parPortion));
const pourDeux = avecOignons.map(r => grammes(r.id));
const gMin = Math.min(...pourDeux);
const gMax = Math.max(...pourDeux);
// Le texte dit : la plupart des recettes mettent 80 à 100 g d'oignon pour 2.
const courantes = avecOignons.filter(r => grammes(r.id) >= 80 && grammes(r.id) <= 100).length;
if (courantes * 2 <= avecOignons.length) throw new Error('La plupart des recettes ne mettent plus 80 à 100 g d’oignon : revoir /blog/que-faire-avec-des-oignons.');
const dinersCourants = Math.floor(filet.pack / 100);
if (dinersCourants < 18 || dinersCourants > 22) throw new Error('Le filet ne fait plus une vingtaine de dîners : revoir /blog/que-faire-avec-des-oignons.');
const minutes = CARTES.map(id => recette(id).minutes);
const rapide = Math.min(...minutes);
const lent = Math.max(...minutes);
// Recette la moins chère de tout le catalogue avec des oignons (pour la FAQ).
const laMoinsChere = [...avecOignons].sort((a, b) => portionCost(a) - portionCost(b))[0];

// 3 dîners de la même semaine, pour 2 : un seul filet d'oignons.
const jour = (k: number) => `2026-12-${String(14 + k).padStart(2, '0')}`;
const entrees: Entry[] = SEMAINE.map((id, k) => ({ id: `oignons-${id}`, recipeId: id, date: jour(k), servings: 2, cooked: false, locked: false }));
const liste = shopping(entrees, [], {}, recipes, ingredients).filter(i => i.packages > 0);
const t = totals(liste);
const achat = money(t.purchase);
const utilise = money(t.used);
const oignonsSemaine = SEMAINE.reduce((s, id) => s + grammes(id), 0);
if (liste.find(i => i.id === 'onion')?.packages !== 1 || oignonsSemaine > 2000) throw new Error('Les 3 dîners ne tiennent plus dans un filet de 2 kg : revoir /blog/que-faire-avec-des-oignons.');

const tableau = CARTES.map(id => `| [${recette(id).title}](/recettes/${id}) | ${grammes(id)} g | ${recette(id).minutes} min | ${cost(id)} |`).join('\n');

export default {
  slug: 'que-faire-avec-des-oignons',
  title: 'Que faire avec des oignons ? 5 dîners sans viande pas chers',
  seoTitle: `Que faire avec des oignons ? 5 dîners sans viande dès ${moinsCher}`,
  description: `Que faire avec des oignons ? 5 recettes sans viande dès ${moinsCher} la portion, les oignons caramélisés pas à pas, la quantité par personne et la conservation.`,
  lead: `Que faire avec des oignons ? Les caraméliser pour en faire le plat, ou les faire revenir comme base d’une soupe, d’un curry ou d’une bolognaise de lentilles : nos 5 dîners sans viande coûtent de ${moinsCher} à ${plusCher} la portion.`,
  category: 'Recettes',
  keywords: ['que faire avec des oignons', 'recette avec des oignons', 'recette oignon pas cher', 'oignons caramélisés', 'recette végétarienne oignon', 'combien d’oignon par personne', 'comment conserver les oignons'],
  date: '2026-12-13',
  coverAlt: 'Que faire avec des oignons : deux oignons, un demi-oignon coupé et un bol de riz aux lentilles et aux oignons caramélisés',
  body: `
@essentiel
- **5 dîners sans viande** avec des oignons, de ${moinsCher} à ${plusCher} la portion.
- **Caramélisés**, ils deviennent le plat lui-même : ${grammes('riz-lentilles-oignons')} g pour 2 dans notre riz aux lentilles.
- **${gMin / 2} à ${gMax / 2} g d’oignon** par personne dans nos recettes, le plus souvent 40 à 50 g.
- **À ranger au sec, au frais et à l’abri de la lumière**, loin des pommes de terre.

@chiffres ${kiloPrice('onion')} | oignons, marque distributeur ; ${avecOignons.length} sur ${recipes.length} | de nos recettes en contiennent ; ${rapide} à ${lent} min | en cuisine selon la recette

## Que faire avec des oignons pour un dîner pas cher ?

@recette riz-lentilles-oignons | Le plat où l’oignon est la vedette : ${grammes('riz-lentilles-oignons')} g dorés longuement à la poêle, sur du riz et des lentilles vertes, avec des carottes râpées et un yaourt citronné.

@recette soupe-petits-pois | L’oignon revient dans l’huile avant les pommes de terre et les petits pois, puis tout est mixé. À servir avec des tartines grillées.

@recette epinards-pois-chiches | Oignon, épinards surgelés et pois chiches au cumin dans une seule poêle, servis sur du riz.

@recette bolognaise-lentilles | Oignon, ail et carotte râpée revenus ensemble, puis des lentilles corail qui mijotent dans la tomate.

@recette curry-corail | L’oignon émincé revient dans l’huile, puis mijote avec le curry, la tomate et les lentilles corail. Les épinards et le lait de coco arrivent à la fin.

@cta-court Un filet d’oignons à finir ? Notez-le dans « Mon placard » : VégéBudget le retire de votre liste de courses et privilégie les dîners qui coûtent le moins à compléter.

## Combien coûte une recette avec des oignons ?

| Recette | Oignons pour 2 | Temps | Coût par portion |
|---|---|---|---|
${tableau}

Coût estimé des ingrédients, prix relevés le 7 octobre 2026 sur carrefour.fr, marques distributeur, hors promotions. L’oignon pèse peu dans la note : ${amountPrice('onion', 100)} pour 100 g.

## Comment faire des oignons caramélisés ?

![Riz aux lentilles et aux oignons caramélisés](/images/recettes/riz-lentilles-oignons.jpg "Riz aux lentilles et aux oignons caramélisés : ${grammes('riz-lentilles-oignons')} g d’oignons pour 2.")

La méthode de notre [riz aux lentilles et aux oignons caramélisés](/recettes/riz-lentilles-oignons) :

- **Émincez en fines lamelles** les oignons épluchés.
- **20 minutes à feu moyen** dans une grande poêle, avec l’huile et 1 pincée de sel.
- **Remuez souvent** : ils doivent être bien bruns.
- **Mélangez la moitié** au riz et aux lentilles, gardez le reste pour le dessus.

> Les oignons réduisent beaucoup à la cuisson : vous pouvez en préparer le double. Rangez le reste au réfrigérateur, dans une boîte fermée, et mangez-le en 48 heures au plus, comme le conseille le ministère de l’Agriculture pour les plats faits maison.

## Combien d’oignons par personne ?

Dans nos ${avecOignons.length} recettes, comptez **${gMin / 2} à ${gMax / 2} g d’oignon par personne**, et le plus souvent 40 à 50 g. Pour 2, cela fait ${amountPrice('onion', gMin)} à ${amountPrice('onion', gMax)} d’oignons par dîner.

**Exemple pour une semaine à 2**, calculé comme le fait VégéBudget :

- **3 dîners** : le riz aux oignons caramélisés, la bolognaise de lentilles et le curry corail.
- **${oignonsSemaine} g d’oignons** : un seul filet de 2 kg.
- **${achat} de courses** en partant d’un placard vide, huile, sel et épices compris.
- **${utilise} réellement utilisés** : le reste des paquets sert à d’autres repas.

> À 100 g par dîner pour 2, un filet à ${packPrice('onion')} couvre environ ${dinersCourants} dîners. Bien rangés, les oignons secs se gardent quelques mois, indique Mangez Québec.

## Comment conserver les oignons ?

- **Au sec et à l’air** : un endroit frais, sec, ventilé et à l’abri de la lumière, pour quelques mois.
- **Jamais avec les pommes de terre** : rangez-les dans un autre coin du placard.
- **Oignon déjà cuit** : au réfrigérateur, à manger en 48 heures, selon le ministère de l’Agriculture.

> Ces conseils viennent de Mangez Québec et de Test-Achats, l’association belge de consommateurs. Pour les pommes de terre, voir nos [recettes de pommes de terre pas chères](/blog/recettes-pommes-de-terre-pas-cheres).

## Quelles autres recettes avec des oignons ?

L’oignon est aussi la base d’un chili, d’un cassoulet sans viande ou d’une poêlée forestière. D’autres idées dans nos [recettes de lentilles pas chères](/blog/recettes-lentilles-pas-cheres) et nos [recettes avec des carottes](/blog/recettes-carottes-pas-cheres).

@recettes chili-haricots, cassoulet-vegetal, poelee-forestiere-lentilles

@cta Préparez vos menus en fonction de votre budget
`,
  faq: [
    ['Quelle est la recette avec des oignons la moins chère ?', `Dans notre catalogue, c’est « ${laMoinsChere.title} » : ${cost(laMoinsChere.id)} la portion, coût estimé des ingrédients avec les prix relevés le 7 octobre 2026 sur carrefour.fr.`],
    ['Combien d’oignon par personne ?', `Dans nos dîners sans viande, de ${gMin / 2} à ${gMax / 2} g par personne, le plus souvent 40 à 50 g. Pour des oignons caramélisés qui font le plat, comptez ${grammes('riz-lentilles-oignons') / 2} g par personne.`],
    ['Faut-il mettre les oignons au réfrigérateur ?', 'Les oignons entiers se rangent dans un endroit frais, sec, ventilé et à l’abri de la lumière. Un oignon cuit, lui, va au réfrigérateur dans une boîte fermée et se mange en 48 heures.'],
    ['Peut-on ranger les oignons avec les pommes de terre ?', 'Non. Mangez Québec et Test-Achats conseillent de ne pas ranger les oignons près des pommes de terre, mais dans un endroit sec et bien ventilé.'],
    ['Combien de temps faut-il pour caraméliser des oignons ?', 'Dans notre recette de riz aux lentilles, 20 minutes à feu moyen dans une grande poêle, avec l’huile et une pincée de sel, en remuant souvent, jusqu’à ce qu’ils soient bien bruns.'],
  ],
  sources: [
    ['Oignon : choisir, conserver, cuisiner (Mangez Québec)', 'https://mangezquebec.com/wp-content/uploads/sites/2/2025/10/10679_oignon_2019_ok_2022-05-11-205840_ocya.pdf'],
    ['Oignons, fruits et légumes de saison (Test-Achats)', 'https://www.test-achats.be/sante/extra/fruits-et-legumes-de-saison/Oignons'],
    ['Cuisiner fait maison : comment éviter les intoxications alimentaires (ministère de l’Agriculture)', 'https://agriculture.gouv.fr/cuisiner-fait-maison-comment-eviter-les-intoxications-alimentaires'],
  ],
} satisfies Article;
