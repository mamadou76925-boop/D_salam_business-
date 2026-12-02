# DAROU SALAM BUSINESS : site HTML / CSS / JavaScript (sans PHP)

Aucune installation : double-cliquez sur `index.html` (ou utilisez l'extension Live Server de VS Code).
Internet est nécessaire pour charger Bootstrap, les icônes et les polices.

## Fichiers
- `index.html`, `boutique.html`, `produit.html`, `panier.html`, `commande.html`, `contact.html` : pages clients
- `admin.html` : espace gérant (mot de passe demandé)
- `js/produits.js` : le catalogue (visible par tous les clients)
- `js/app.js` : panier, affichage des produits, commande, WhatsApp
- `js/admin.js` : gestion des produits et des commandes
- `css/style.css`, `images/` : design et photos de l'accueil

## Comment ça marche
- Le panier et les commandes sont gardés dans le navigateur (localStorage).
- La commande du client est envoyée au gérant par **WhatsApp** (77 671 42 45) : c'est ce message qui fait arriver la commande à la boutique.
- Le catalogue vient de `js/produits.js`.

## Modifier les produits pour tous les clients
1. `admin.html` > connexion > onglet Produits : ajouter, modifier, supprimer.
2. Onglet Sauvegarde > « Télécharger produits.js ».
3. Remplacer `js/produits.js` du site par ce fichier.

## Limites à connaître (site sans serveur)
- Les modifications faites dans l'admin ne sont visibles que dans ce navigateur, tant que `produits.js` n'est pas remplacé.
- Le mot de passe admin est vérifié dans le navigateur : il masque l'espace admin, mais ce n'est pas une vraie sécurité.
- Les commandes ne sont pas stockées sur un serveur : le gérant les reçoit par WhatsApp. Pour les enregistrer en base de données, il faut la version PHP/MySQL.
