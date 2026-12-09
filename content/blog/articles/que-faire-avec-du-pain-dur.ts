import type { Article } from '@/lib/blog-articles';
import { cost, packPrice } from '@/lib/blog-cost';
import { ingredients, recipes } from '@/lib/catalog';
import { money, shopping, totals, type Entry } from '@/lib/planner';
import { findRecipe, portionCost } from '@/lib/seo';

// Que faire avec du pain dur : les dîners du catalogue (lib/catalog.ts) qui utilisent l'ingrédient « bread », pour 2 personnes.
// Coûts, temps et grammes sont lus dans le catalogue ; l'exemple de courses vient du calcul de l'appli (lib/planner.ts).
// Rien n'est écrit en dur : si une recette change, la construction échoue ici plutôt que d'afficher un texte faux.
const CARTES = ['tartines-haricots', 'poelee-blanche', 'soupe-petits-pois', 'cassoulet-vegetal', 'coleslaw-pois-chiches'];
const DEUX = ['soupe-petits-pois', 'poelee-blanche'];
const recette = (id: string) => {
  const r = findRecipe(id);
  if (!r) throw new Error(`Recette ${id} absente : revoir /blog/que-faire-avec-du-pain-dur.`);
  return r;
};
const avecPain = recipes.filter(r => r.ingredients.some(x => x.id === 'bread')).map(r => r.id);
if (avecPain.length !== CARTES.length || !CARTES.every(id => avecPain.includes(id))) throw new Error('Les recettes avec du pain ont changé : revoir /blog/que-faire-avec-du-pain-dur.');
const grammes = (id: string, ing: string) => recette(id).ingredients.find(y => y.id === ing)?.qty ?? 0;
const etapes = (id: string) => JSON.stringify(recette(id));
// Le texte dit : un pain de 250 g.
const pain = ingredients.find(i => i.id === 'bread');
if (!pain || pain.unit !== 'g' || pain.pack !== 250) throw new Error('Le pain ne fait plus 250 g : revoir /blog/que-faire-avec-du-pain-dur.');
// Le texte dit : tartines grillées, pain grillé avec la soupe et les haricots, croûtons dorés à la poêle, chapelure dorée à la poêle avec du pain de la veille.
if (!/Griller/.test(etapes('tartines-haricots'))) throw new Error('Les tartines ne sont plus grillées : revoir /blog/que-faire-avec-du-pain-dur.');
if (!/Griller le pain/.test(etapes('soupe-petits-pois'))) throw new Error('La soupe n’a plus de pain grillé : revoir /blog/que-faire-avec-du-pain-dur.');
if (!/pain grillé/.test(etapes('poelee-blanche'))) throw new Error('Les haricots à la tomate n’ont plus de pain grillé : revoir /blog/que-faire-avec-du-pain-dur.');
if (!/dés/.test(etapes('coleslaw-pois-chiches')) || !/croûtons/.test(etapes('coleslaw-pois-chiches'))) throw new Error('Le coleslaw n’a plus de croûtons : revoir /blog/que-faire-avec-du-pain-dur.');
if (!/miettes/.test(etapes('cassoulet-vegetal')) || !/pain de la veille/.test(etapes('cassoulet-vegetal'))) throw new Error('Le cassoulet n’a plus de chapelure au pain de la veille : revoir /blog/que-faire-avec-du-pain-dur.');
// Le texte dit : aucune de ces recettes ne passe au four.
if (CARTES.some(id => recette(id).tags.includes('Au four') || /four/i.test(JSON.stringify(recette(id).steps)))) throw new Error('Une recette au pain passe au four : revoir /blog/que-faire-avec-du-pain-dur.');

const parPortion = CARTES.map(id => portionCost(recette(id)));
const moinsCher = money(Math.min(...parPortion));
const plusCher = money(Math.max(...parPortion));
const painParPersonne = CARTES.map(id => grammes(id, 'bread') / 2);
const pMin = Math.min(...painParPersonne);
const pMax = Math.max(...painParPersonne);
const minutes = CARTES.map(id => recette(id).minutes);
const rapide = Math.min(...minutes);
const lent = Math.max(...minutes);
const toutes = CARTES.map(id => recette(id)).sort((a, b) => portionCost(a) - portionCost(b));
const laMoinsChere = toutes[0];

// 2 dîners de la même semaine, pour 2 : un seul pain de 250 g.
const jour = (k: number) => `2026-12-${String(14 + k).padStart(2, '0')}`;
const entrees: Entry[] = DEUX.map((id, k) => ({ id: `pain-${id}`, recipeId: id, date: jour(k), servings: 2, cooked: false, locked: false }));
const liste = shopping(entrees, [], {}, recipes, ingredients).filter(i => i.packages > 0);
const painDeux = DEUX.reduce((s, id) => s + grammes(id, 'bread'), 0);
if (liste.find(i => i.id === 'bread')?.packages !== 1 || painDeux > 250) throw new Error('Les 2 dîners ne tiennent plus avec un pain de 250 g : revoir /blog/que-faire-avec-du-pain-dur.');
const t = totals(liste);
const achat = money(t.purchase);
const utilise = money(t.used);

const tableau = CARTES.map(id => `| [${recette(id).title}](/recettes/${id}) | ${grammes(id, 'bread')} g | ${recette(id).minutes} min | ${cost(id)} |`).join('\n');

export default {
  slug: 'que-faire-avec-du-pain-dur',
  title: 'Que faire avec du pain dur ? 5 dîners salés pour le finir',
  seoTitle: 'Que faire avec du pain dur ? 5 recettes salées pas chères',
  description: `Que faire avec du pain dur ? Tartines, croûtons, chapelure : 5 recettes salées sans viande pour finir le pain rassis au dîner, dès ${moinsCher} la portion.`,
  lead: `Que faire avec du pain dur ? Grillé ou émietté, il devient tartines, croûtons ou chapelure dans 5 dîners salés sans viande, de ${moinsCher} à ${plusCher} la portion ; s’il a moisi, en revanche, jetez-le en entier.`,
  category: 'Budget',
  keywords: ['que faire avec du pain dur', 'que faire avec du pain rassis', 'recette pain dur salé', 'recette pain rassis', 'croûtons maison à la poêle', 'chapelure maison', 'congeler le pain', 'pain moisi'],
  date: '2026-12-09',
  coverAlt: 'Que faire avec du pain dur : une baguette entamée sur une planche, un bol de croûtons et des tartines aux haricots blancs et à la tomate',
  body: `
@essentiel
- **5 dîners salés sans viande** pour finir le pain dur, de ${moinsCher} à ${plusCher} la portion.
- **Grillé ou émietté** : le pain rassis devient tartine, croûton ou chapelure.
- **Aucun four nécessaire** : tout se fait à la poêle, à la casserole ou au grille-pain.
- **Pain moisi** : jetez-le en entier, même si une seule tache est visible.

@chiffres ${packPrice('bread')} | le prix du pain ; ${rapide} à ${lent} min | en cuisine selon la recette ; ${pMin} à ${pMax} g | de pain par personne

## Que faire avec du pain dur ou rassis ? 5 recettes salées

@recette tartines-haricots | Des haricots blancs écrasés au citron et à l’ail, des dés de tomate, sur du pain grillé. C’est la recette qui prend le plus de pain.

@recette poelee-blanche | Des haricots blancs mijotés dans une sauce tomate à l’ail, servis avec le pain grillé pour saucer.

@recette soupe-petits-pois | Une soupe de petits pois surgelés et de pommes de terre, mixée, avec des tartines grillées à côté.

@recette cassoulet-vegetal | Des haricots blancs à la tomate et aux carottes, sous une chapelure dorée à la poêle. La recette conseille justement du pain de la veille.

@recette coleslaw-pois-chiches | Une salade de chou et de pois chiches, avec des croûtons dorés à la poêle, ajoutés au dernier moment.

@cta-court Un pain dur à finir ? Notez-le dans VégéBudget avec ce que vous avez déjà : l’appli en tient compte pour préparer vos dîners sans viande de la semaine, selon votre budget, avec la liste de courses.

## Combien coûte un dîner avec du pain dur ?

| Recette | Pain pour 2 | Temps | Coût par portion |
|---|---|---|---|
${tableau}

Coût estimé des ingrédients, prix relevés le 7 octobre 2026 sur carrefour.fr, marques distributeur, hors promotions.

**Exemple pour 2**, calculé comme le fait VégéBudget : la soupe de petits pois et les haricots à la tomate prennent ${painDeux} g de pain à eux deux, soit un seul pain de 250 g. En partant d’un placard vide, les courses de ces 2 dîners coûtent ${achat}, dont ${utilise} réellement utilisés : le reste des paquets sert à d’autres repas.

## Comment faire des croûtons et de la chapelure à la poêle ?

![Salade de chou et de pois chiches avec des croûtons](/images/recettes/coleslaw-pois-chiches.jpg "Les croûtons du coleslaw : du pain en dés, doré à la poêle.")

- **Croûtons** : coupez le pain en dés, faites-les dorer à la poêle avec un filet d’huile en remuant souvent.
- **Chapelure** : émiettez le pain avec les doigts ou au couteau, puis dorez les miettes à la poêle avec un peu d’huile et une pincée de sel.
- **Pain très dur** : râpez-le, c’est plus simple que de le couper.
- **Au dernier moment** : ajoutez croûtons et chapelure juste avant de servir, pour qu’ils restent secs.

## Peut-on congeler le pain pour éviter qu’il durcisse ?

Oui : coupez-le en tranches avant de le congeler, pour n’en sortir que ce dont vous avez besoin. Les tranches passent directement du congélateur au grille-pain. Le ministère de l’Agriculture conseille de congeler en petites portions, en notant la date.

Pour les autres aliments, voyez notre article [que peut-on congeler](/blog/que-peut-on-congeler).

## Pain dur ou pain moisi : quand faut-il le jeter ?

- **Pain dur, sans tache** : il se mange, grillé, en croûtons ou en chapelure.
- **Pain avec une tache de moisissure** : jetez-le en entier, au lieu de couper seulement la partie abîmée.

> Les moisissures peuvent produire des mycotoxines invisibles qui se répandent au-delà de la tache. Selon l’Anses, la cuisson ne les détruit généralement pas. L’Office fédéral suisse de la sécurité alimentaire précise qu’enlever la partie moisie ne suffit pas.

## Que faire d’autre avec des restes ?

Le pain n’est pas le seul reste à finir : pour le riz, les pâtes et les légumes, trouvez des idées dans [que faire avec des restes](/blog/que-faire-avec-des-restes). Pour cuisiner sans racheter, lisez aussi nos [recettes avec ce qu’on a dans le placard](/blog/recette-placard) et nos [recettes de haricots blancs en conserve](/blog/recettes-haricots-blancs).

@recettes minestrone-haricots, harira-pois-chiches, courge-lentilles

@cta Tenez compte de ce que vous avez déjà
`,
  faq: [
    ['Peut-on manger du pain dur ?', 'Oui, tant qu’il n’a aucune tache de moisissure. Grillé, coupé en croûtons ou réduit en chapelure, il s’utilise dans des tartines, des soupes et des plats de haricots.'],
    ['Quel dîner faire avec du pain rassis ?', `Des tartines aux haricots blancs et à la tomate, une soupe avec du pain grillé ou un cassoulet végétal sous chapelure. Dans notre catalogue, la recette la moins chère est « ${laMoinsChere.title.toLowerCase()} » : ${cost(laMoinsChere.id)} la portion, coût estimé des ingrédients.`],
    ['Peut-on enlever la partie moisie du pain ?', 'Non. Les toxines des moisissures peuvent s’être répandues dans tout le pain sans être visibles : il faut le jeter en entier.'],
    ['Comment faire de la chapelure sans mixeur ?', 'Émiettez le pain avec les doigts ou au couteau, ou râpez-le s’il est très dur, puis faites dorer les miettes à la poêle avec un peu d’huile.'],
    ['Comment éviter que le pain durcisse ?', 'Congelez-le en tranches dans un sac bien fermé, en notant la date : vous ne sortez que ce qu’il vous faut et les tranches vont directement au grille-pain.'],
  ],
  sources: [
    ['Les mycotoxines (Anses)', 'https://www.anses.fr/fr/content/les-mycotoxines'],
    ['Mycotoxines (Office fédéral de la sécurité alimentaire et des affaires vétérinaires, Suisse)', 'https://www.blv.admin.ch/fr/mycotoxines'],
    ['Les bonnes pratiques de la congélation (ministère de l’Agriculture)', 'https://agriculture.gouv.fr/les-bonnes-pratiques-de-la-congelation'],
  ],
} satisfies Article;
