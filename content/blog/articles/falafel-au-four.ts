import type { Article } from '@/lib/blog-articles';
import { amountPrice, cost, packPrice } from '@/lib/blog-cost';
import { ingredients } from '@/lib/catalog';
import { money } from '@/lib/planner';
import { findRecipe, portionCost } from '@/lib/seo';

// Falafels au four : tout est calculé à partir de la recette falafels-four de lib/catalog.ts (écrite pour 2)
// et des prix du catalogue. Si la recette change, la construction échoue ici plutôt que d'afficher un faux chiffre.
const recette = (id: string) => {
  const r = findRecipe(id);
  if (!r) throw new Error(`Recette ${id} absente : revoir /blog/falafel-au-four.`);
  return r;
};
const falafels = recette('falafels-four');
const qte = (id: string) => {
  const x = falafels.ingredients.find(v => v.id === id);
  if (!x) throw new Error(`${id} absent de falafels-four : revoir /blog/falafel-au-four.`);
  return x.qty;
};
const prixDe = (id: string, qty: number) => {
  const i = ingredients.find(v => v.id === id);
  if (!i) throw new Error(`${id} absent du catalogue : revoir /blog/falafel-au-four.`);
  return i.price / i.pack * qty;
};

// Une boîte de pois chiches égouttés = la recette entière (10 boulettes pour 2).
const boite = ingredients.find(i => i.id === 'chickpeas')?.pack;
if (qte('chickpeas') !== boite) throw new Error('La recette ne prend plus exactement une boîte de pois chiches : revoir /blog/falafel-au-four.');
if (!falafels.steps.join(' ').includes('{10 boulettes}') || !falafels.steps.join(' ').includes('200 °C')) throw new Error('Nombre de boulettes ou température changés : revoir /blog/falafel-au-four.');
if (falafels.minutes > 45) throw new Error('Temps de la recette changé : revoir /blog/falafel-au-four.');

// Coût par portion : les boulettes seules, puis l'accompagnement (semoule, carottes, sauce).
const BOULETTES = ['chickpeas', 'flour', 'onion', 'garlic', 'parsley', 'cumin', 'oil', 'salt'];
const ACCOMP = ['couscous', 'carrot', 'yogurt', 'lemon'];
for (const x of falafels.ingredients) if (![...BOULETTES, ...ACCOMP].includes(x.id)) throw new Error(`Ingrédient ${x.id} non classé : revoir /blog/falafel-au-four.`);
const total = portionCost(falafels);
const boulettes = Math.round(BOULETTES.reduce((s, id) => s + prixDe(id, qte(id)), 0) / 2 * 100) / 100;
const accomp = Math.round((total - boulettes) * 100) / 100;

export default {
  slug: 'falafel-au-four',
  title: 'Falafel au four avec des pois chiches en boîte : la recette sans friteuse',
  seoTitle: 'Falafel au four : la recette avec des pois chiches en boîte',
  description: `Falafel au four avec une boîte de pois chiches : 20 min à 200 °C, sans friteuse ni mixeur. Les gestes pour qu’ils tiennent, et ${cost('falafels-four')} la portion.`,
  lead: `Pour des falafels au four, une boîte de pois chiches suffit : séchez-les, écrasez-les finement avec un peu de farine, puis faites cuire 10 boulettes 20 min à 200 °C en les retournant à mi-cuisson. Le dîner complet pour 2, avec semoule et carottes râpées, revient à ${cost('falafels-four')} la portion.`,
  category: 'Recettes',
  keywords: ['falafel au four', 'falafels maison au four', 'falafel pois chiches en boîte', 'falafel sans friteuse', 'pourquoi mes falafels s’effritent', 'combien de temps cuire des falafels au four', 'congeler des falafels', 'falafel sans mixeur', 'avec quoi manger des falafels'],
  date: '2026-12-01',
  coverAlt: 'Falafel au four : une plaque de boulettes dorées, une assiette de semoule et de carottes râpées, une boîte de pois chiches et une sauce au yaourt',
  body: `
@essentiel
- **Une boîte de pois chiches** (${packPrice('chickpeas')}) donne 10 falafels, de quoi faire un dîner pour 2.
- **Sans friteuse ni mixeur** : une fourchette, une plaque et 20 min à 200 °C.
- **Pour qu’ils tiennent** : pois chiches bien secs, écrasés finement, et de la farine.
- **${cost('falafels-four')} la portion** pour le repas complet, avec semoule, carottes et sauce.

@chiffres ${cost('falafels-four')} | la portion, repas complet ; 20 min | de four à 200 °C ; 2 fois | par semaine, légumes secs (Manger Bouger)

## Falafel au four : la recette et le temps de cuisson

@recette falafels-four | Des boulettes de pois chiches, d’oignon, d’ail et de persil, dorées au four et servies sur de la semoule avec des carottes râpées et une sauce au yaourt citronnée.

1. **Préchauffez** le four à 200 °C. Rincez les pois chiches, égouttez-les et séchez-les dans un torchon propre.
2. **Écrasez-les** à la fourchette ou au presse-purée, jusqu’à ce qu’il ne reste presque plus de pois entiers.
3. **Ajoutez** l’oignon, l’ail et le persil hachés, ${qte('flour')} g de farine, le cumin, le sel et un filet d’huile.
4. **Formez 10 boulettes** un peu aplaties, posez-les sur du papier cuisson et badigeonnez-les d’huile.
5. **Faites cuire 20 min**, en les retournant à mi-cuisson.

Pendant la cuisson, préparez la semoule, râpez les carottes et mélangez le yaourt de soja avec le citron.

## Peut-on faire des falafels avec des pois chiches en boîte ?

Oui. La recette traditionnelle part de pois chiches secs trempés, crus, puis mixés. Les pois chiches en boîte sont déjà cuits et gorgés d’eau : seuls, ils donnent une pâte molle. Il suffit de les sécher et d’ajouter de la farine pour qu’elle se tienne.

L’avantage : pas de trempage la veille, pas de mixeur, et le dîner se décide le soir même. Pour cuire vous-même des pois chiches secs, suivez notre guide de [cuisson des légumes secs](/blog/cuisson-legumes-secs).

@cta-court Une boîte de pois chiches, c’est un dîner pour 2 : ajoutez ces falafels à vos menus dans VégéBudget, qui prévoit vos dîners de la semaine selon votre budget, avec la liste de courses chiffrée.

## Pourquoi mes falafels s’effritent ?

- **Les pois chiches sont mouillés** : séchez-les bien dans un torchon avant de les écraser.
- **Il reste des pois entiers** : écrasez plus finement, la pâte doit être presque lisse.
- **Il manque de la farine** : les ${qte('flour')} g de la recette servent de liant.
- **La pâte est trop sèche** : ajoutez 1 cuillère à soupe d’eau, pas plus.
- **Vous les retournez trop tôt** : attendez la mi-cuisson, quand le dessous est doré.

## Combien coûtent des falafels maison ?

| Pour une portion | Coût |
|---|---|
| 5 falafels | ${money(boulettes)} |
| Semoule, carottes et sauce | ${money(accomp)} |
| **Repas complet** | **${cost('falafels-four')}** |

Coût estimé des ingrédients utilisés : prix relevés le 7 octobre 2026 sur carrefour.fr, marques distributeur, hors promotions.

L’ingrédient le plus cher est la boîte de pois chiches : ${amountPrice('chickpeas', qte('chickpeas'))} pour toute la recette. En caisse, comptez aussi les paquets entiers (farine, semoule, cumin), qui serviront pour d’autres dîners.

## Avec quoi manger des falafels ?

![Un saladier de taboulé aux pois chiches, tomates, concombre et persil](/images/recettes/taboule.jpg "Le taboulé de pois chiches se sert froid, à côté des falafels.")

- **Sur de la semoule** avec des carottes râpées, comme dans la recette.
- **Dans un pain pita** ou une tortilla, avec la sauce au yaourt.
- **Avec une salade de chou**, comme notre [coleslaw de chou et de pois chiches](/recettes/coleslaw-pois-chiches).
- **Avec un taboulé** : voyez notre [taboulé de pois chiches](/recettes/taboule).

Plus d’idées dans nos [recettes de pois chiches faciles](/blog/recettes-pois-chiches).

## Comment conserver et congeler des falafels ?

Le ministère de l’Agriculture conseille de ranger les restes faits maison au réfrigérateur, dans une boîte fermée, moins de 2 heures après la cuisson, et de les manger en 48 heures au plus.

> Pour plus longtemps, congelez-les une fois refroidis, le jour même. Ne recongelez jamais un aliment décongelé, rappelle le ministère. Réchauffez-les quelques minutes au four pour qu’ils restent dorés.

Pour cuisiner le dimanche et manger toute la semaine, lisez notre guide du [batch cooking pas cher](/blog/batch-cooking-pas-cher). Et pour varier, voici trois autres dîners à base de pois chiches.

@recettes pois-chiches-rotis, harira-pois-chiches, epinards-pois-chiches

@cta Organisez vos dîners de la semaine selon votre budget
`,
  faq: [
    ['Combien de temps cuire des falafels au four ?', 'Comptez 20 minutes à 200 °C sur une plaque recouverte de papier cuisson, en retournant les falafels à mi-cuisson. Badigeonnez-les d’un peu d’huile avant de les enfourner pour qu’ils dorent.'],
    ['Faut-il de la farine dans les falafels ?', `Avec des pois chiches en boîte, oui : ils sont déjà cuits et humides, et la farine lie la pâte. Notre recette en met ${qte('flour')} g pour une boîte. Avec des pois chiches secs trempés et crus, la farine n’est pas toujours nécessaire.`],
    ['Pois chiches secs ou en conserve pour les falafels ?', 'Les pois chiches secs trempés une nuit donnent la texture traditionnelle, mais il faut un mixeur et s’y prendre la veille. Les pois chiches en boîte marchent au four, à condition de bien les sécher et d’ajouter de la farine.'],
    ['Peut-on congeler des falafels ?', 'Oui. Congelez les falafels cuits une fois refroidis, le jour de la cuisson, puis réchauffez-les au four. Ne recongelez pas des falafels déjà décongelés.'],
    ['Avec quoi manger des falafels ?', 'Sur de la semoule avec des carottes râpées et une sauce au yaourt citronnée, dans un pain pita, ou avec une salade de chou ou un taboulé.'],
  ],
  sources: [
    ['Augmenter les légumes secs (Manger Bouger)', 'https://www.mangerbouger.fr/manger-mieux/a-tout-age-et-a-chaque-etape-de-la-vie/les-recommandations-alimentaires-pour-les-adultes/augmenter/augmenter-les-legumes-secs'],
    ['Cuisiner fait maison : comment éviter les intoxications alimentaires (ministère de l’Agriculture)', 'https://agriculture.gouv.fr/cuisiner-fait-maison-comment-eviter-les-intoxications-alimentaires'],
    ['Les bonnes pratiques de la congélation (ministère de l’Agriculture)', 'https://agriculture.gouv.fr/les-bonnes-pratiques-de-la-congelation'],
    ['Pourquoi ne faut-il pas recongeler un produit décongelé ? (ministère de l’Agriculture)', 'https://agriculture.gouv.fr/pourquoi-ne-faut-il-pas-recongeler-un-produit-decongele'],
  ],
} satisfies Article;
