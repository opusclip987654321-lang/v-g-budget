import { money } from './planner';
import { findFoyer, menuFoyer } from './menu-foyer';

// Encadré « menu de la semaine en PDF gratuit » posé au milieu des pages qui reçoivent des clics Google
// (action Loop Agent agent-mxwxn3edxvfz, validée par Walid le 02/01/2027). Liste relevée dans Search Console
// le 02/01/2027 (10 pages les plus cliquées sur 28 jours). Chaque lundi, ajouter toute page qui dépasse 2 clics.
// Les vues de l'encadré, les clics sur le bouton et les adresses laissées sont comptés page par page
// (événements pdf_vu, pdf_clic, pdf_adresse) et lus dans GET /api/menu-gratuit → encadre_pdf.
export const PDF_OFFRE_PAGES = [
  '/recettes/semoule-pois',
  '/blog/recette-placard',
  '/blog/recettes-haricots-blancs',
  '/blog/cuisson-legumes-secs',
  '/blog/fruits-legumes-decembre',
  '/blog/menu-semaine-pas-cher',
  '/blog/recettes-lentilles-pas-cheres',
  '/blog/recettes-petits-pois-surgeles',
  '/blog/devenir-flexitarien',
  '/blog/marque-distributeur-ou-grande-marque',
];
export const hasPdfOffre = (path: string) => PDF_OFFRE_PAGES.includes(path);

// Le cadeau : le menu pour 4 (pour 2 sur l'article « menu semaine pas cher », écrit pour 2 adultes), dont le montant
// vient du même calcul que le PDF (il suit donc le catalogue).
export function pdfOffre(path = '') {
  const people = path === '/blog/menu-semaine-pas-cher' ? 2 : 4;
  const f = findFoyer(people === 2 ? '2-personnes' : '4-personnes')!;
  const total = money(menuFoyer(f).achat);
  return { foyer: f.slug, label: f.pour, title: `5 dîners végétariens pour ${people} à ${total} : le menu et la liste de courses à imprimer (PDF gratuit).` };
}
