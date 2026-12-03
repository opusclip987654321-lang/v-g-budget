import type { Article } from '@/lib/blog-articles';
import { cost, packPrice } from '@/lib/blog-cost';
import { money } from '@/lib/planner';
import { findRecipe, portionCost } from '@/lib/seo';

// Repas à emporter au travail : 7 dîners du catalogue (lib/catalog.ts, écrits pour 2) qu'on cuisine en double
// pour garder 2 boîtes pour le lendemain midi. Coûts et temps lus dans le catalogue : rien n'est écrit en dur.
// Si une recette change (étiquette, astuce), la construction échoue ici plutôt que d'afficher un conseil faux.
const recette = (id: string) => {
  const r = findRecipe(id);
  if (!r) throw new Error(`Recette ${id} absente : revoir /blog/repas-a-emporter-travail.`);
  return r;
};
const PLATS: [string, string][] = [
  ['salade-lentilles', 'Froid ou tiède'],
  ['curry-corail', 'À réchauffer'],
  ['coleslaw-pois-chiches', 'Froid'],
  ['salade-riz-haricots', 'Froid'],
  ['chili-haricots', 'À réchauffer'],
  ['falafels-four', 'Froid ou réchauffé'],
  ['taboule', 'Froid'],
];
// Le texte dit que tous ces plats se préparent à l'avance : l'étiquette du catalogue doit le confirmer.
for (const [id] of PLATS) if (!recette(id).tags.includes('À préparer en avance')) throw new Error(`${id} n’est plus « à préparer en avance » : revoir /blog/repas-a-emporter-travail.`);
// Le texte dit : croûtons du coleslaw à part, salade de riz conseillée pour le déjeuner.
if (!JSON.stringify(recette('coleslaw-pois-chiches')).includes('sans les croûtons')) throw new Error('Le conseil des croûtons du coleslaw a changé : revoir /blog/repas-a-emporter-travail.');
if (!JSON.stringify(recette('salade-riz-haricots')).includes('déjeuner à emporter')) throw new Error('Le conseil « déjeuner à emporter » de la salade de riz a changé : revoir /blog/repas-a-emporter-travail.');

const parPortion = (id: string) => portionCost(recette(id));
const tries = [...PLATS].sort((a, b) => parPortion(a[0]) - parPortion(b[0]));
// Le texte dit que la salade de lentilles est la moins chère et le taboulé le plus cher des 7.
if (tries[0][0] !== 'salade-lentilles' || tries[tries.length - 1][0] !== 'taboule') throw new Error('Le plat le moins cher ou le plus cher a changé : revoir /blog/repas-a-emporter-travail.');
const moinsCher = cost(tries[0][0]);
const plusCher = cost(tries[tries.length - 1][0]);
// Une semaine de 5 déjeuners : les 5 plats les moins chers de la liste, une portion chacun.
const semaine = money(tries.slice(0, 5).reduce((s, [id]) => s + Math.round(parPortion(id) * 100) / 100, 0));
const tableau = tries.map(([id, service]) => `| [${recette(id).title}](/recettes/${id}) | ${service} | ${cost(id)} |`).join('\n');

export default {
  slug: 'repas-a-emporter-travail',
  title: 'Repas à emporter au travail pas cher : 7 plats à cuisiner en double au dîner',
  seoTitle: 'Repas à emporter au travail pas cher : 7 idées chiffrées',
  description: `Repas à emporter au travail pas cher : cuisinez le dîner en double. 7 plats sans viande de ${moinsCher} à ${plusCher} la portion, froids ou à réchauffer.`,
  lead: `Pour un repas à emporter au travail pas cher, cuisinez le dîner de la veille en double : nos 7 plats sans viande reviennent de ${moinsCher} à ${plusCher} la portion. Mettez les boîtes au réfrigérateur moins de 2 heures après la cuisson et mangez-les le lendemain midi.`,
  category: 'Budget',
  keywords: ['repas à emporter au travail pas cher', 'idée repas froid à emporter au travail', 'lunch box pas chère', 'lunch box végétarienne', 'comment garder sa lunch box au frais', 'restes du dîner pour le midi', 'combien coûte un déjeuner au travail', 'gamelle travail pas chère'],
  date: '2026-12-03',
  coverAlt: 'Repas à emporter au travail pas cher : un sac isotherme, une boîte de taboulé aux pois chiches et une boîte de salade de lentilles sur une table',
  body: `
@essentiel
- **Cuisinez le dîner en double** : 2 portions le soir, 2 boîtes pour le lendemain.
- **De ${moinsCher} à ${plusCher} la portion** pour nos 7 plats sans viande.
- **5 déjeuners pour ${semaine}** d’ingrédients, avec les 5 plats les moins chers.
- **Au réfrigérateur moins de 2 h** après la cuisson, puis dans un sac isotherme le matin.

@chiffres ${moinsCher} | la portion de salade de lentilles ; ${semaine} | pour 5 déjeuners maison ; 2 h | maximum avant le réfrigérateur

## Quel repas à emporter au travail pas cher choisir ?

Le plus économique est un dîner cuisiné en double qui supporte une nuit au frais : salade de légumes secs, céréales ou plat mijoté. Avec nos 7 recettes sans viande, une lunch box végétarienne revient de ${moinsCher} à ${plusCher} la portion d’ingrédients. Les voici, du moins cher au plus cher.

| Plat | Le midi | Coût par portion |
|---|---|---|
${tableau}

Coût estimé des ingrédients utilisés : prix relevés le 7 octobre 2026 sur carrefour.fr, marques distributeur, hors promotions.

@recette salade-lentilles | La moins chère de la liste. Elle se mange froide ou tiède, et la sauce au citron se tient bien jusqu’au lendemain.

@recette coleslaw-pois-chiches | Chou, carottes et pois chiches dans une sauce au yaourt. Gardez les croûtons à part et ajoutez-les au moment de manger.

@recette curry-corail | Un plat à réchauffer, qui épaissit au frais : ajoutez une cuillère d’eau avant de le passer au micro-ondes.

@cta-court Dans VégéBudget, comptez chaque boîte du midi comme une personne de plus dans « Nombre de personnes » : les portions et la liste de courses s’ajustent.

## Combien coûte un déjeuner au travail fait maison ?

Une lunch box pas chère faite maison revient de ${moinsCher} à ${plusCher} d’ingrédients par portion avec les plats de cette liste. Comparez avec ce que vous payez d’habitude pour un déjeuner.

- **Pour une semaine de 5 déjeuners**, avec les 5 plats les moins chers : ${semaine} d’ingrédients.
- **En caisse, vous achetez des paquets entiers** : le ticket de la première semaine peut dépasser ce total.
- **Mais les paquets resservent** : un sachet de lentilles vertes (${packPrice('green-lentils')}) fait plusieurs salades.

## Quels repas froids emporter au travail ?

![Salade de riz aux haricots rouges, au maïs et aux carottes](/images/recettes/salade-riz-haricots.jpg "La salade de riz aux haricots rouges : un déjeuner à emporter qui se mange froid.")

- **Froids** : [salade de riz aux haricots rouges](/recettes/salade-riz-haricots), [taboulé de pois chiches](/recettes/taboule), coleslaw. Pratiques quand le bureau n’a pas de micro-ondes.
- **Froids ou réchauffés** : les [falafels au four](/blog/falafel-au-four), avec leur sauce au yaourt à part.
- **À réchauffer** : [chili doux aux haricots rouges](/recettes/chili-haricots) et curry de lentilles.

Pas de four à la maison ? Voyez nos [repas sans four](/blog/repas-sans-four), à la poêle et à la casserole.

## Comment prévoir les restes du dîner pour le midi ?

Doublez les quantités de la recette : une seule cuisson, une seule vaisselle et deux repas.

- **Remplissez les boîtes avant de servir** : la portion du midi ne part pas au dîner.
- **Laissez tiédir** sans couvercle, puis fermez et rangez au réfrigérateur.
- **Sauce, croûtons, herbes à part** : ajoutez-les au moment de manger.

Pour cuisiner plusieurs plats d’un coup, suivez notre guide du [batch cooking pas cher](/blog/batch-cooking-pas-cher). Pour transformer les autres restes, voyez [que faire avec des restes](/blog/que-faire-avec-des-restes).

## Comment garder sa lunch box au frais jusqu’à midi ?

Le ministère de l’Agriculture conseille de mettre les plats faits maison au réfrigérateur au plus tard 2 heures après leur préparation, et de manger les restes dans les 48 heures. L’Anses donne la même limite de 2 heures à température ambiante.

- **Le matin**, sortez la boîte du réfrigérateur au dernier moment.
- **Sac isotherme** pour le trajet, avec un bloc réfrigérant si le trajet est long.
- **Au bureau**, mettez la boîte au réfrigérateur s’il y en a un.

> Pour la semaine entière, congelez une partie des portions le jour même : voyez [ce que l’on peut congeler](/blog/que-peut-on-congeler).

Pour varier les boîtes, voici trois autres dîners à préparer à l’avance.

@recettes minestrone-haricots, couscous-legumes, galettes-lentilles

@cta Prévoyez vos dîners de la semaine, portion du midi comprise
`,
  faq: [
    ['Combien de temps peut-on garder un plat cuisiné au réfrigérateur ?', 'Le ministère de l’Agriculture conseille de manger les restes de plats faits maison le plus vite possible, au plus tard dans les 48 heures, après les avoir mis au réfrigérateur moins de 2 heures après la cuisson.'],
    ['Comment garder sa lunch box au frais sans réfrigérateur au bureau ?', 'Sortez la boîte du réfrigérateur au dernier moment, transportez-la dans un sac isotherme avec un bloc réfrigérant, et choisissez un plat qui se mange froid comme une salade de légumes secs.'],
    ['Quel repas froid emporter au travail ?', 'Une salade de lentilles, un taboulé de pois chiches, une salade de riz aux haricots rouges ou un coleslaw de pois chiches : ils se préparent la veille et se mangent froids.'],
    ['Combien coûte une lunch box végétarienne faite maison ?', `Avec nos 7 plats sans viande cuisinés en double au dîner, une portion revient de ${moinsCher} à ${plusCher} d’ingrédients (prix relevés le 7 octobre 2026 sur carrefour.fr, marques distributeur, hors promotions). Ce n’est pas le montant payé en caisse, qui comprend des paquets entiers.`],
    ['Peut-on préparer ses lunch box pour toute la semaine ?', 'Au réfrigérateur, comptez 48 heures au plus. Pour la fin de la semaine, congelez les portions le jour de la cuisson et sortez-les la veille au réfrigérateur.'],
  ],
  sources: [
    ['Cuisiner fait maison : comment éviter les intoxications alimentaires (ministère de l’Agriculture)', 'https://agriculture.gouv.fr/cuisiner-fait-maison-comment-eviter-les-intoxications-alimentaires'],
    ['Conseils d’hygiène en cuisine : dix gestes simples pour prévenir les risques microbiologiques (Anses)', 'https://www.anses.fr/fr/article/conseils-dhygiene-cuisine-dix-gestes-simples-prevenir-risques-microbiologiques'],
    ['La chaîne du froid : comment ne pas la rompre (DGCCRF, ministère de l’Économie)', 'https://www.economie.gouv.fr/particuliers/la-chaine-du-froid-comment-ne-pas-la-rompre'],
    ['Les bonnes pratiques de la congélation (ministère de l’Agriculture)', 'https://agriculture.gouv.fr/les-bonnes-pratiques-de-la-congelation'],
  ],
} satisfies Article;
