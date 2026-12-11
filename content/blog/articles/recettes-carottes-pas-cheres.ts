import type { Article } from '@/lib/blog-articles';
import { amountPrice, cost, kiloPrice } from '@/lib/blog-cost';
import { ingredients, recipes } from '@/lib/catalog';
import { money, shopping, totals, type Entry } from '@/lib/planner';
import { findRecipe, portionCost } from '@/lib/seo';

// Recettes avec des carottes pas chères : les recettes du catalogue (lib/catalog.ts) avec l'ingrédient « carrot », pour 2 personnes.
// Coûts, temps et grammes sont lus dans le catalogue ; la liste de courses des 3 dîners vient du calcul de l'appli (lib/planner.ts).
// Rien n'est écrit en dur : si une recette change, la construction échoue ici plutôt que d'afficher un texte faux.
const CARTES = ['mijote-lentilles', 'galettes-lentilles', 'bowl-arc-en-ciel', 'semoule-pois', 'coleslaw-pois-chiches'];
const FIN = ['harira-pois-chiches', 'couscous-legumes', 'falafels-four'];
const SEMAINE = ['mijote-lentilles', 'bowl-arc-en-ciel', 'semoule-pois'];
const recette = (id: string) => {
  const r = findRecipe(id);
  if (!r) throw new Error(`Recette ${id} absente : revoir /blog/recettes-carottes-pas-cheres.`);
  return r;
};
const grammes = (id: string) => recette(id).ingredients.find(y => y.id === 'carrot')?.qty ?? 0;
const avecCarottes = recipes.filter(r => r.ingredients.some(x => x.id === 'carrot'));
if (![...CARTES, ...FIN, 'bolognaise-lentilles'].every(id => grammes(id) > 0)) throw new Error('Une recette citée n’a plus de carottes : revoir /blog/recettes-carottes-pas-cheres.');
const sac = ingredients.find(i => i.id === 'carrot');
// Le texte dit : un sac de 1 kg.
if (!sac || sac.unit !== 'g' || sac.pack !== 1000) throw new Error('Le sac de carottes ne fait plus 1 kg : revoir /blog/recettes-carottes-pas-cheres.');
// Le texte dit : galettes et bol râpent les carottes, le coleslaw aussi ; la semoule les cuit en dés ; la bolognaise accepte une carotte un peu molle, râpée.
if (!JSON.stringify(recette('galettes-lentilles')).includes('Râper la carotte')) throw new Error('Les galettes ne râpent plus la carotte : revoir /blog/recettes-carottes-pas-cheres.');
if (!JSON.stringify(recette('coleslaw-pois-chiches')).includes('râper les carottes')) throw new Error('Le coleslaw ne râpe plus les carottes : revoir /blog/recettes-carottes-pas-cheres.');
if (!JSON.stringify(recette('bowl-arc-en-ciel')).includes('Râper une moitié des carottes')) throw new Error('Le bol ne râpe plus la moitié des carottes : revoir /blog/recettes-carottes-pas-cheres.');
if (!JSON.stringify(recette('bolognaise-lentilles')).includes('une carotte un peu molle')) throw new Error('La bolognaise ne parle plus de carotte molle : revoir /blog/recettes-carottes-pas-cheres.');
// Le texte dit : aucune des 5 cartes ne passe au four ; chacune a un légume sec.
if (CARTES.some(id => recette(id).tags.includes('Au four') || recette(id).category === 'Au four')) throw new Error('Une carte passe au four : revoir /blog/recettes-carottes-pas-cheres.');
const SECS = ['green-lentils', 'red-lentils', 'chickpeas', 'white-beans', 'kidney'];
if (!CARTES.every(id => recette(id).ingredients.some(x => SECS.includes(x.id)))) throw new Error('Une recette n’a plus de légumes secs : revoir /blog/recettes-carottes-pas-cheres.');
// Le texte dit : les lentilles vertes aux carottes sont la recette qui en met le plus.
const maxCarottes = Math.max(...avecCarottes.map(r => grammes(r.id)));
if (grammes('mijote-lentilles') !== maxCarottes) throw new Error('Les lentilles aux carottes ne sont plus la recette la plus riche en carottes : revoir /blog/recettes-carottes-pas-cheres.');

const parPortion = CARTES.map(id => portionCost(recette(id)));
const moinsCher = money(Math.min(...parPortion));
const plusCher = money(Math.max(...parPortion));
const pourDeux = avecCarottes.map(r => grammes(r.id));
const gMin = Math.min(...pourDeux);
const gMax = Math.max(...pourDeux);
const dinersMin = Math.floor(1000 / gMax);
const dinersMax = Math.floor(1000 / gMin);
const minutes = CARTES.map(id => recette(id).minutes);
const rapide = Math.min(...minutes);
const lent = Math.max(...minutes);
// Recette la moins chère de tout le catalogue avec des carottes (pour la FAQ).
const laMoinsChere = [...avecCarottes].sort((a, b) => portionCost(a) - portionCost(b))[0];

// 3 dîners de la même semaine, pour 2 : un seul sac de carottes.
const jour = (k: number) => `2026-12-${String(14 + k).padStart(2, '0')}`;
const entrees: Entry[] = SEMAINE.map((id, k) => ({ id: `carottes-${id}`, recipeId: id, date: jour(k), servings: 2, cooked: false, locked: false }));
const liste = shopping(entrees, [], {}, recipes, ingredients).filter(i => i.packages > 0);
const t = totals(liste);
const achat = money(t.purchase);
const utilise = money(t.used);
const carottesSemaine = SEMAINE.reduce((s, id) => s + grammes(id), 0);
if (liste.find(i => i.id === 'carrot')?.packages !== 1 || carottesSemaine > 1000) throw new Error('Les 3 dîners ne tiennent plus dans un sac de 1 kg : revoir /blog/recettes-carottes-pas-cheres.');

const tableau = CARTES.map(id => `| [${recette(id).title}](/recettes/${id}) | ${grammes(id)} g | ${recette(id).minutes} min | ${cost(id)} |`).join('\n');

export default {
  slug: 'recettes-carottes-pas-cheres',
  title: 'Que faire avec des carottes ? 5 dîners sans viande pas chers',
  seoTitle: `Que faire avec des carottes ? 5 dîners dès ${moinsCher} la portion`,
  description: `Que faire avec des carottes ? 5 recettes sans viande pas chères, dès ${moinsCher} la portion : lentilles, semoule, coleslaw. Quantité par personne et conservation.`,
  lead: `Que faire avec des carottes ? Un dîner complet sans viande, avec des lentilles ou des pois chiches : nos 5 recettes coûtent de ${moinsCher} à ${plusCher} la portion, et un sac de carottes à ${kiloPrice('carrot')} suffit pour plusieurs dîners de la semaine.`,
  category: 'Recettes',
  keywords: ['que faire avec des carottes', 'recettes avec des carottes pas chères', 'recette carotte pas cher', 'plat avec carottes sans viande', 'combien de carottes par personne', 'comment conserver les carottes', 'carottes molles', 'faut-il éplucher les carottes'],
  date: '2026-12-11',
  coverAlt: 'Que faire avec des carottes : une botte de carottes, un bol de lentilles aux carottes et des carottes râpées',
  body: `
@essentiel
- **5 dîners sans viande** avec des carottes, de ${moinsCher} à ${plusCher} la portion.
- **Toujours avec un légume sec** (lentilles ou pois chiches) pour en faire un plat complet.
- **${gMin / 2} à ${gMax / 2} g de carottes** par personne dans nos recettes.
- **Un sac de 1 kg** fait ${dinersMin} à ${dinersMax} dîners pour 2, selon la recette.

@chiffres ${kiloPrice('carrot')} | carottes, marque distributeur ; ${rapide} à ${lent} min | en cuisine selon la recette ; 5 par jour | fruits et légumes, repère Manger Bouger

## Que faire avec des carottes pour un dîner pas cher ?

@recette mijote-lentilles | La recette qui met le plus de carottes : coupées en dés avec des pommes de terre, elles mijotent avec les lentilles vertes dans une seule casserole.

@recette galettes-lentilles | Des galettes de lentilles écrasées, de carotte râpée et de flocons d’avoine, cuites à la poêle. À servir avec un concombre au citron.

@recette bowl-arc-en-ciel | Une moitié des carottes râpée crue, l’autre poêlée en rondelles avec des pois chiches au paprika, sur du riz aux petits pois.

@recette semoule-pois | Des dés de carottes cuits à l’eau avec les petits pois, puis mélangés à la semoule et aux pois chiches, avec un peu de cumin.

@recette coleslaw-pois-chiches | Chou et carottes râpés crus, pois chiches et sauce au yaourt citronnée, avec des croûtons dorés à la poêle.

@cta-court Un sac de carottes à finir ? Notez-le dans « Mon placard » : VégéBudget privilégie les dîners qui coûtent le moins à compléter et ne met sur la liste de courses que ce qui manque.

## Combien coûte un dîner aux carottes ?

| Recette | Carottes pour 2 | Temps | Coût par portion |
|---|---|---|---|
${tableau}

Coût estimé des ingrédients, prix relevés le 7 octobre 2026 sur carrefour.fr, marques distributeur, hors promotions. Aucune de ces 5 recettes ne passe au four : pratique si vous cuisinez [sans four](/blog/repas-sans-four).

## Combien de carottes par personne ?

![Lentilles vertes aux carottes et aux pommes de terre](/images/recettes/mijote-lentilles.jpg "Les lentilles vertes aux carottes : ${grammes('mijote-lentilles')} g de carottes pour 2.")

Dans nos ${avecCarottes.length} recettes avec des carottes, comptez **${gMin / 2} à ${gMax / 2} g par personne**. Pour 2, cela fait ${amountPrice('carrot', gMin)} à ${amountPrice('carrot', gMax)} de carottes par dîner.

**Exemple pour une semaine à 2**, calculé comme le fait VégéBudget :
- **3 dîners** : les lentilles aux carottes, le riz aux pois chiches et la semoule aux petits pois.
- **${carottesSemaine} g de carottes** : un seul sac de 1 kg.
- **${achat} de courses** en partant d’un placard vide, huile, sel et épices compris.
- **${utilise} réellement utilisés** : le reste des paquets sert à d’autres repas.

> Après ces 3 dîners, il reste ${1000 - carottesSemaine} g de carottes dans le sac : de quoi râper une carotte dans un coleslaw ou des galettes.

## Comment conserver les carottes ? Et si elles sont molles ?

- **Coupez les fanes** en rentrant, s’il y en a : elles puisent l’eau de la carotte et la dessèchent.
- **Dans le bac à légumes**, à l’écart des pommes, des poires et des pommes de terre.
- **Carotte un peu molle** : râpez-la dans une [bolognaise de lentilles](/recettes/bolognaise-lentilles), comme le conseille notre recette.
- **Éplucher ou non** : lavez-les à l’eau, sans savon, et épluchez finement si vous le souhaitez.
- **Congeler** : blanchissez-les d’abord, comme la plupart des légumes frais, indique le ministère de l’Agriculture (voir [ce que l’on peut congeler](/blog/que-peut-on-congeler)).

> Ces conseils viennent de Test-Achats, l’association belge de consommateurs, et du Vidal. Les carottes sont aussi un légume de saison de décembre d’après l’Ademe : voir nos [fruits et légumes de décembre](/blog/fruits-legumes-decembre).

## Quelles autres recettes avec des carottes pas chères ?

Les carottes entrent aussi dans une soupe marocaine, un couscous ou des falafels au four. D’autres idées dans nos [recettes de lentilles pas chères](/blog/recettes-lentilles-pas-cheres) et nos [recettes de pois chiches faciles](/blog/recettes-pois-chiches).

@recettes harira-pois-chiches, couscous-legumes, falafels-four

@cta Préparez vos menus en fonction de votre budget
`,
  faq: [
    ['Quelle est la recette avec des carottes la moins chère ?', `Dans notre catalogue, c’est « ${laMoinsChere.title} » : ${cost(laMoinsChere.id)} la portion, coût estimé des ingrédients avec les prix relevés le 7 octobre 2026 sur carrefour.fr.`],
    ['Combien de grammes de carottes par personne ?', `Dans nos recettes de dîners sans viande, de ${gMin / 2} à ${gMax / 2} g par personne, servies avec un légume sec et un féculent.`],
    ['Faut-il éplucher les carottes ?', 'Ce n’est pas obligatoire. Lavez-les à l’eau, sans savon, puis épluchez-les finement si vous le souhaitez, comme le conseille le Vidal.'],
    ['Les carottes sont-elles de saison en décembre ?', 'Oui. D’après le calendrier de l’Ademe, la carotte fait partie des légumes de saison de décembre, avec le chou, le poireau et la courge.'],
    ['Peut-on congeler des carottes ?', 'Oui, mais la plupart des légumes crus doivent être blanchis avant d’être congelés. Les détails sont dans notre article sur ce que l’on peut congeler.'],
  ],
  sources: [
    ['Augmenter les fruits et légumes (Manger Bouger, Santé publique France)', 'https://www.mangerbouger.fr/l-essentiel/les-recommandations-sur-l-alimentation-l-activite-physique-et-la-sedentarite/augmenter/augmenter-les-fruits-et-legumes'],
    ['Fruits et légumes de saison, mois par mois (Impact CO₂, Ademe)', 'https://impactco2.fr/outils/fruitsetlegumes'],
    ['Carottes en botte, fruits et légumes de saison (Test-Achats)', 'https://www.test-achats.be/sante/extra/fruits-et-legumes-de-saison/Carottes%20en%20botte'],
    ['Les bonnes pratiques de la congélation (ministère de l’Agriculture)', 'https://agriculture.gouv.fr/les-bonnes-pratiques-de-la-congelation'],
    ['Laver et éplucher les fruits et légumes (Vidal)', 'https://www.vidal.fr/sante/nutrition/choisir-preparer-aliments/laver-eplucher-fruits-legumes.html'],
  ],
} satisfies Article;
