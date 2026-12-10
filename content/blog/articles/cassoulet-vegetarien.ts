import type { Article } from '@/lib/blog-articles';
import { amountPrice, cost, packPrice } from '@/lib/blog-cost';
import { ingredients, recipes } from '@/lib/catalog';
import { money, shopping, totals, type Entry } from '@/lib/planner';
import { findRecipe } from '@/lib/seo';

// Cassoulet végétarien : la recette « cassoulet-vegetal » du catalogue (lib/catalog.ts), pour 2 personnes.
// Coûts, temps et grammes sont lus dans le catalogue ; l'exemple de courses vient du calcul de l'appli (lib/planner.ts).
// Rien n'est écrit en dur : si la recette change, la construction échoue ici plutôt que d'afficher un texte faux.
const ID = 'cassoulet-vegetal';
const recette = (id: string) => {
  const r = findRecipe(id);
  if (!r) throw new Error(`Recette ${id} absente : revoir /blog/cassoulet-vegetarien.`);
  return r;
};
const c = recette(ID);
const texte = JSON.stringify(c);
const grammes = (ing: string) => c.ingredients.find(y => y.id === ing)?.qty ?? 0;
const nom = (ing: string) => {
  const i = ingredients.find(x => x.id === ing);
  if (!i) throw new Error(`Ingrédient ${ing} absent : revoir /blog/cassoulet-vegetarien.`);
  return i;
};
// Le texte dit : haricots blancs, carottes, oignon, ail, tomates, pain, moutarde, paprika ; sans four ; chapelure dorée à la poêle ; pain de la veille ; à préparer en avance.
const ATTENDUS = ['white-beans', 'carrot', 'onion', 'garlic', 'tomato', 'bread', 'mustard', 'paprika'];
if (!ATTENDUS.every(id => grammes(id) > 0)) throw new Error('Les ingrédients du cassoulet ont changé : revoir /blog/cassoulet-vegetarien.');
if (c.tags.includes('Au four') || /four/i.test(JSON.stringify(c.steps))) throw new Error('Le cassoulet passe au four : revoir /blog/cassoulet-vegetarien.');
if (!/miettes/.test(texte) || !/poêle/.test(texte) || !/pain de la veille/.test(texte) || !/chapelure au dernier moment/.test(texte)) throw new Error('La chapelure du cassoulet a changé : revoir /blog/cassoulet-vegetarien.');
if (!c.tags.includes('À préparer en avance')) throw new Error('Le cassoulet n’est plus « à préparer en avance » : revoir /blog/cassoulet-vegetarien.');
if (!/Écraser quelques haricots/.test(texte)) throw new Error('Le cassoulet n’épaissit plus en écrasant des haricots : revoir /blog/cassoulet-vegetarien.');
// Le texte dit : ni viande, ni produit laitier, ni œuf.
const animal = ['yogurt'];
if (c.ingredients.some(x => animal.includes(x.id))) throw new Error('Le cassoulet a un ingrédient à vérifier : revoir /blog/cassoulet-vegetarien.');

// Tableau des ingrédients pour 2, avec le prix de la quantité utilisée.
const LIGNES = ['white-beans', 'carrot', 'tomato', 'bread', 'onion', 'garlic'];
const tableau = LIGNES.map(id => `| ${nom(id).name} | ${grammes(id)} g | ${amountPrice(id, grammes(id))} |`).join('\n');
const autres = c.ingredients.filter(x => !LIGNES.includes(x.id)).map(x => nom(x.id).name.toLowerCase()).join(', ').replace(/, ([^,]+)$/, ' et $1');

// Courses en partant d'un placard vide, pour 2 puis pour 4.
const courses = (servings: number) => shopping([{ id: `cassoulet-${servings}`, recipeId: ID, date: '2026-12-10', servings, cooked: false, locked: false } as Entry], [], {}, recipes, ingredients).filter(i => i.packages > 0);
const pour2 = courses(2);
const pour4 = courses(4);
const boites = (l: typeof pour2) => l.find(i => i.id === 'white-beans')?.packages ?? 0;
if (boites(pour2) !== 1 || boites(pour4) !== 2) throw new Error('Le nombre de boîtes de haricots a changé : revoir /blog/cassoulet-vegetarien.');
const achat2 = money(totals(pour2).purchase);
const utilise2 = money(totals(pour2).used);
const achat4 = money(totals(pour4).purchase);

export default {
  slug: 'cassoulet-vegetarien',
  title: `Cassoulet végétarien pas cher : la recette sans four en ${c.minutes} min`,
  seoTitle: `Cassoulet végétarien pas cher : recette sans four en ${c.minutes} min`,
  description: `Cassoulet végétarien sans saucisse : haricots blancs, carottes et chapelure à la poêle, ${cost(ID)} la portion, sans four. Conservation et congélation.`,
  lead: `Un cassoulet végétarien pas cher se fait en ${c.minutes} min, sans four : des haricots blancs en boîte mijotés avec carottes, tomates et paprika, sous une chapelure de pain dorée à la poêle, pour ${cost(ID)} la portion.`,
  category: 'Recettes',
  keywords: ['cassoulet végétarien', 'cassoulet végétal', 'cassoulet vegan', 'cassoulet sans viande', 'cassoulet végétarien sans four', 'par quoi remplacer la saucisse dans un cassoulet', 'congeler un cassoulet'],
  date: '2026-12-10',
  coverAlt: 'Cassoulet végétarien : une cocotte de haricots blancs à la tomate et aux carottes, sous une chapelure dorée, avec du pain',
  body: `
@essentiel
- **${cost(ID)} la portion** : haricots blancs, carottes, tomates et pain, sans saucisse.
- **${c.minutes} min, sans four** : tout se fait à la sauteuse et à la poêle.
- **Le goût** vient du paprika, de la moutarde et d’une chapelure dorée.
- **Il se prépare la veille** : jusqu’à 48 h au frais, ou au congélateur.

@chiffres ${cost(ID)} | la portion, coût estimé ; ${c.minutes} min | sans passer au four ; 2 fois | par semaine, légumes secs (Manger Bouger)

## Comment faire un cassoulet végétarien sans four ?

@recette cassoulet-vegetal | Des haricots blancs mijotés à la tomate avec des carottes, de l’oignon, de l’ail et du paprika, sous une chapelure de pain dorée à la poêle. Sans saucisse et sans four.

- **1. Faire revenir** : oignon et carottes en rondelles 5 min dans un peu d’huile, puis ail et paprika.
- **2. Mijoter** : tomates, moutarde, haricots rincés et un peu d’eau, 15 min à couvert.
- **3. Épaissir** : écrasez quelques haricots avec le dos d’une cuillère.
- **4. Dorer** : émiettez un tiers du pain et faites dorer les miettes 4 min à la poêle.

@cta-court VégéBudget peut glisser ce cassoulet dans vos dîners sans viande de la semaine, selon votre budget, puis ajoute ses ingrédients à la liste de courses avec le montant estimé, en déduisant ce que vous avez déjà.

## Combien coûte un cassoulet végétarien maison ?

| Ingrédient (pour 2) | Quantité | Prix de la quantité |
|---|---|---|
${tableau}

S’y ajoutent : ${autres}. Au total, ${cost(ID)} la portion. Coût estimé des ingrédients, prix relevés le 7 octobre 2026 sur carrefour.fr, marques distributeur, hors promotions.

**En caisse**, en partant d’un placard vide, les courses de ce plat pour 2 coûtent ${achat2}, dont ${utilise2} réellement utilisés : le reste des paquets sert à d’autres repas. Pour 4, comptez 2 boîtes de haricots (${packPrice('white-beans')}) et ${achat4} de courses.

## Par quoi remplacer la saucisse dans un cassoulet végétarien ?

Pas besoin de saucisse végétale : notre recette s’en passe, et son prix ne compte que les haricots, les légumes et le pain. Le goût vient d’ailleurs :

- **Paprika** : revenu 30 secondes avec l’ail, il donne une note chaude.
- **Moutarde** : un peu de piquant dans la sauce tomate.
- **Chapelure dorée** : elle remplace la croûte du plat cuit au four.
- **Carottes** : elles donnent du corps et un peu de douceur.

Envie d’autres idées pour cuisiner sans viande ? Lisez [par quoi remplacer la viande sans dépenser plus](/blog/remplacer-la-viande-pas-cher).

## Haricots en boîte ou haricots secs pour un cassoulet ?

![Cassoulet végétarien servi dans deux assiettes, avec la sauteuse et du pain](/images/recettes/cassoulet-vegetal.jpg "Servi bien chaud, avec le reste du pain.")

La recette prend des haricots blancs déjà cuits, en conserve : rincez-les et égouttez-les, ils sont prêts. Une boîte suffit pour 2.

Avec des haricots secs, il faut les faire tremper et cuire avant : les durées sont dans notre guide sur la [cuisson des légumes secs](/blog/cuisson-legumes-secs). Pour d’autres plats avec une boîte, voyez nos [recettes de haricots blancs en conserve](/blog/recettes-haricots-blancs).

## Combien de temps se garde un cassoulet végétarien ? Peut-on le congeler ?

- **Au réfrigérateur** : mettez-le au froid dans les 2 h après la cuisson et mangez-le dans les 48 h, selon le ministère de l’Agriculture.
- **Au congélateur** : laissez-le refroidir, puis congelez-le en petites portions dans des boîtes fermées, en notant la date.
- **Pour le réchauffer** : chauffez-le jusqu’à ce qu’il soit bien chaud à cœur.
- **La chapelure** : faites-la dorer au dernier moment, avec du pain de la veille, pour qu’elle reste sèche.

Pour cuisiner plusieurs plats d’un coup, lisez notre article sur le [batch cooking pas cher](/blog/batch-cooking-pas-cher). Un reste de pain ? Voyez [que faire avec du pain dur](/blog/que-faire-avec-du-pain-dur).

## Que manger les autres soirs de la semaine ?

@recette poelee-blanche | La version express : des haricots blancs à la tomate et à l’ail, prêts en ${recette('poelee-blanche').minutes} min.

@recette minestrone-haricots | Une soupe de légumes et de haricots blancs, à préparer en avance comme le cassoulet.

@recette poelee-chou | Chou, pommes de terre et haricots à la poêle, pour ${cost('poelee-chou')} la portion.

Pour une semaine complète, voyez notre [menu végétarien d’hiver](/blog/menu-vegetarien-hiver).

@recettes mijote-lentilles, curry-courge-haricots, chili-haricots

@cta Préparez vos menus en fonction de votre budget
`,
  faq: [
    ['Le cassoulet végétarien est-il vegan ?', 'Notre recette ne contient ni viande, ni produit laitier, ni œuf : haricots, légumes, pain, moutarde et épices. Vérifiez seulement l’étiquette du pain.'],
    ['Par quoi remplacer la saucisse dans un cassoulet ?', 'Par du paprika, un peu de moutarde et une chapelure de pain dorée à la poêle. Vous pouvez ajouter de la saucisse végétale, mais elle n’est pas comptée dans notre prix.'],
    ['Peut-on préparer un cassoulet végétarien la veille ?', 'Oui. Gardez-le au réfrigérateur et mangez-le dans les 48 h. Faites dorer la chapelure au moment de servir.'],
    ['Peut-on congeler un cassoulet végétarien ?', 'Oui : laissez-le refroidir, puis congelez-le en petites portions dans des boîtes fermées, avec la date. Ne recongelez pas un plat décongelé.'],
    ['Quels haricots pour un cassoulet ?', 'Des haricots blancs. Celui de Castelnaudary, un haricot blanc de type lingot cultivé dans l’Aude, est une indication géographique protégée (IGP) depuis décembre 2020. Des haricots blancs en conserve font très bien l’affaire pour un cassoulet rapide.'],
  ],
  sources: [
    ['Augmenter les légumes secs (Manger Bouger)', 'https://www.mangerbouger.fr/manger-mieux/a-tout-age-et-a-chaque-etape-de-la-vie/les-recommandations-alimentaires-pour-les-adultes/augmenter/augmenter-les-legumes-secs'],
    ['Cuisiner fait maison : comment éviter les intoxications alimentaires (ministère de l’Agriculture)', 'https://agriculture.gouv.fr/cuisiner-fait-maison-comment-eviter-les-intoxications-alimentaires'],
    ['Les bonnes pratiques de la congélation (ministère de l’Agriculture)', 'https://agriculture.gouv.fr/les-bonnes-pratiques-de-la-congelation'],
    ['Le haricot de Castelnaudary reconnu en IGP (INAO)', 'https://www.inao.gouv.fr/en/le-haricot-de-castenaudary-reconnu-en-IGP'],
  ],
} satisfies Article;
