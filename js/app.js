// Scripts communs du site : données, panier, mise en page et logique de chaque page.
(function () {
  'use strict';

  // ---------- Informations de l'entreprise ----------
  const SITE = {
    nom: 'DAROU SALAM BUSINESS',
    tel: '77 671 42 45',
    telLien: '+221776714245',
    wa: '221776714245',
    adresse: 'Mbacké Tableau Thiabi, Sénégal',
    gerant: 'Zora Fall'
  };
  const CATS = window.CATEGORIES;
  const MODES = { livraison: 'Paiement à la livraison', wave: 'Wave', orange_money: 'Orange Money' };
  const STATUTS = { en_attente: ['En attente', 'warning'], confirmee: ['Confirmée', 'primary'], livree: ['Livrée', 'success'], annulee: ['Annulée', 'secondary'] };

  // ---------- Outils ----------
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fcfa = (n) => new Intl.NumberFormat('fr-FR').format(n).replace(/[\u202f\u00a0]/g, ' ') + ' FCFA';
  const lienWa = (txt, num) => 'https://wa.me/' + (num || SITE.wa) + (txt ? '?text=' + encodeURIComponent(txt) : '');

  // ---------- Stockage (localStorage = mémoire du navigateur) ----------
  function lire(cle, defaut) {
    try { const v = JSON.parse(localStorage.getItem(cle)); return v == null ? defaut : v; } catch (e) { return defaut; }
  }
  function ecrire(cle, valeur) {
    try { localStorage.setItem(cle, JSON.stringify(valeur)); return true; }
    catch (e) { alert("Enregistrement impossible : la mémoire du navigateur est pleine (photos trop lourdes ?)."); return false; }
  }

  // Produits : on prend la copie du navigateur si elle correspond à la version du fichier produits.js
  function produits() {
    const s = lire('dsb_produits', null);
    if (s && s.version === window.PRODUITS_VERSION) return s.items;
    return window.PRODUITS_PAR_DEFAUT.map((p) => Object.assign({}, p));
  }
  function sauverProduits(items) { return ecrire('dsb_produits', { version: window.PRODUITS_VERSION, items: items }); }

  // ---------- Panier : { idProduit: quantité } ----------
  const panier = () => lire('dsb_panier', {});
  function lignes() {
    const c = panier(), ps = produits();
    return Object.keys(c).map((id) => {
      const p = ps.find((x) => String(x.id) === id && x.actif);
      if (!p || p.stock < 1) return null;
      const q = Math.min(c[id], p.stock);
      return Object.assign({}, p, { q: q, sous: q * p.prix });
    }).filter(Boolean);
  }
  const total = (ls) => ls.reduce((t, l) => t + l.sous, 0);
  const nbArticles = () => Object.values(panier()).reduce((a, b) => a + b, 0);

  function ajouter(id, q) {
    const p = produits().find((x) => x.id === id && x.actif);
    if (!p || p.stock < 1) { toast('Ce produit n\'est pas disponible.', 'danger'); return; }
    const c = panier();
    c[id] = Math.min((c[id] || 0) + (q || 1), p.stock);
    ecrire('dsb_panier', c);
    majBadge();
    toast(p.nom + ' ajouté au panier.');
  }

  // ---------- Affichage ----------
  function visuel(p, classe) {
    if (p.image) return '<img src="' + esc(p.image) + '" alt="' + esc(p.nom) + '" class="' + (classe || '') + '" loading="lazy">';
    const cat = CATS.find((c) => c.id === p.cat) || {};
    return '<div class="visuel-vide ' + (classe || '') + '" aria-hidden="true"><i class="bi ' + esc(cat.icone || 'bi-box-seam') + '"></i></div>';
  }

  function carte(p) {
    const cat = CATS.find((c) => c.id === p.cat) || {};
    const lien = 'produit.html?id=' + p.id;
    let etat = '';
    if (p.stock < 1) etat = '<span class="rupture">Rupture de stock</span>';
    else if (p.stock <= 3) etat = '<span class="stock-bas">Plus que ' + p.stock + ' en stock</span>';
    return '<article class="carte-produit"><a class="visuel" href="' + lien + '">' + visuel(p) + '</a>' +
      '<div class="corps"><span class="cat">' + esc(cat.nom) + '</span>' +
      '<h3><a href="' + lien + '">' + esc(p.nom) + '</a></h3>' +
      '<span class="prix">' + fcfa(p.prix) + '</span>' + etat +
      (p.stock >= 1 ? '<button class="btn btn-marque btn-sm w-100 mt-auto" data-ajouter="' + p.id + '"><i class="bi bi-bag-plus"></i> Ajouter au panier</button>' : '') +
      '</div></article>';
  }
  const grille = (liste, classes) => liste.map((p) => '<div class="' + (classes || 'col-6 col-md-4 col-lg-3') + '">' + carte(p) + '</div>').join('');

  function toast(msg, type) {
    let zone = $('#toasts');
    if (!zone) { zone = document.createElement('div'); zone.id = 'toasts'; zone.className = 'toast-zone'; document.body.appendChild(zone); }
    const t = document.createElement('div');
    t.className = 'toast-msg ' + (type === 'danger' ? 'erreur' : '');
    t.setAttribute('role', 'status');
    t.textContent = msg;
    zone.appendChild(t);
    setTimeout(() => t.remove(), 3500);
  }

  function majBadge() {
    const b = $('#badge-panier');
    if (!b) return;
    const n = nbArticles();
    b.textContent = n;
    b.hidden = n === 0;
  }

  // ---------- Mise en page commune (menu + pied de page) ----------
  function mettreEnPage(pageCourante) {
    // La fiche produit met « Boutique » en évidence dans le menu, la commande met « Panier »
    const page = { produit: 'boutique', commande: 'panier' }[pageCourante] || pageCourante;
    const lien = (id, href, txt) => '<li class="nav-item"><a class="nav-link ' + (page === id ? 'actif' : '') + '" href="' + href + '">' + txt + '</a></li>';
    $('#site-nav').outerHTML =
      '<nav class="navbar navbar-expand-lg site-nav sticky-top"><div class="container">' +
      '<a class="navbar-brand" href="index.html">DAROU SALAM <span>BUSINESS</span></a>' +
      '<button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#menu" aria-controls="menu" aria-expanded="false" aria-label="Ouvrir le menu"><span class="navbar-toggler-icon"></span></button>' +
      '<div class="collapse navbar-collapse" id="menu"><ul class="navbar-nav ms-auto align-items-lg-center gap-lg-1">' +
      lien('accueil', 'index.html', 'Accueil') + lien('boutique', 'boutique.html', 'Boutique') + lien('contact', 'contact.html', 'Contact') +
      '<li class="nav-item ms-lg-2"><a class="nav-link ' + (page === 'panier' ? 'actif' : '') + '" href="panier.html"><i class="bi bi-bag"></i> Panier <span id="badge-panier" class="badge badge-panier rounded-pill" hidden>0</span></a></li>' +
      '</ul></div></div></nav>';
    $('#site-footer').outerHTML =
      '<footer class="site-footer"><div class="container"><div class="row g-4">' +
      '<div class="col-md-5"><h2>' + SITE.nom + '</h2><p>Téléphones, accessoires et parfums. Commande en ligne, livraison et paiement à la livraison.</p></div>' +
      '<div class="col-md-3"><h2>Liens rapides</h2><ul class="list-unstyled m-0"><li><a href="boutique.html">Boutique</a></li><li><a href="panier.html">Mon panier</a></li><li><a href="contact.html">Contact</a></li></ul></div>' +
      '<div class="col-md-4"><h2>Nous trouver</h2><p class="mb-1"><i class="bi bi-geo-alt"></i>' + SITE.adresse + '</p>' +
      '<p class="mb-1"><i class="bi bi-telephone"></i><a href="tel:' + SITE.telLien + '">' + SITE.tel + '</a></p>' +
      '<p class="mb-0"><i class="bi bi-person"></i>Gérant : ' + SITE.gerant + '</p></div></div>' +
      '<div class="copy">&copy; ' + new Date().getFullYear() + ' ' + SITE.nom + '. Tous droits réservés. <a href="admin.html" class="ms-2">Espace gérant</a></div></div></footer>' +
      '<a class="btn-wa-flottant" href="' + lienWa('Bonjour ' + SITE.nom + ", j'ai une question.") + '" target="_blank" rel="noopener" aria-label="Discuter sur WhatsApp"><i class="bi bi-whatsapp"></i></a>';
    majBadge();
  }

  // ---------- Logique de chaque page ----------
  const pages = {};

  pages.accueil = function () {
    $('#categories').innerHTML = CATS.map((c) =>
      '<div class="col-lg-4"><a class="carte-categorie" href="boutique.html?cat=' + c.id + '"><span class="ico"><i class="bi ' + c.icone + '"></i></span>' +
      '<span><strong>' + esc(c.nom) + '</strong><small>' + esc(c.desc) + '</small></span></a></div>').join('');
    const v = produits().filter((p) => p.actif && p.vedette).slice(0, 8);
    $('#vedettes').innerHTML = v.length ? grille(v) : '<p class="text-muted">Aucun produit en vedette pour le moment.</p>';
  };

  pages.boutique = function () {
    const params = new URLSearchParams(location.search);
    const cat = params.get('cat') || '', q = (params.get('q') || '').trim(), tri = params.get('tri') || 'recent';
    $('#filtres-cat').innerHTML =
      '<a class="btn btn-sm ' + (cat === '' ? 'btn-dark' : 'btn-outline-dark') + '" href="boutique.html">Tout</a>' +
      CATS.map((c) => '<a class="btn btn-sm ' + (cat === c.id ? 'btn-dark' : 'btn-outline-dark') + '" href="boutique.html?cat=' + c.id + '">' + esc(c.nom) + '</a>').join('');
    if (cat) $('#champ-cat').value = cat;
    $('#champ-q').value = q;
    $('#champ-tri').value = tri;

    let liste = produits().filter((p) => p.actif);
    if (cat) liste = liste.filter((p) => p.cat === cat);
    if (q) { const m = q.toLowerCase(); liste = liste.filter((p) => (p.nom + ' ' + p.desc).toLowerCase().includes(m)); }
    const ordres = {
      recent: (a, b) => b.id - a.id,
      prix_asc: (a, b) => a.prix - b.prix,
      prix_desc: (a, b) => b.prix - a.prix,
      nom: (a, b) => a.nom.localeCompare(b.nom, 'fr')
    };
    liste.sort(ordres[tri] || ordres.recent);
    $('#compte').textContent = liste.length + ' produit' + (liste.length > 1 ? 's' : '') + ' disponible' + (liste.length > 1 ? 's' : '');
    $('#liste').innerHTML = liste.length ? grille(liste) :
      '<div class="col-12"><div class="panneau text-center"><p class="mb-2">Aucun produit ne correspond à votre recherche.</p><a class="btn btn-outline-dark" href="boutique.html">Voir tous les produits</a></div></div>';
  };

  pages.produit = function () {
    const id = Number(new URLSearchParams(location.search).get('id'));
    const ps = produits();
    const p = ps.find((x) => x.id === id && x.actif);
    const zone = $('#fiche');
    if (!p) {
      zone.innerHTML = '<div class="panneau text-center"><p>Ce produit n\'existe pas ou n\'est plus en vente.</p><a class="btn btn-marque" href="boutique.html">Retour à la boutique</a></div>';
      return;
    }
    document.title = p.nom + ' | ' + SITE.nom;
    const cat = CATS.find((c) => c.id === p.cat) || {};
    const dispo = p.stock < 1
      ? '<p class="rupture fs-6">Rupture de stock. Contactez-nous pour savoir quand il revient.</p>'
      : '<p class="' + (p.stock <= 3 ? 'stock-bas' : 'text-success') + ' fw-medium">' + (p.stock <= 3 ? 'Plus que ' + p.stock + ' en stock' : 'En stock') + '</p>' +
        '<div class="d-flex flex-wrap gap-2 align-items-end"><div class="qte"><label for="quantite" class="form-label small mb-1">Quantité</label>' +
        '<input type="number" class="form-control" id="quantite" value="1" min="1" max="' + p.stock + '"></div>' +
        '<button class="btn btn-marque btn-lg" id="btn-ajouter"><i class="bi bi-bag-plus"></i> Ajouter au panier</button></div>';
    zone.innerHTML =
      '<nav class="mb-3" aria-label="Fil d\'Ariane"><small><a href="boutique.html">Boutique</a> / <a href="boutique.html?cat=' + p.cat + '">' + esc(cat.nom) + '</a> / ' + esc(p.nom) + '</small></nav>' +
      '<div class="row g-4"><div class="col-md-5"><div class="fiche-image">' + visuel(p) + '</div></div>' +
      '<div class="col-md-7"><h1 class="h2 fw-bold">' + esc(p.nom) + '</h1><p class="prix fs-3 my-2">' + fcfa(p.prix) + '</p>' +
      '<p>' + esc(p.desc).replace(/\n/g, '<br>') + '</p>' + dispo +
      '<a class="btn btn-outline-dark mt-3" target="_blank" rel="noopener" href="' + lienWa('Bonjour, je suis intéressé par : ' + p.nom + ' (' + fcfa(p.prix) + ')') + '"><i class="bi bi-whatsapp"></i> Poser une question sur WhatsApp</a></div></div>';
    const b = $('#btn-ajouter');
    if (b) b.addEventListener('click', () => ajouter(p.id, Math.max(1, parseInt($('#quantite').value, 10) || 1)));

    const sim = ps.filter((x) => x.actif && x.cat === p.cat && x.id !== p.id).slice(0, 4);
    if (sim.length) $('#similaires').innerHTML = '<h2 class="h4 fw-bold mt-5 mb-3">Dans la même catégorie</h2><div class="row g-3">' + grille(sim, 'col-6 col-md-3') + '</div>';
  };

  pages.panier = function () {
    const zone = $('#contenu-panier');
    function afficher() {
      const ls = lignes();
      majBadge();
      if (!ls.length) {
        zone.innerHTML = '<div class="panneau text-center py-5"><i class="bi bi-bag fs-1 text-muted"></i><p class="my-3">Votre panier est vide.</p><a class="btn btn-marque" href="boutique.html">Découvrir la boutique</a></div>';
        return;
      }
      zone.innerHTML = '<div class="row g-4"><div class="col-lg-8"><div class="panneau py-2">' +
        ls.map((l) =>
          '<div class="ligne-panier"><div class="vignette">' + visuel(l) + '</div><div>' +
          '<a class="fw-bold text-decoration-none text-dark" href="produit.html?id=' + l.id + '">' + esc(l.nom) + '</a>' +
          '<div class="text-muted small">' + fcfa(l.prix) + " l'unité</div><div class=\"prix mt-1\">" + fcfa(l.sous) + '</div></div>' +
          '<div class="actions d-flex gap-2 align-items-center">' +
          '<input type="number" class="form-control form-control-sm" style="width:72px" min="1" max="' + l.stock + '" value="' + l.q + '" data-qte="' + l.id + '" aria-label="Quantité de ' + esc(l.nom) + '">' +
          '<button class="btn btn-sm btn-outline-danger" data-retirer="' + l.id + '" aria-label="Retirer ' + esc(l.nom) + '"><i class="bi bi-trash"></i></button></div></div>').join('') +
        '</div><button class="btn btn-link text-danger p-0 mt-3" id="vider">Vider le panier</button></div>' +
        '<div class="col-lg-4"><div class="panneau"><h2 class="h5 fw-bold">Récapitulatif</h2>' +
        '<div class="d-flex justify-content-between my-3"><span>Total</span><span class="prix">' + fcfa(total(ls)) + '</span></div>' +
        '<p class="small text-muted">Les frais de livraison sont confirmés par le gérant lors de son appel.</p>' +
        '<a class="btn btn-marque w-100 btn-lg" href="commande.html">Passer la commande</a>' +
        '<a class="btn btn-outline-dark w-100 mt-2" href="boutique.html">Continuer mes achats</a></div></div></div>';
    }
    zone.addEventListener('change', (ev) => {
      const id = ev.target.dataset.qte;
      if (!id) return;
      const c = panier();
      c[id] = Math.max(1, Math.min(parseInt(ev.target.value, 10) || 1, Number(ev.target.max)));
      ecrire('dsb_panier', c);
      afficher();
    });
    zone.addEventListener('click', (ev) => {
      const b = ev.target.closest('button');
      if (!b) return;
      const c = panier();
      if (b.dataset.retirer) { delete c[b.dataset.retirer]; ecrire('dsb_panier', c); afficher(); }
      if (b.id === 'vider') { ecrire('dsb_panier', {}); afficher(); }
    });
    afficher();
  };

  pages.commande = function () {
    const ls = lignes();
    if (!ls.length && !sessionStorage.getItem('dsb_derniere')) { location.replace('panier.html'); return; }
    const form = $('#form-commande');

    function recap(l) {
      $('#recap').innerHTML = l.map((x) => '<div class="d-flex justify-content-between py-2 border-bottom"><span>' + x.q + ' × ' + esc(x.nom) + '</span><span>' + fcfa(x.sous) + '</span></div>').join('') +
        '<div class="d-flex justify-content-between mt-3"><strong>Total</strong><span class="prix">' + fcfa(total(l)) + '</span></div>';
    }
    if (ls.length) recap(ls);

    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const f = new FormData(form);
      const v = { nom: (f.get('nom') || '').trim(), tel: (f.get('telephone') || '').trim(), adresse: (f.get('adresse') || '').trim(),
                  ville: (f.get('ville') || '').trim(), paiement: f.get('paiement'), message: (f.get('message') || '').trim() };
      const chiffres = v.tel.replace(/\D/g, '').replace(/^221/, '');
      const regles = { nom: v.nom.length >= 2, telephone: /^7\d{8}$/.test(chiffres), adresse: v.adresse.length >= 5, ville: v.ville.length >= 2 };
      let ok = true;
      Object.keys(regles).forEach((k) => { const c = form.elements[k]; c.classList.toggle('is-invalid', !regles[k]); if (!regles[k]) ok = false; });
      if (!ok) { form.querySelector('.is-invalid').focus(); return; }

      // On revérifie le stock au moment de valider, puis on le diminue
      const ps = produits();
      const l2 = lignes();
      for (const l of l2) {
        const p = ps.find((x) => x.id === l.id);
        if (!p || p.stock < l.q) { toast('Stock insuffisant pour ' + l.nom + '. Mettez à jour votre panier.', 'danger'); return; }
      }
      l2.forEach((l) => { ps.find((x) => x.id === l.id).stock -= l.q; });
      sauverProduits(ps);

      const d = new Date();
      const numero = 'DSB-' + String(d.getFullYear()).slice(2) + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0') + '-' + Math.random().toString(16).slice(2, 6).toUpperCase();
      const telFmt = '+221 ' + chiffres.slice(0, 2) + ' ' + chiffres.slice(2, 5) + ' ' + chiffres.slice(5, 7) + ' ' + chiffres.slice(7, 9);
      const cmd = { numero: numero, date: d.toISOString(), nom: v.nom, tel: telFmt, adresse: v.adresse, ville: v.ville, paiement: v.paiement,
                    message: v.message, total: total(l2), statut: 'en_attente', lignes: l2.map((l) => ({ id: l.id, nom: l.nom, prix: l.prix, q: l.q })) };
      const toutes = lire('dsb_commandes', []);
      toutes.unshift(cmd);
      ecrire('dsb_commandes', toutes);
      ecrire('dsb_panier', {});
      sessionStorage.setItem('dsb_derniere', JSON.stringify(cmd));
      confirmation(cmd);
    });

    function confirmation(cmd) {
      let txt = 'Bonjour ' + SITE.nom + ', je viens de passer la commande ' + cmd.numero + ".\n\n";
      cmd.lignes.forEach((l) => { txt += '- ' + l.q + ' x ' + l.nom + ' (' + fcfa(l.prix * l.q) + ")\n"; });
      txt += '\nTotal : ' + fcfa(cmd.total) + '\nNom : ' + cmd.nom + '\nTéléphone : ' + cmd.tel + '\nLivraison : ' + cmd.adresse + ', ' + cmd.ville + '\nPaiement : ' + MODES[cmd.paiement];
      if (cmd.message) txt += '\nMessage : ' + cmd.message;
      $('#zone-commande').innerHTML =
        '<div class="panneau mx-auto" style="max-width:720px"><div class="text-center mb-4"><i class="bi bi-check-circle-fill text-success" style="font-size:3rem"></i>' +
        '<h1 class="h3 fw-bold mt-2">Dernière étape : envoyez votre commande</h1><p class="mb-1">Numéro de commande : <strong>' + esc(cmd.numero) + '</strong></p>' +
        '<p class="text-muted">Appuyez sur le bouton vert : votre commande s\'ouvre dans WhatsApp, prête à être envoyée au gérant. Elle n\'est reçue par la boutique qu\'une fois ce message envoyé.</p></div>' +
        cmd.lignes.map((l) => '<div class="d-flex justify-content-between py-2 border-bottom"><span>' + l.q + ' × ' + esc(l.nom) + '</span><span>' + fcfa(l.prix * l.q) + '</span></div>').join('') +
        '<div class="d-flex justify-content-between mt-3"><strong>Total</strong><span class="prix">' + fcfa(cmd.total) + '</span></div>' +
        '<p class="small text-muted mt-3 mb-4">Livraison : ' + esc(cmd.adresse) + ', ' + esc(cmd.ville) + '. Paiement : ' + esc(MODES[cmd.paiement]) + '.</p>' +
        '<div class="d-grid gap-2"><a class="btn btn-success btn-lg" target="_blank" rel="noopener" href="' + lienWa(txt) + '"><i class="bi bi-whatsapp"></i> Envoyer ma commande par WhatsApp</a>' +
        '<a class="btn btn-outline-dark" href="boutique.html">Continuer mes achats</a></div></div>';
      majBadge();
      window.scrollTo(0, 0);
    }

    if (!ls.length) { const d = sessionStorage.getItem('dsb_derniere'); if (d) confirmation(JSON.parse(d)); }
  };

  pages.contact = function () {
    const form = $('#form-contact');
    form.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const nom = form.elements.nom.value.trim(), msg = form.elements.message.value.trim();
      form.elements.nom.classList.toggle('is-invalid', nom.length < 2);
      form.elements.message.classList.toggle('is-invalid', msg.length < 5);
      if (nom.length < 2 || msg.length < 5) return;
      window.open(lienWa('Bonjour, je suis ' + nom + ".\n" + msg), '_blank', 'noopener');
    });
  };

  // ---------- Démarrage ----------
  window.DSB = { SITE: SITE, CATS: CATS, MODES: MODES, STATUTS: STATUTS, $: $, esc: esc, fcfa: fcfa, lienWa: lienWa, lire: lire, ecrire: ecrire,
                 produits: produits, sauverProduits: sauverProduits, toast: toast, visuel: visuel };

  document.addEventListener('DOMContentLoaded', () => {
    const page = document.body.dataset.page;
    if (page !== 'admin') mettreEnPage(page);
    if (pages[page]) pages[page]();
    // Boutons « Ajouter au panier » des cartes produits (délégation d'événement)
    document.addEventListener('click', (ev) => {
      const b = ev.target.closest('[data-ajouter]');
      if (b) ajouter(Number(b.dataset.ajouter), 1);
    });
  });
})();
