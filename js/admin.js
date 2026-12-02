// Espace gérant : connexion, gestion des produits, commandes, sauvegarde.
// ATTENTION : cette protection est faite dans le navigateur. Elle cache l'espace admin aux visiteurs
// curieux, mais ce n'est pas une vraie sécurité (il faudrait un serveur pour cela).
(function () {
  'use strict';
  const D = window.DSB;
  const { $, esc, fcfa, lire, ecrire, produits, sauverProduits, CATS, STATUTS, MODES, lienWa, toast, visuel } = D;

  // On ne stocke jamais le mot de passe en clair : seulement son empreinte SHA-256 (avec un sel)
  const SEL = 'dsb-sel-2026:';
  const EMPREINTE = '1daa5c2cbf77c612e15f2ebafd2fac0ee165e49f0915320465fcaeae0f6d6ae6';
  async function sha256(texte) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(texte));
    return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
  }

  let onglet = 'produits';
  let edition = null;      // null = liste, 'new' = nouveau produit, sinon id du produit modifié
  let imageTmp;            // undefined = inchangée, null = retirée, texte = nouvelle image
  const racine = $('#admin');
  const connecte = () => sessionStorage.getItem('dsb_admin') === '1';

  // ---------- Écran de connexion ----------
  function vueLogin() {
    racine.innerHTML =
      '<div class="container d-flex align-items-center justify-content-center" style="min-height:100vh;background:var(--nuit);max-width:none">' +
      '<form id="form-login" class="panneau w-100" style="max-width:380px"><h1 class="h4 fw-bold mb-1">Espace gérant</h1><p class="text-muted">DAROU SALAM BUSINESS</p>' +
      '<div id="erreur-login" class="alert alert-danger py-2" hidden></div>' +
      '<div class="mb-3"><label class="form-label" for="mdp">Mot de passe</label><input type="password" class="form-control" id="mdp" required autofocus autocomplete="current-password"></div>' +
      '<button class="btn btn-marque w-100" type="submit">Se connecter</button><a class="d-block text-center mt-3 small" href="index.html">Retour au site</a></form></div>';
  }

  // ---------- Structure de l'admin ----------
  function vueAdmin() {
    const lien = (id, ico, txt) => '<a href="#" class="lien ' + (onglet === id ? 'actif' : '') + '" data-onglet="' + id + '"><i class="bi ' + ico + '"></i> ' + txt + '</a>';
    racine.innerHTML =
      '<div class="admin-layout"><aside class="admin-menu"><span class="marque">DAROU SALAM<br><small class="fw-normal opacity-75">Espace gérant</small></span>' +
      lien('produits', 'bi-box-seam', 'Produits') + lien('commandes', 'bi-receipt', 'Commandes') + lien('sauvegarde', 'bi-cloud-arrow-down', 'Sauvegarde') +
      '<hr class="border-secondary"><a class="lien" href="index.html" target="_blank"><i class="bi bi-box-arrow-up-right"></i> Voir le site</a>' +
      '<a href="#" class="lien" data-action="deconnexion"><i class="bi bi-box-arrow-left"></i> Déconnexion</a></aside>' +
      '<div class="admin-contenu" id="contenu"></div></div>';
    const c = $('#contenu');
    if (onglet === 'produits') c.innerHTML = edition === null ? vueProduits() : vueFormulaire();
    else if (onglet === 'commandes') c.innerHTML = vueCommandes();
    else c.innerHTML = vueSauvegarde();
  }

  // ---------- Produits ----------
  function vueProduits() {
    const ps = produits().slice().sort((a, b) => b.id - a.id);
    return '<div class="d-flex justify-content-between align-items-center mb-3"><h1 class="h3 fw-bold m-0">Produits</h1>' +
      '<button class="btn btn-marque" data-action="nouveau"><i class="bi bi-plus-lg"></i> Ajouter un produit</button></div>' +
      '<div class="panneau p-0"><div class="table-responsive"><table class="table align-middle mb-0"><thead><tr><th></th><th>Produit</th><th>Catégorie</th><th>Prix</th><th>Stock</th><th>Statut</th><th></th></tr></thead><tbody>' +
      ps.map((p) => {
        const cat = CATS.find((c) => c.id === p.cat) || {};
        return '<tr><td>' + visuel(p, 'miniature') + '</td><td class="fw-medium">' + esc(p.nom) + (p.vedette ? ' <i class="bi bi-star-fill text-warning" title="En vedette"></i>' : '') + '</td>' +
          '<td>' + esc(cat.nom) + '</td><td>' + fcfa(p.prix) + '</td><td>' + p.stock + '</td>' +
          '<td>' + (p.actif ? '<span class="badge text-bg-success">Visible</span>' : '<span class="badge text-bg-secondary">Masqué</span>') + '</td>' +
          '<td class="text-end text-nowrap"><button class="btn btn-sm btn-outline-dark" data-action="modifier" data-id="' + p.id + '">Modifier</button> ' +
          '<button class="btn btn-sm btn-outline-danger" data-action="supprimer" data-id="' + p.id + '" aria-label="Supprimer ' + esc(p.nom) + '"><i class="bi bi-trash"></i></button></td></tr>';
      }).join('') + '</tbody></table></div></div>';
  }

  function vueFormulaire() {
    const p = edition === 'new'
      ? { cat: CATS[0].id, nom: '', desc: '', prix: '', stock: 0, image: null, vedette: false, actif: true }
      : produits().find((x) => x.id === edition);
    const img = imageTmp === undefined ? p.image : imageTmp;
    return '<h1 class="h3 fw-bold mb-3">' + (edition === 'new' ? 'Ajouter un produit' : 'Modifier un produit') + '</h1>' +
      '<form id="form-produit" class="panneau" style="max-width:760px" novalidate>' +
      '<div class="mb-3"><label class="form-label" for="f-nom">Nom du produit</label><input class="form-control" id="f-nom" name="nom" value="' + esc(p.nom) + '" required maxlength="150"></div>' +
      '<div class="row g-3 mb-3"><div class="col-md-4"><label class="form-label" for="f-cat">Catégorie</label><select class="form-select" id="f-cat" name="cat">' +
      CATS.map((c) => '<option value="' + c.id + '" ' + (c.id === p.cat ? 'selected' : '') + '>' + esc(c.nom) + '</option>').join('') + '</select></div>' +
      '<div class="col-md-4"><label class="form-label" for="f-prix">Prix (FCFA)</label><input type="number" class="form-control" id="f-prix" name="prix" value="' + esc(p.prix) + '" min="1" step="1" required></div>' +
      '<div class="col-md-4"><label class="form-label" for="f-stock">Stock</label><input type="number" class="form-control" id="f-stock" name="stock" value="' + esc(p.stock) + '" min="0" step="1" required></div></div>' +
      '<div class="mb-3"><label class="form-label" for="f-desc">Description</label><textarea class="form-control" id="f-desc" name="desc" rows="4">' + esc(p.desc) + '</textarea></div>' +
      '<div class="mb-3"><label class="form-label" for="f-image">Photo du produit (JPG, PNG ou WEBP, réduite automatiquement)</label>' +
      (img ? '<div class="d-flex align-items-center gap-3 mb-2"><img class="miniature" src="' + esc(img) + '" alt=""><button type="button" class="btn btn-sm btn-outline-danger" data-action="retirer-image">Retirer la photo</button></div>' : '') +
      '<input type="file" class="form-control" id="f-image" accept="image/jpeg,image/png,image/webp"></div>' +
      '<div class="d-flex gap-4 mb-4"><div class="form-check"><input class="form-check-input" type="checkbox" name="actif" id="f-actif" ' + (p.actif ? 'checked' : '') + '><label class="form-check-label" for="f-actif">Visible dans la boutique</label></div>' +
      '<div class="form-check"><input class="form-check-input" type="checkbox" name="vedette" id="f-vedette" ' + (p.vedette ? 'checked' : '') + '><label class="form-check-label" for="f-vedette">En vedette sur l\'accueil</label></div></div>' +
      '<div id="erreur-produit" class="alert alert-danger py-2" hidden></div>' +
      '<button class="btn btn-marque" type="submit">Enregistrer</button> <button type="button" class="btn btn-outline-dark" data-action="annuler">Annuler</button></form>';
  }

  function redimensionner(fichier) {
    return new Promise((ok, ko) => {
      const img = new Image(), url = URL.createObjectURL(fichier);
      img.onload = () => {
        const k = Math.min(1, 800 / Math.max(img.width, img.height));
        const c = document.createElement('canvas');
        c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(url);
        ok(c.toDataURL('image/jpeg', 0.8));
      };
      img.onerror = () => ko(new Error('image'));
      img.src = url;
    });
  }

  function enregistrerProduit(form) {
    const f = new FormData(form);
    const nom = (f.get('nom') || '').trim(), prix = Number(f.get('prix')), stock = Number(f.get('stock'));
    const err = $('#erreur-produit');
    const msgs = [];
    if (!nom) msgs.push('Le nom est obligatoire.');
    if (!Number.isInteger(prix) || prix < 1) msgs.push('Le prix doit être un nombre entier en FCFA.');
    if (!Number.isInteger(stock) || stock < 0) msgs.push('Le stock doit être un nombre entier (0 ou plus).');
    if (msgs.length) { err.textContent = msgs.join(' '); err.hidden = false; return; }
    const liste = produits();
    const ancien = edition === 'new' ? null : liste.find((x) => x.id === edition);
    const item = {
      id: ancien ? ancien.id : liste.reduce((m, x) => Math.max(m, x.id), 0) + 1,
      cat: f.get('cat'), nom: nom, desc: (f.get('desc') || '').trim(), prix: prix, stock: stock,
      image: imageTmp === undefined ? (ancien ? ancien.image : null) : imageTmp,
      vedette: f.get('vedette') === 'on', actif: f.get('actif') === 'on'
    };
    if (ancien) liste[liste.indexOf(ancien)] = item; else liste.push(item);
    if (!sauverProduits(liste)) return;
    toast(ancien ? 'Produit modifié.' : 'Produit ajouté.');
    edition = null; imageTmp = undefined; vueAdmin();
  }

  // ---------- Commandes (enregistrées dans CE navigateur) ----------
  function vueCommandes() {
    const cmds = lire('dsb_commandes', []);
    const ca = cmds.filter((c) => c.statut !== 'annulee').reduce((t, c) => t + c.total, 0);
    return '<h1 class="h3 fw-bold mb-1">Commandes</h1>' +
      '<p class="text-muted">Commandes passées depuis cet appareil et ce navigateur. Les commandes des clients vous arrivent par WhatsApp.</p>' +
      '<div class="row g-3 mb-4"><div class="col-6 col-lg-3"><div class="stat"><div class="n">' + cmds.length + '</div><div class="l">Commandes</div></div></div>' +
      '<div class="col-6 col-lg-3"><div class="stat"><div class="n">' + cmds.filter((c) => c.statut === 'en_attente').length + '</div><div class="l">En attente</div></div></div>' +
      '<div class="col-12 col-lg-6"><div class="stat"><div class="n">' + fcfa(ca) + '</div><div class="l">Chiffre d\'affaires (hors annulées)</div></div></div></div>' +
      (cmds.length ? '' : '<div class="panneau text-center text-muted">Aucune commande enregistrée sur cet appareil.</div>') +
      cmds.map((c, i) => {
        const st = STATUTS[c.statut];
        const tel = c.tel.replace(/\D/g, '');
        return '<div class="panneau mb-3"><div class="d-flex flex-wrap justify-content-between gap-2"><div><strong>' + esc(c.numero) + '</strong> ' +
          '<span class="badge text-bg-' + st[1] + '">' + st[0] + '</span><br><small class="text-muted">' + new Date(c.date).toLocaleString('fr-FR') + '</small></div>' +
          '<div class="prix">' + fcfa(c.total) + '</div></div><hr>' +
          c.lignes.map((l) => '<div>' + l.q + ' × ' + esc(l.nom) + ' <small class="text-muted">(' + fcfa(l.prix) + ')</small></div>').join('') +
          '<p class="mt-2 mb-1"><strong>' + esc(c.nom) + '</strong> · <a href="tel:+' + tel + '">' + esc(c.tel) + '</a><br>' + esc(c.adresse) + ', ' + esc(c.ville) + '<br>' + esc(MODES[c.paiement]) + (c.message ? '<br>' + esc(c.message) : '') + '</p>' +
          '<div class="d-flex flex-wrap gap-2 align-items-center"><select class="form-select form-select-sm" style="width:auto" data-statut="' + i + '" aria-label="Statut">' +
          Object.keys(STATUTS).map((k) => '<option value="' + k + '" ' + (c.statut === k ? 'selected' : '') + '>' + STATUTS[k][0] + '</option>').join('') + '</select>' +
          '<a class="btn btn-success btn-sm" target="_blank" rel="noopener" href="' + lienWa('Bonjour ' + c.nom + ', concernant votre commande ' + c.numero + ' chez DAROU SALAM BUSINESS.', tel) + '"><i class="bi bi-whatsapp"></i> Écrire au client</a></div></div>';
      }).join('');
  }

  function changerStatut(i, nouveau) {
    const cmds = lire('dsb_commandes', []);
    const c = cmds[i];
    if (!c || c.statut === nouveau) return;
    const ps = produits();
    // Annuler remet les articles en stock ; réactiver les retire de nouveau
    if (nouveau === 'annulee' || c.statut === 'annulee') {
      const sens = nouveau === 'annulee' ? 1 : -1;
      c.lignes.forEach((l) => { const p = ps.find((x) => x.id === l.id); if (p) p.stock = Math.max(0, p.stock + sens * l.q); });
      sauverProduits(ps);
    }
    c.statut = nouveau;
    ecrire('dsb_commandes', cmds);
    toast('Statut mis à jour : ' + STATUTS[nouveau][0] + '.');
    vueAdmin();
  }

  // ---------- Sauvegarde ----------
  function vueSauvegarde() {
    return '<h1 class="h3 fw-bold mb-3">Sauvegarde et mise en ligne</h1>' +
      '<div class="panneau mb-3" style="max-width:760px"><h2 class="h5 fw-bold">Publier vos modifications pour tous les clients</h2>' +
      '<p>Les produits que vous modifiez ici sont enregistrés dans <strong>ce navigateur</strong> uniquement. Pour que tous les clients les voient :</p>' +
      '<ol><li>Cliquez sur « Télécharger produits.js ».</li><li>Remplacez le fichier <code>js/produits.js</code> du site par celui-ci.</li></ol>' +
      '<button class="btn btn-marque" data-action="exporter"><i class="bi bi-download"></i> Télécharger produits.js</button></div>' +
      '<div class="panneau" style="max-width:760px"><h2 class="h5 fw-bold">Revenir au catalogue du fichier</h2>' +
      '<p>Efface les modifications de produits faites dans ce navigateur et les commandes de test enregistrées ici.</p>' +
      '<button class="btn btn-outline-danger" data-action="reinitialiser">Tout réinitialiser</button></div>';
  }

  function exporter() {
    const version = new Date().toISOString();
    const texte = "// Catalogue généré depuis l'espace gérant le " + new Date().toLocaleString('fr-FR') + "\n" +
      'window.CATEGORIES = ' + JSON.stringify(CATS, null, 2) + ';\n' +
      'window.PRODUITS_VERSION = ' + JSON.stringify(version) + ';\n' +
      'window.PRODUITS_PAR_DEFAUT = ' + JSON.stringify(produits(), null, 2) + ';\n';
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([texte], { type: 'text/javascript' }));
    a.download = 'produits.js';
    a.click();
    URL.revokeObjectURL(a.href);
  }

  // ---------- Événements ----------
  racine.addEventListener('submit', async (ev) => {
    ev.preventDefault();
    if (ev.target.id === 'form-login') {
      const err = $('#erreur-login');
      if (!window.crypto || !crypto.subtle) { err.textContent = 'Ouvrez le site via http://localhost ou un hébergement HTTPS pour vous connecter.'; err.hidden = false; return; }
      const h = await sha256(SEL + $('#mdp').value);
      if (h === EMPREINTE) { sessionStorage.setItem('dsb_admin', '1'); vueAdmin(); }
      else { err.textContent = 'Mot de passe incorrect.'; err.hidden = false; }
    }
    if (ev.target.id === 'form-produit') enregistrerProduit(ev.target);
  });

  racine.addEventListener('click', (ev) => {
    const o = ev.target.closest('[data-onglet]');
    if (o) { ev.preventDefault(); onglet = o.dataset.onglet; edition = null; imageTmp = undefined; vueAdmin(); return; }
    const b = ev.target.closest('[data-action]');
    if (!b) return;
    ev.preventDefault();
    const id = Number(b.dataset.id);
    switch (b.dataset.action) {
      case 'deconnexion': sessionStorage.removeItem('dsb_admin'); vueLogin(); break;
      case 'nouveau': edition = 'new'; imageTmp = undefined; vueAdmin(); break;
      case 'modifier': edition = id; imageTmp = undefined; vueAdmin(); break;
      case 'annuler': edition = null; imageTmp = undefined; vueAdmin(); break;
      case 'retirer-image': imageTmp = null; vueAdmin(); break;
      case 'supprimer':
        if (confirm('Supprimer ce produit ?')) { sauverProduits(produits().filter((p) => p.id !== id)); toast('Produit supprimé.'); vueAdmin(); }
        break;
      case 'exporter': exporter(); break;
      case 'reinitialiser':
        if (confirm('Effacer les modifications et les commandes enregistrées dans ce navigateur ?')) {
          ['dsb_produits', 'dsb_commandes', 'dsb_panier'].forEach((k) => localStorage.removeItem(k));
          toast('Réinitialisé.'); vueAdmin();
        }
        break;
    }
  });

  racine.addEventListener('change', async (ev) => {
    if (ev.target.id === 'f-image' && ev.target.files[0]) {
      try {
        // On garde ce qui est déjà saisi dans le formulaire avant de recharger l'affichage
        const sauve = new FormData($('#form-produit'));
        imageTmp = await redimensionner(ev.target.files[0]);
        vueAdmin();
        const f = $('#form-produit');
        ['nom', 'cat', 'prix', 'stock', 'desc'].forEach((k) => { f.elements[k].value = sauve.get(k); });
        f.elements.actif.checked = sauve.get('actif') === 'on';
        f.elements.vedette.checked = sauve.get('vedette') === 'on';
      } catch (e) { toast('Image illisible. Essayez un autre fichier.', 'danger'); }
    }
    if (ev.target.dataset.statut !== undefined) changerStatut(Number(ev.target.dataset.statut), ev.target.value);
  });

  connecte() ? vueAdmin() : vueLogin();
})();
