import type { Article } from '@/lib/blog-articles';
import { amountPrice, cost, packPrice } from '@/lib/blog-cost';
import { ingredients, recipes } from '@/lib/catalog';
import { money, shopping, totals, type Entry } from '@/lib/planner';
import { findRecipe, portionCost } from '@/lib/seo';

// Que faire avec une boîte de tomates : les recettes du catalogue (lib/catalog.ts) avec l'ingrédient « tomato » (tomates concassées), pour 2 personnes.
// Coûts, temps et grammes sont lus dans le catalogue ; la liste de courses de la semaine vient du calcul de l'appli (lib/planner.ts).
// Rien n'est écrit en dur : si une recette change, la construction échoue ici plutôt que d'afficher un texte faux.
const CARTES = ['bolognaise-lentilles', 'poelee-blanche', 'penne-pois-chiches', 'chili-haricots', 'curry-corail'];
const FIN = ['harira-pois-chiches', 'minestrone-haricots', 'cassoulet-vegetal'];
const SEMAINE = ['bolognaise-lentilles', 'curry-corail', 'minestrone-haricots'];
const recette = (id: string) => {
  const r = findRecipe(id);
  if (!r) throw new Error(`Recette ${id} absente : revoir /blog/que-faire-avec-une-boite-de-tomates.`);
  return r;
};
const contient = (id: string, texte: string) => JSON.stringify(recette(id)).includes(texte);
const grammes = (id: string) => recette(id).ingredients.find(y => y.id === 'tomato')?.qty ?? 0;
const avecTomates = recipes.filter(r => r.ingredients.some(x => x.id === 'tomato'));
if (![...CARTES, ...FIN].every(id => grammes(id) > 0)) throw new Error('Une recette citée n’a plus de tomates en boîte : revoir /blog/que-faire-avec-une-boite-de-tomates.');
const boite = ingredients.find(i => i.id === 'tomato');
// Le texte dit : une boîte de 400 g de tomates concassées.
if (!boite || boite.unit !== 'g' || boite.pack !== 400 || boite.name !== 'Tomates concassées') throw new Error('La boîte de tomates ne fait plus 400 g : revoir /blog/que-faire-avec-une-boite-de-tomates.');
// Le texte dit : la bolognaise prend la boîte entière ; 300 g pour les haricots, les penne et le chili ; une demi-boîte pour le curry.
if (grammes('bolognaise-lentilles') !== boite.pack) throw new Error('La bolognaise ne prend plus la boîte entière : revoir /blog/que-faire-avec-une-boite-de-tomates.');
if (!['poelee-blanche', 'penne-pois-chiches', 'chili-haricots'].every(id => grammes(id) === 300)) throw new Error('Une recette à 300 g de tomates a changé : revoir /blog/que-faire-avec-une-boite-de-tomates.');
const DEMI = avecTomates.filter(r => grammes(r.id) === boite.pack / 2);
if (!['curry-corail', 'hachis-lentilles', 'minestrone-haricots'].every(id => DEMI.some(r => r.id === id))) throw new Error('Les recettes à une demi-boîte ont changé : revoir /blog/que-faire-avec-une-boite-de-tomates.');
// Le texte des cartes.
if (!contient('bolognaise-lentilles', 'Râper la carotte') || !contient('bolognaise-lentilles', 'Laisser mijoter 20 minutes')) throw new Error('La bolognaise a changé : revoir /blog/que-faire-avec-une-boite-de-tomates.');
if (!contient('poelee-blanche', 'laisser mijoter 5 minutes') || !contient('poelee-blanche', 'pain grillé') || !contient('poelee-blanche', 'ail')) throw new Error('Les haricots à la tomate ont changé : revoir /blog/que-faire-avec-une-boite-de-tomates.');
if (!contient('penne-pois-chiches', 'Laisser mijoter 8 minutes') || !contient('penne-pois-chiches', 'basilic')) throw new Error('Les penne ont changé : revoir /blog/que-faire-avec-une-boite-de-tomates.');
if (!contient('chili-haricots', 'maïs') || !contient('chili-haricots', 'poivron') || !contient('chili-haricots', 'riz')) throw new Error('Le chili a changé : revoir /blog/que-faire-avec-une-boite-de-tomates.');
if (!contient('curry-corail', 'lait de coco') || !contient('curry-corail', 'épinards')) throw new Error('Le curry corail a changé : revoir /blog/que-faire-avec-une-boite-de-tomates.');
// Le texte dit : la poêlée de haricots blancs est la plus rapide des cartes.
const minutes = CARTES.map(id => recette(id).minutes);
if (recette('poelee-blanche').minutes !== Math.min(...minutes)) throw new Error('Les haricots à la tomate ne sont plus le plat le plus rapide : revoir /blog/que-faire-avec-une-boite-de-tomates.');

const parPortion = CARTES.map(id => portionCost(recette(id)));
const moinsCher = money(Math.min(...parPortion));
const plusCher = money(Math.max(...parPortion));
const rapide = Math.min(...minutes);
const lent = Math.max(...minutes);
// Recette la moins chère de tout le catalogue avec des tomates en boîte (pour la FAQ).
const laMoinsChere = [...avecTomates].sort((a, b) => portionCost(a) - portionCost(b))[0];

// 3 dîners de la même semaine, pour 2 : la bolognaise, puis deux demi-boîtes.
const jour = (k: number) => `2026-12-${String(14 + k).padStart(2, '0')}`;
const entrees: Entry[] = SEMAINE.map((id, k) => ({ id: `tomates-${id}`, recipeId: id, date: jour(k), servings: 2, cooked: false, locked: false }));
const liste = shopping(entrees, [], {}, recipes, ingredients).filter(i => i.packages > 0);
const t = totals(liste);
const achat = money(t.purchase);
const utilise = money(t.used);
const tomatesSemaine = SEMAINE.reduce((s, id) => s + grammes(id), 0);
const boitesSemaine = liste.find(i => i.id === 'tomato')?.packages;
if (tomatesSemaine !== 2 * boite.pack || boitesSemaine !== 2) throw new Error('Les 3 dîners ne font plus exactement 2 boîtes : revoir /blog/que-faire-avec-une-boite-de-tomates.');

const part = (g: number) => (g === boite.pack ? 'la boîte entière' : g === boite.pack / 2 ? 'une demi-boîte' : g === 300 ? 'les trois quarts' : `${g} g`);
const tableau = avecTomates
  .filter(r => grammes(r.id) === boite.pack / 2)
  .map(r => `| [${r.title}](/recettes/${r.id}) | ${grammes(r.id)} g | ${r.minutes} min | ${cost(r.id)} |`)
  .join('\n');

export default {
  slug: 'que-faire-avec-une-boite-de-tomates',
  title: 'Que faire avec une boîte de tomates ? 5 dîners sans viande pas chers',
  seoTitle: `Que faire avec une boîte de tomates ? 5 dîners dès ${moinsCher}`,
  description: `Que faire avec une boîte de tomates concassées ? 5 dîners sans viande dès ${moinsCher} la portion, des idées pour la demi-boîte qui reste et comment la conserver.`,
  lead: `Que faire avec une boîte de tomates ? Une bolognaise de lentilles qui prend toute la boîte, des haricots blancs à la tomate en ${rapide} minutes, un chili ou des penne aux pois chiches : nos 5 dîners sans viande coûtent de ${moinsCher} à ${plusCher} la portion.`,
  category: 'Recettes',
  keywords: ['que faire avec une boîte de tomates', 'recette tomates concassées', 'recette avec tomates en conserve', 'recette tomates en boîte pas cher', 'combien de temps se garde une boîte de tomates ouverte', 'reste de tomates concassées', 'boîte de tomates 400 g combien de personnes'],
  date: '2026-12-14',
  coverAlt: 'Que faire avec une boîte de tomates : une boîte de tomates concassées ouverte, une casserole de sauce tomate et un plat de pâtes',
  body: `
@essentiel
- **5 dîners sans viande** avec une boîte de tomates, de ${moinsCher} à ${plusCher} la portion.
- **Une boîte de ${boite.pack} g** fait une bolognaise pour 2, ou deux dîners à une demi-boîte.
- **Le reste de la boîte** se transvase dans un récipient fermé, au réfrigérateur.
- **Une boîte bombée, rouillée ou qui sent mauvais** à l’ouverture ne se mange pas.

@chiffres ${packPrice('tomato')} | tomates concassées, marque distributeur ; ${avecTomates.length} sur ${recipes.length} | de nos recettes en contiennent ; ${rapide} à ${lent} min | en cuisine selon la recette

## Que faire avec une boîte de tomates ce soir ?

@recette bolognaise-lentilles | La recette qui vide la boîte : ${grammes('bolognaise-lentilles')} g de tomates, des lentilles corail, une carotte râpée et 20 minutes de mijotage avant les pâtes.

@recette poelee-blanche | Le plus rapide : l’ail revient 1 minute, les tomates mijotent 5 minutes, puis viennent les haricots blancs. À servir avec du pain grillé.

@recette penne-pois-chiches | Les tomates et les pois chiches mijotent 8 minutes pendant que les pâtes cuisent. Le basilic arrive à la fin.

@recette chili-haricots | Haricots rouges, maïs et poivron dans la tomate, avec cumin et paprika, servis sur du riz.

@recette curry-corail | Une demi-boîte suffit : les lentilles corail mijotent dans la tomate et le curry, puis on ajoute les épinards et le lait de coco.

@cta-court Une demi-boîte de tomates au frigo ? Notez les ${boite.pack / 2} g dans « Mon placard » : VégéBudget les déduit de votre liste de courses et privilégie les dîners qui coûtent le moins à compléter.

## Combien de personnes pour une boîte de tomates de 400 g ?

Dans nos recettes pour 2, une boîte de ${boite.pack} g couvre un dîner ou deux, selon le plat :

| Quantité | Pour 2 | Exemples |
|---|---|---|
| ${part(400)} | 400 g | bolognaise de lentilles |
| ${part(300)} | 300 g | chili, penne, haricots blancs |
| ${part(200)} | 200 g | curry, hachis, minestrone |

Les tomates concassées reviennent à ${amountPrice('tomato', 100)} les 100 g. Coût estimé des ingrédients, prix relevés le 7 octobre 2026 sur carrefour.fr, marques distributeur, hors promotions.

## Que faire d’un reste de tomates concassées ?

![Curry de lentilles corail](/images/recettes/curry-corail.jpg "Le curry de lentilles corail ne prend qu’une demi-boîte de tomates.")

Il vous reste une demi-boîte ? Ces ${DEMI.length} recettes en prennent exactement ${boite.pack / 2} g pour 2 :

| Recette | Tomates pour 2 | Temps | Coût par portion |
|---|---|---|---|
${tableau}

**Exemple pour une semaine à 2**, calculé comme le fait VégéBudget :

- **3 dîners** : la bolognaise de lentilles, le curry corail et le minestrone.
- **${tomatesSemaine} g de tomates** : 2 boîtes, sans reste.
- **${achat} de courses** en partant d’un placard vide, huile, sel et épices compris.
- **${utilise} réellement utilisés** : les paquets entamés restent au placard pour d’autres dîners.

## Combien de temps se garde une boîte de tomates ouverte ?

- **Pas dans la boîte** : le ministère de l’Agriculture demande de mettre le reste dans un récipient fermé hermétiquement, au réfrigérateur.
- **Au frais** : entre 0 et 4 °C, rappelle le gouvernement du Québec.
- **Vite** : le ministère américain de l’Agriculture conseille d’utiliser des tomates en conserve ouvertes en 2 à 4 jours.
- **Une fois cuite**, la sauce se mange dans les 48 heures, comme les autres plats faits maison.

> Une conserve bombée, rouillée ou qui dégage une odeur suspecte à l’ouverture se jette, rappelle l’Anses. Pour la date imprimée sur la boîte, voir notre article sur les [recettes avec ce qu’on a dans le placard](/blog/recette-placard).

## Quelles autres recettes avec des tomates en conserve ?

La tomate en boîte est aussi la base d’une harira, d’un minestrone ou d’un cassoulet sans viande : ${avecTomates.length} de nos [recettes sans viande](/recettes) en contiennent. D’autres idées dans nos [recettes de haricots blancs](/blog/recettes-haricots-blancs) et nos [recettes de pâtes pas chères](/blog/recettes-pates-pas-cheres).

@recettes harira-pois-chiches, minestrone-haricots, cassoulet-vegetal

@cta Préparez vos menus en fonction de votre budget
`,
  faq: [
    ['Quelle est la recette la moins chère avec une boîte de tomates ?', `Dans notre catalogue, c’est « ${laMoinsChere.title} », avec ${grammes(laMoinsChere.id)} g de tomates pour 2 : ${cost(laMoinsChere.id)} la portion, coût estimé des ingrédients avec les prix relevés le 7 octobre 2026 sur carrefour.fr.`],
    ['Combien de personnes pour une boîte de tomates de 400 g ?', `Dans notre bolognaise de lentilles, une boîte de ${boite.pack} g fait un dîner pour 2. Dans le curry corail, le hachis parmentier de lentilles ou le minestrone, une demi-boîte suffit pour 2.`],
    ['Que faire avec un reste de tomates concassées ?', `Une demi-boîte de ${boite.pack / 2} g suffit pour 2 dans ${DEMI.length} de nos recettes : ${DEMI.map(r => r.title.toLowerCase()).join(', ').replace(/, ([^,]*)$/, ' et $1')}.`],
    ['Peut-on garder une boîte de tomates ouverte au frigo ?', 'Oui, mais pas dans la boîte : le ministère de l’Agriculture demande de mettre le reste dans un récipient fermé hermétiquement, au réfrigérateur. Le ministère américain de l’Agriculture conseille de l’utiliser en 2 à 4 jours.'],
    ['Peut-on manger une conserve bombée ?', 'Non. L’Anses conseille de ne pas consommer une conserve bombée, rouillée ou qui dégage une odeur suspecte à l’ouverture.'],
  ],
  sources: [
    ['Guide des bonnes pratiques d’hygiène pour le consommateur (ministère de l’Agriculture)', 'https://agriculture.gouv.fr/sites/default/files/gbph-conso-26082014_1_0.pdf'],
    ['Fiche hygiène domestique (Anses)', 'https://draaf.auvergne-rhone-alpes.agriculture.gouv.fr/IMG/pdf/ANSES_Fiche_hygiene_cle8211de.pdf'],
    ['Tomatoes, canned : fact sheet (USDA, ministère américain de l’Agriculture)', 'https://webarchive.library.unt.edu/eot2008/20090109141326/http:/www.fns.usda.gov/fdd/facts/hhpfacts/FS-TomatoesCanned.pdf'],
    ['Conseils pour un entreposage sécuritaire (gouvernement du Québec)', 'https://www.quebec.ca/sante/alimentation/salubrite-aliments-prevention-risques/salubrite-aliments-domicile/conservation-aliments/conseils-entreposage-securitaire'],
    ['Cuisiner fait maison : comment éviter les intoxications alimentaires (ministère de l’Agriculture)', 'https://agriculture.gouv.fr/cuisiner-fait-maison-comment-eviter-les-intoxications-alimentaires'],
  ],
} satisfies Article;
