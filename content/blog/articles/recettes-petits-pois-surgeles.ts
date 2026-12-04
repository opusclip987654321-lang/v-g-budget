import type { Article } from '@/lib/blog-articles';
import { amountPrice, cost, kiloPrice, packPrice } from '@/lib/blog-cost';
import { findRecipe, portionCost } from '@/lib/seo';

// Recettes avec des petits pois surgelés : les 5 dîners du catalogue (lib/catalog.ts) qui en contiennent.
// Coûts et quantités lus dans le catalogue : rien n'est écrit en dur.
// Si une recette change (quantité, cuisson), la construction échoue ici plutôt que d'afficher un texte faux.
const recette = (id: string) => {
  const r = findRecipe(id);
  if (!r) throw new Error(`Recette ${id} absente : revoir /blog/recettes-petits-pois-surgeles.`);
  return r;
};
const PLATS = ['riz-saute', 'soupe-petits-pois', 'semoule-pois', 'bowl-arc-en-ciel', 'pates-champignons'];
const pois = (id: string) => recette(id).ingredients.find(x => x.id === 'peas')?.qty ?? 0;
for (const id of PLATS) if (!pois(id)) throw new Error(`${id} ne contient plus de petits pois : revoir /blog/recettes-petits-pois-surgeles.`);
// Le texte dit qu'un sachet de 1 kg suffit pour les 5 dîners.
const total = PLATS.reduce((s, id) => s + pois(id), 0);
if (total > 1000) throw new Error('Les 5 recettes demandent plus d’un sachet de 1 kg : revoir /blog/recettes-petits-pois-surgeles.');
// Le texte dit : riz sauté le moins cher, pâtes aux champignons le plus cher.
const tries = [...PLATS].sort((a, b) => portionCost(recette(a)) - portionCost(recette(b)));
if (tries[0] !== 'riz-saute' || tries[tries.length - 1] !== 'pates-champignons') throw new Error('Le plat le moins cher ou le plus cher a changé : revoir /blog/recettes-petits-pois-surgeles.');
// Le texte dit que tous ces plats se préparent en 25 minutes au plus.
for (const id of PLATS) if (recette(id).minutes > 25) throw new Error(`${id} dépasse 25 min : revoir /blog/recettes-petits-pois-surgeles.`);
// Le texte dit que ces recettes ajoutent les petits pois en fin de cuisson, sans décongélation.
for (const id of PLATS) if (JSON.stringify(recette(id).steps).includes('écongel')) throw new Error(`${id} demande une décongélation : revoir /blog/recettes-petits-pois-surgeles.`);

const moinsCher = cost(tries[0]);
const plusCher = cost(tries[tries.length - 1]);
const tableau = tries.map(id => `| [${recette(id).title}](/recettes/${id}) | ${pois(id)} g | ${amountPrice('peas', pois(id))} | ${cost(id)} |`).join('\n');

export default {
  slug: 'recettes-petits-pois-surgeles',
  title: 'Recettes avec des petits pois surgelés : 5 dîners pas chers avec un seul sachet',
  seoTitle: `Recette petits pois surgelés : 5 dîners dès ${moinsCher} la part`,
  description: `Que faire avec des petits pois surgelés ? 5 recettes sans viande de ${moinsCher} à ${plusCher} la portion, un seul sachet de 1 kg, sans décongélation.`,
  lead: `Que faire avec des petits pois surgelés ? Riz sauté, soupe, semoule, bol de riz ou pâtes : voici 5 recettes de dîners sans viande, de ${moinsCher} à ${plusCher} la portion, avec un seul sachet de 1 kg et sans décongélation.`,
  category: 'Recettes',
  keywords: ['recette petits pois surgelés', 'que faire avec des petits pois surgelés', 'faut-il décongeler les petits pois surgelés', 'temps de cuisson petits pois surgelés', 'petits pois surgelés à la poêle', 'semoule petits pois carottes', 'petits pois légume ou légume sec'],
  date: '2026-12-04',
  coverAlt: 'Recettes avec des petits pois surgelés : un sachet de petits pois, une poêle de riz sauté et un bol de soupe verte sur une table',
  body: `
@essentiel
- **5 dîners sans viande** avec des petits pois surgelés, en 25 min au plus.
- **De ${moinsCher} à ${plusCher} la portion**, du riz sauté aux pâtes aux champignons.
- **Un sachet de 1 kg suffit** : les 5 recettes en utilisent ${total} g.
- **Pas besoin de les décongeler** : ils vont directement dans la poêle ou la casserole.

@chiffres ${kiloPrice('peas')} | les petits pois surgelés ; ${moinsCher} | la portion de riz sauté ; ${total} g | pour les 5 dîners

## Quelles recettes faire avec des petits pois surgelés ?

Voici nos 5 recettes aux petits pois surgelés, de la moins chère à la plus chère. Chacune est écrite pour 2 personnes.

@recette riz-saute | Le moins cher des cinq. Les petits pois cuisent 5 min à couvert avec la carotte et l’oignon, puis on fait sauter le riz avec la sauce soja.

@recette soupe-petits-pois | ${pois('soupe-petits-pois')} g de petits pois cuits 7 min avec les pommes de terre, puis mixés. Avec des tartines grillées à côté.

@recette semoule-pois | Les petits pois rejoignent les carottes en dés dans leur eau de cuisson, puis tout se mélange à la semoule avec des pois chiches et du cumin. Le plat est prêt en ${recette('semoule-pois').minutes} min.

@cta-court Un sachet entamé au congélateur ? Notez-le dans « Mon placard » : VégéBudget prépare vos dîners de la semaine selon votre budget et déduit ce qu’il vous reste de la liste de courses.

@recette bowl-arc-en-ciel | Les petits pois vont dans la casserole du riz 4 min avant la fin. Des pois chiches au paprika et des carottes râpées complètent le bol.

@recette pates-champignons | Les petits pois rejoignent les pâtes dans l’eau de cuisson. La sauce au yaourt se fait hors du feu.

## Combien coûte un dîner aux petits pois surgelés ?

Le sachet de petits pois surgelés coûte ${packPrice('peas')}. Le tableau montre leur part dans le coût de chaque plat.

| Recette | Petits pois | Leur prix | Coût par portion |
|---|---|---|---|
${tableau}

Coût estimé des ingrédients utilisés : prix relevés le 7 octobre 2026 sur carrefour.fr, marques distributeur, hors promotions. En caisse, vous payez des paquets entiers, mais le sachet de 1 kg couvre les cinq dîners. Pour comparer le surgelé et le frais, lisez notre article sur [les légumes surgelés et leur prix](/blog/legumes-surgeles-prix).

## Faut-il décongeler les petits pois surgelés ?

Non. Les modes de préparation imprimés sur les sachets indiquent de les cuire directement, encore surgelés : à l’eau bouillante salée ou à la poêle. Nos 5 recettes les ajoutent de la même façon, sans décongélation.

![Semoule aux petits pois, aux carottes et aux pois chiches](/images/recettes/semoule-pois.jpg "Les petits pois vont dans l’eau des carottes, sans passer par la décongélation.")

> Un reste de petits pois décongelés ne se recongèle pas tel quel : la DGCCRF demande de ne jamais recongeler un aliment décongelé. Refermez bien le sachet et remettez-le vite au congélateur.

## Combien de temps cuire des petits pois surgelés ?

- **À l’eau bouillante salée** : 8 à 10 min, selon l’emballage d’une marque distributeur.
- **À la poêle** : une dizaine de minutes avec un filet d’huile, selon l’emballage d’une grande marque.
- **Dans un plat** : nos recettes les cuisent 4 à 8 min avec les autres ingrédients.

En cas de doute, suivez le temps indiqué sur votre sachet. Pour conserver d’autres légumes, voyez [ce que l’on peut congeler](/blog/que-peut-on-congeler).

## Les petits pois sont-ils des légumes secs ?

Non. Manger Bouger range parmi les légumes secs les lentilles, les haricots, les pois chiches, les pois cassés et les fèves. Le petit pois vert se cuisine comme un légume.

- **Pour des légumes secs**, voyez nos [temps de cuisson des légumes secs](/blog/cuisson-legumes-secs).
- **Pour un plat complet**, associez les petits pois à du riz, comme dans nos [recettes de riz végétarien](/blog/riz-vegetarien-pas-cher), ou à des pois chiches.

D’autres dîners avec un légume surgelé du même rayon :

@recettes pates-brocoli, epinards-pois-chiches, curry-corail

@cta Utilisez ce que vous avez déjà au congélateur
`,
  faq: [
    ['Faut-il décongeler les petits pois surgelés avant de les cuire ?', 'Non. Les sachets indiquent de les cuire encore surgelés, à l’eau bouillante salée ou à la poêle. Dans un plat, ajoutez-les en fin de cuisson.'],
    ['Combien de temps cuire des petits pois surgelés ?', 'Comptez 8 à 10 minutes à l’eau bouillante salée et une dizaine de minutes à la poêle, selon les emballages. Dans nos recettes, ils cuisent 4 à 8 minutes avec les autres ingrédients. Suivez le temps indiqué sur votre sachet.'],
    ['Peut-on recongeler des petits pois décongelés ?', 'Non : la DGCCRF demande de ne jamais recongeler un aliment décongelé. Un plat cuisiné avec ces petits pois peut en revanche être congelé après cuisson.'],
    ['Les petits pois sont-ils des légumes secs ?', 'Non. Les légumes secs sont les lentilles, les haricots, les pois chiches, les pois cassés et les fèves. Le petit pois vert se cuisine comme un légume.'],
    ['Combien coûte un plat aux petits pois surgelés ?', `Nos 5 dîners aux petits pois surgelés reviennent de ${moinsCher} à ${plusCher} la portion en ingrédients (prix relevés le 7 octobre 2026 sur carrefour.fr, marques distributeur, hors promotions). Un sachet de 1 kg suffit pour les cinq.`],
  ],
  sources: [
    ['Dépliant « La chaîne du froid » (DGCCRF, DREETS Bourgogne-Franche-Comté)', 'https://bourgogne-franche-comte.dreets.gouv.fr/sites/bourgogne-franche-comte.dreets.gouv.fr/IMG/pdf/depliant-chaine-du-froid-juin2015.pdf'],
    ['Conservation des aliments : quand faut-il les jeter ? (UFC-Que Choisir)', 'https://www.quechoisir.org/conseils-conservation-des-aliments-quand-faut-il-les-jeter-n9595'],
    ['Augmenter les légumes secs (Manger Bouger, sante.fr)', 'https://www.sante.fr/augmenter-les-legumes-secs'],
    ['Petits pois Auchan Bio : mode de préparation (emballage)', 'https://www.auchan.fr/auchan-bio-petits-pois/pr-C1177161'],
    ['Petits pois Bonduelle : mode de préparation (emballage)', 'https://www.auchan.fr/bonduelle-petits-pois-extra-fondant/pr-C1175975'],
  ],
} satisfies Article;
