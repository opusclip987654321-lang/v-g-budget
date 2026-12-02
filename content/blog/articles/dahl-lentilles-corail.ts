import type { Article } from '@/lib/blog-articles';
import { amountPrice, cost, kiloPrice, packPrice } from '@/lib/blog-cost';
import { ingredients } from '@/lib/catalog';
import { money } from '@/lib/planner';
import { findRecipe, portionCost } from '@/lib/seo';

// Dahl de lentilles corail : tout est calculé à partir de la recette curry-corail de lib/catalog.ts (écrite pour 2)
// et des prix du catalogue. Si la recette change, la construction échoue ici plutôt que d'afficher un faux chiffre.
const dahl = findRecipe('curry-corail');
if (!dahl) throw new Error('Recette curry-corail absente : revoir /blog/dahl-lentilles-corail.');
const qte = (id: string) => {
  const x = dahl.ingredients.find(v => v.id === id);
  if (!x) throw new Error(`${id} absent de curry-corail : revoir /blog/dahl-lentilles-corail.`);
  return x.qty;
};
const prixDe = (id: string, qty: number) => {
  const i = ingredients.find(v => v.id === id);
  if (!i) throw new Error(`${id} absent du catalogue : revoir /blog/dahl-lentilles-corail.`);
  return i.price / i.pack * qty;
};
const etapes = dahl.steps.join(' ');
if (!etapes.includes('15 minutes') || !etapes.includes('{350 ml}') || dahl.minutes !== 25) throw new Error('Temps ou quantité d’eau de curry-corail changés : revoir /blog/dahl-lentilles-corail.');
if (ingredients.find(i => i.id === 'spinach')?.name !== 'Épinards surgelés') throw new Error('Les épinards du catalogue ne sont plus surgelés : revoir /blog/dahl-lentilles-corail.');

// Coût par portion, par poste. Le dernier poste prend le reste pour que la somme tombe juste.
const portion = (id: string) => Math.round(prixDe(id, qte(id)) / 2 * 100) / 100;
const total = portionCost(dahl);
const lentilles = portion('red-lentils');
const riz = portion('rice');
const coco = portion('coconut');
const reste = Math.round((total - lentilles - riz - coco) * 100) / 100;
const sansCoco = money(Math.round((total - coco) * 100) / 100);
// Nombre de dîners pour 2 tirés d'un paquet de lentilles corail.
const paquet = ingredients.find(i => i.id === 'red-lentils')?.pack ?? 0;
const diners = Math.floor(paquet / qte('red-lentils'));
if (diners < 2) throw new Error('Un paquet de lentilles corail ne fait plus 2 dîners : revoir /blog/dahl-lentilles-corail.');

export default {
  slug: 'dahl-lentilles-corail',
  title: 'Dahl de lentilles corail au lait de coco et aux épinards : la recette pas chère',
  seoTitle: 'Dahl de lentilles corail au lait de coco et aux épinards',
  description: `Dahl de lentilles corail pour 2 en 25 min, sans trempage : lait de coco, épinards, riz. ${cost('curry-corail')} la portion, le détail des prix et une version sans coco.`,
  lead: `Un dahl de lentilles corail se prépare en 25 min, sans trempage : les lentilles mijotent 20 min avec de l’oignon, du curry, des tomates, des épinards et un peu de lait de coco. Servi avec du riz, il revient à ${cost('curry-corail')} la portion.`,
  category: 'Recettes',
  keywords: ['dahl de lentilles corail', 'dahl lentilles corail lait de coco', 'dahl lentilles corail épinards', 'dahl c’est quoi', 'dahl avec quoi manger', 'faut-il faire tremper les lentilles corail', 'temps de cuisson lentilles corail', 'dahl sans lait de coco'],
  date: '2026-12-02',
  coverAlt: 'Dahl de lentilles corail aux épinards dans une casserole, à côté d’un bol de riz, d’un sachet de lentilles, d’une boîte de lait de coco et d’un oignon',
  body: `
@essentiel
- **Pas de trempage** : les lentilles corail cuisent directement dans la sauce.
- **25 min en tout**, dans une seule casserole, plus le riz.
- **${cost('curry-corail')} la portion**, riz compris ; ${sansCoco} sans lait de coco.
- **Un paquet de lentilles** (${packPrice('red-lentils')}) fait ${diners} dîners pour 2.

@chiffres ${cost('curry-corail')} | la portion, riz compris ; 10 min | de cuisson des lentilles corail ; 2 fois | par semaine, des légumes secs (Manger Bouger)

## Dahl de lentilles corail aux épinards : la recette pour 2

@recette curry-corail | Des lentilles corail mijotées avec de l’oignon, du curry et des tomates, puis des épinards et du lait de coco en fin de cuisson. Sur le site, la recette s’appelle « curry de lentilles corail » : c’est un dahl.

1. **Lancez le riz** (${qte('rice')} g) et rincez ${qte('red-lentils')} g de lentilles corail.
2. **Faites revenir** l’oignon émincé dans l’huile, 3 min.
3. **Ajoutez** le curry, ${qte('tomato')} g de tomates concassées, les lentilles et 350 ml d’eau. Laissez mijoter 15 min en remuant.
4. **Ajoutez** ${qte('spinach')} g d’épinards surgelés et ${qte('coconut')} ml de lait de coco, puis laissez cuire 5 min. Salez et servez sur le riz.

Le dahl épaissit en refroidissant : ajoutez un peu d’eau au réchauffage.

## Combien coûte un dahl de lentilles corail ?

| Pour une portion | Coût |
|---|---|
| Lentilles corail (${qte('red-lentils') / 2} g) | ${money(lentilles)} |
| Riz (${qte('rice') / 2} g) | ${money(riz)} |
| Lait de coco (${qte('coconut') / 2} ml) | ${money(coco)} |
| Épinards, tomates, oignon, épices | ${money(reste)} |
| **Total** | **${cost('curry-corail')}** |

Coût estimé des ingrédients utilisés : prix relevés le 7 octobre 2026 sur carrefour.fr, marques distributeur, hors promotions. En caisse, vous payez les paquets entiers : le lait de coco (${packPrice('coconut')}) et le sachet d’épinards (${kiloPrice('spinach')}) serviront à d’autres dîners.

@cta-court Indiquez à VégéBudget le lait de coco et les épinards qui vous restent : il prévoit vos dîners de la semaine selon votre budget, avec la liste de courses chiffrée.

## Faut-il faire tremper les lentilles corail ?

Non. Selon l’Ademe, les lentilles se cuisent sans trempage, contrairement aux pois chiches et aux haricots. Manger Bouger indique environ 10 min de cuisson pour les lentilles corail.

- **Rincez-les** avant la cuisson.
- **Remuez** de temps en temps : elles se défont et épaississent la sauce, c’est voulu.
- **Salez à la fin**, comme dans la recette.

Tous les temps de cuisson sont dans notre tableau des [légumes secs : trempage et cuisson](/blog/cuisson-legumes-secs).

## Peut-on faire un dahl sans lait de coco ?

![Velouté de courge et de lentilles corail dans un bol](/images/recettes/courge-lentilles.jpg "Le velouté de courge : lentilles corail et curry, sans lait de coco.")

Oui. Remplacez le lait de coco par la même quantité d’eau : la portion passe à ${sansCoco}, pour un dahl moins doux.

- **Avec de la courge** : notre [velouté de courge et de lentilles corail](/recettes/courge-lentilles) reprend la même base, sans coco.
- **Avec plus de tomates** : la sauce sera plus acidulée.
- **Avec des épinards frais** : ajoutez-les en toute fin de cuisson.

## Avec quoi manger un dahl ?

- **Du riz**, comme dans la recette : ${amountPrice('rice', qte('rice') / 2)} la portion.
- **Du pain** ou une galette, pour saucer.
- **De la semoule**, si vous en avez au placard.
- **Un yaourt nature ou végétal** à côté, pour adoucir les épices.

Avec le riz, vous avez dans la même assiette des légumes secs, une céréale et des légumes. Plus d’idées dans nos [recettes de lentilles pas chères](/blog/recettes-lentilles-pas-cheres).

## Combien de temps se garde un dahl ?

Le ministère de l’Agriculture conseille de mettre les restes faits maison au réfrigérateur moins de 2 heures après la cuisson, dans une boîte fermée, et de les manger en 48 heures au plus.

> Pour plus longtemps, congelez le dahl en portions une fois refroidi, le jour même. Ne recongelez jamais un plat décongelé, rappelle le ministère.

Doubler les quantités le dimanche fait gagner un soir : voyez notre guide du [batch cooking pas cher](/blog/batch-cooking-pas-cher). Et pour varier, trois autres dîners aux lentilles.

@recettes courge-lentilles, bolognaise-lentilles, mijote-lentilles

@cta Organisez vos dîners de la semaine selon votre budget
`,
  faq: [
    ['Un dahl, c’est quoi ? Faut-il écrire dal ou dhal ?', 'Un dahl est un plat de légumes secs, souvent des lentilles, mijotés avec des épices. On l’écrit aussi dal ou dhal.'],
    ['Combien de temps cuisent les lentilles corail ?', 'Environ 10 minutes selon Manger Bouger, sans trempage. Dans un dahl, comptez 15 à 20 minutes de mijotage pour qu’elles se défassent et épaississent la sauce.'],
    ['Épinards frais ou surgelés pour un dahl ?', 'Les deux conviennent. Les surgelés s’ajoutent sans les décongeler et se dosent facilement ; les frais s’ajoutent en toute fin de cuisson.'],
    ['Peut-on remplacer les lentilles corail par des lentilles vertes ?', 'Oui, mais elles cuisent plus longtemps et gardent leur forme : le dahl sera moins lisse. Ajoutez de l’eau en cours de cuisson si besoin.'],
    ['Le dahl se congèle-t-il ?', 'Oui. Congelez-le en portions une fois refroidi, le jour de la cuisson, puis réchauffez-le avec un peu d’eau. Ne le recongelez pas après décongélation.'],
  ],
  sources: [
    ['Les légumes secs aux petits oignons, infographie (Ademe)', 'https://librairie.ademe.fr/cadic/7383/infographie-legumes-secs-202209.pdf'],
    ['Augmenter les légumes secs (Manger Bouger, Santé publique France)', 'https://www.mangerbouger.fr/l-essentiel/les-recommandations-sur-l-alimentation-l-activite-physique-et-la-sedentarite/augmenter/augmenter-les-legumes-secs'],
    ['Cuisiner fait maison : comment éviter les intoxications alimentaires (ministère de l’Agriculture)', 'https://agriculture.gouv.fr/cuisiner-fait-maison-comment-eviter-les-intoxications-alimentaires'],
    ['Les bonnes pratiques de la congélation (ministère de l’Agriculture)', 'https://agriculture.gouv.fr/les-bonnes-pratiques-de-la-congelation'],
    ['Pourquoi ne faut-il pas recongeler un produit décongelé ? (ministère de l’Agriculture)', 'https://agriculture.gouv.fr/pourquoi-ne-faut-il-pas-recongeler-un-produit-decongele'],
  ],
} satisfies Article;
