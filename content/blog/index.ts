import type { Article } from '@/lib/blog-articles';
import mangerBioPasCher from './articles/manger-bio-pas-cher';
import circuitCourt from './articles/circuit-court';
import codeOeufs from './articles/code-oeufs';
import fruitsLegumesDeSaison from './articles/fruits-legumes-de-saison';
import labelBioAb from './articles/label-bio-ab';
import bienEtreAnimalEtiquettes from './articles/bien-etre-animal-etiquettes';
import proteinesVegetales from './articles/proteines-vegetales';
import menuSemainePasCher from './articles/menu-semaine-pas-cher';
import gaspillageAlimentaire from './articles/gaspillage-alimentaire';
import recettesLentillesPasCheres from './articles/recettes-lentilles-pas-cheres';
import repasPasCherPour2 from './articles/repas-pas-cher-pour-2';
import recettesPoisChiches from './articles/recettes-pois-chiches';
import queMangerFinDeMois from './articles/que-manger-fin-de-mois';
import courgeRecetteFacile from './articles/courge-recette-facile';
import remplacerLaViandePasCher from './articles/remplacer-la-viande-pas-cher';
import courses50EurosParSemaine from './articles/courses-50-euros-par-semaine';
import legumesSurgelesPrix from './articles/legumes-surgeles-prix';
import fruitsLegumesNovembre from './articles/fruits-legumes-novembre';
import soupeMaisonPasChere from './articles/soupe-maison-pas-chere';
import comparerPrixAuKilo from './articles/comparer-prix-au-kilo';
import batchCookingPasCher from './articles/batch-cooking-pas-cher';
import recetteChouBlancPasCher from './articles/recette-chou-blanc-pas-cher';
import rizVegetarienPasCher from './articles/riz-vegetarien-pas-cher';
import queFaireAvecDesRestes from './articles/que-faire-avec-des-restes';
import listeCoursesEtudiant from './articles/liste-courses-etudiant';
import cuissonLegumesSecs from './articles/cuisson-legumes-secs';
import repasVegetarienFamillePasCher from './articles/repas-vegetarien-famille-pas-cher';
import commentCuisinerLeTofu from './articles/comment-cuisiner-le-tofu';
import marqueDistributeurOuGrandeMarque from './articles/marque-distributeur-ou-grande-marque';
import recettesPatesPasCheres from './articles/recettes-pates-pas-cheres';
import fruitsLegumesDecembre from './articles/fruits-legumes-decembre';
import recettesHaricotsBlancs from './articles/recettes-haricots-blancs';
import repasSansFour from './articles/repas-sans-four';
import quePeutOnCongeler from './articles/que-peut-on-congeler';
import dinerLegerPasCher from './articles/diner-leger-pas-cher';
import budgetCoursesCoupleParMois from './articles/budget-courses-couple-par-mois';
import menuVegetarienHiver from './articles/menu-vegetarien-hiver';
import devenirFlexitarien from './articles/devenir-flexitarien';
import listeCoursesDeBase from './articles/liste-courses-de-base';
import ferVegetarien from './articles/fer-vegetarien';
import repasPasCherUnePersonne from './articles/repas-pas-cher-une-personne';
import planifierMenusSemaine from './articles/planifier-menus-semaine';
import falafelAuFour from './articles/falafel-au-four';
import dahlLentillesCorail from './articles/dahl-lentilles-corail';
import repasAEmporterTravail from './articles/repas-a-emporter-travail';
import recettesPetitsPoisSurgeles from './articles/recettes-petits-pois-surgeles';
import recettePlacard from './articles/recette-placard';
import dinerEntreAmisVegetarien from './articles/diner-entre-amis-vegetarien';
import recettesHaricotsRouges from './articles/recettes-haricots-rouges';
import recettesPommesDeTerrePasCheres from './articles/recettes-pommes-de-terre-pas-cheres';
import queFaireAvecDuPainDur from './articles/que-faire-avec-du-pain-dur';
import cassouletVegetarien from './articles/cassoulet-vegetarien';
import recettesCarottesPasCheres from './articles/recettes-carottes-pas-cheres';
import galettesDeLentilles from './articles/galettes-de-lentilles';
import queFaireAvecDesOignons from './articles/que-faire-avec-des-oignons';
import queFaireAvecUneBoiteDeTomates from './articles/que-faire-avec-une-boite-de-tomates';
import soupeDeLentillesCorail from './articles/soupe-de-lentilles-corail';

// Articles du blog : un fichier par article dans ./articles (les 9 premiers datent du 7 octobre 2026),
// illustration dans public/images/blog/<slug>.svg et .jpg. Ajouter chaque nouvel article à la fin de la liste.
// Mode d'emploi : content/blog/CONSIGNES.md. Contrôle : pnpm check:blog.

export const dailyArticles: Article[] = [
  mangerBioPasCher,
  circuitCourt,
  codeOeufs,
  fruitsLegumesDeSaison,
  labelBioAb,
  bienEtreAnimalEtiquettes,
  proteinesVegetales,
  menuSemainePasCher,
  gaspillageAlimentaire,
  recettesLentillesPasCheres,
  repasPasCherPour2,
  recettesPoisChiches,
  queMangerFinDeMois,
  courgeRecetteFacile,
  remplacerLaViandePasCher,
  courses50EurosParSemaine,
  legumesSurgelesPrix,
  fruitsLegumesNovembre,
  soupeMaisonPasChere,
  comparerPrixAuKilo,
  batchCookingPasCher,
  recetteChouBlancPasCher,
  rizVegetarienPasCher,
  queFaireAvecDesRestes,
  listeCoursesEtudiant,
  planifierMenusSemaine,
  cuissonLegumesSecs,
  repasVegetarienFamillePasCher,
  commentCuisinerLeTofu,
  marqueDistributeurOuGrandeMarque,
  recettesPatesPasCheres,
  fruitsLegumesDecembre,
  recettesHaricotsBlancs,
  repasSansFour,
  quePeutOnCongeler,
  dinerLegerPasCher,
  budgetCoursesCoupleParMois,
  menuVegetarienHiver,
  devenirFlexitarien,
  listeCoursesDeBase,
  ferVegetarien,
  repasPasCherUnePersonne,
  falafelAuFour,
  dahlLentillesCorail,
  repasAEmporterTravail,
  recettesPetitsPoisSurgeles,
  recettePlacard,
  dinerEntreAmisVegetarien,
  recettesHaricotsRouges,
  recettesPommesDeTerrePasCheres,
  queFaireAvecDuPainDur,
  cassouletVegetarien,
  recettesCarottesPasCheres,
  galettesDeLentilles,
  queFaireAvecDesOignons,
  queFaireAvecUneBoiteDeTomates,
  soupeDeLentillesCorail,
];
