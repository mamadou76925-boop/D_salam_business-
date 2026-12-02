// ===== Catalogue de DAROU SALAM BUSINESS =====
// Ce fichier contient les produits visibles par TOUS les clients.
// Pour le mettre à jour : espace admin > Sauvegarde > « Télécharger produits.js », puis remplacer ce fichier.

window.CATEGORIES = [
  { id: 'telephones',  nom: 'Téléphones',  icone: 'bi-phone',        desc: 'Smartphones neufs et garantis' },
  { id: 'accessoires', nom: 'Accessoires', icone: 'bi-headphones',   desc: 'Chargeurs, écouteurs, coques, protections' },
  { id: 'parfums',     nom: 'Parfums',     icone: 'bi-droplet-half', desc: 'Parfums et huiles parfumées' }
];

// Changer cette valeur force les navigateurs à recharger le catalogue de ce fichier.
window.PRODUITS_VERSION = '2026-12-01';

window.PRODUITS_PAR_DEFAUT = [
  { id: 1,  cat: 'telephones',  nom: 'iPhone 13 128 Go',   desc: 'Écran OLED 6,1", puce A15, double caméra 12 Mpx. Livré avec câble de charge.', prix: 380000, stock: 3,  image: null, vedette: true,  actif: true },
  { id: 2,  cat: 'telephones',  nom: 'Samsung Galaxy A15', desc: 'Écran 6,5" AMOLED, batterie 5000 mAh, triple caméra 50 Mpx, 128 Go.',          prix: 110000, stock: 6,  image: null, vedette: true,  actif: true },
  { id: 3,  cat: 'telephones',  nom: 'Tecno Spark 20',     desc: 'Écran 6,6" 90 Hz, 256 Go de stockage, charge rapide 18 W.',                    prix: 85000,  stock: 8,  image: null, vedette: false, actif: true },
  { id: 4,  cat: 'telephones',  nom: 'Infinix Hot 40',     desc: 'Écran 6,78" 120 Hz, batterie 5000 mAh, 256 Go.',                                prix: 95000,  stock: 5,  image: null, vedette: false, actif: true },
  { id: 5,  cat: 'accessoires', nom: 'Chargeur rapide 20 W', desc: 'Prise USB-C 20 W avec câble. Compatible iPhone et Android.',                  prix: 6000,   stock: 40, image: null, vedette: true,  actif: true },
  { id: 6,  cat: 'accessoires', nom: 'Écouteurs Bluetooth', desc: 'Sans fil, boîtier de charge, autonomie 20 h avec le boîtier.',                 prix: 12000,  stock: 25, image: null, vedette: true,  actif: true },
  { id: 7,  cat: 'accessoires', nom: 'Coque de protection', desc: 'Coque antichoc transparente. Précisez votre modèle dans le message de commande.', prix: 3000, stock: 60, image: null, vedette: false, actif: true },
  { id: 8,  cat: 'accessoires', nom: 'Protège-écran verre trempé', desc: 'Verre trempé 9H anti-rayures. Précisez votre modèle dans le message.',   prix: 2500,   stock: 80, image: null, vedette: false, actif: true },
  { id: 9,  cat: 'parfums',     nom: 'Oud Royal 50 ml',    desc: 'Parfum boisé et profond, tenue longue durée. Pour homme.',                      prix: 25000,  stock: 12, image: null, vedette: true,  actif: true },
  { id: 10, cat: 'parfums',     nom: 'Musc Blanc 50 ml',   desc: 'Parfum doux et propre, notes de musc et de fleurs blanches. Mixte.',            prix: 15000,  stock: 15, image: null, vedette: false, actif: true },
  { id: 11, cat: 'parfums',     nom: 'Rose Ambrée 50 ml',  desc: 'Parfum floral et chaud, rose, ambre et vanille. Pour femme.',                   prix: 18000,  stock: 10, image: null, vedette: true,  actif: true },
  { id: 12, cat: 'parfums',     nom: 'Huile parfumée Jasmin 12 ml', desc: 'Huile parfumée sans alcool, format roll-on facile à emporter.',        prix: 8000,   stock: 30, image: null, vedette: false, actif: true }
];
