/* Actualités de Mèfinlo Ghouse.
   Utilisé par actualites.html, index.html (3 dernières) et admin.html (aperçu).
   Rien à modifier ici : les actualités se gèrent depuis admin.html. */
(function () {
  'use strict';

  var API = 'https://br-dawn-king-bgho2hvt-actualites.compute.c-9.eu-central-1.aws.neon.tech';

  var css = document.createElement('style');
  css.textContent =
    '.actu-liste{display:flex;flex-wrap:wrap;justify-content:center;align-items:flex-start;gap:1.75rem}' +
    '.actu-liste>.actu-carte{width:100%;max-width:23rem}' +
    '.actu-carte{background:#fff;border-radius:1.5rem;overflow:hidden;box-shadow:0 10px 30px rgba(0,0,0,.09);border:1px solid #f0ece6}' +
    '.actu-carte img{display:block;width:100%;height:auto}' +
    '.actu-texte{padding:24px 26px 28px;border-top:5px solid var(--actu)}' +
    '.actu-meta{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;margin-bottom:12px;font-size:14px;color:#666}' +
    '.actu-badge{background:var(--actu);color:var(--actu-encre);border-radius:999px;padding:4px 13px;font-weight:700;font-size:13px}' +
    '.actu-carte h3{margin:0 0 10px;font-size:23px;line-height:1.3;color:#1a1a1a;overflow-wrap:anywhere}' +
    '.actu-carte p{margin:0;line-height:1.7;color:#444;white-space:pre-line;overflow-wrap:anywhere}' +
    '.actu-bouton{display:inline-block;margin-top:20px;padding:12px 24px;border-radius:999px;background:var(--actu);color:var(--actu-encre);font-weight:700;text-decoration:none}' +
    '.actu-vide{text-align:center;color:#666;margin:0}';
  document.head.appendChild(css);

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  }

  // Texte blanc ou noir selon la couleur choisie, pour rester lisible.
  function encre(hex) {
    var n = parseInt(hex.slice(1), 16);
    var lum = (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255));
    return lum > 150 ? '#1a1a1a' : '#ffffff';
  }

  function dateFr(iso) {
    return new Date(iso + 'T12:00:00').toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' });
  }

  function carte(n) {
    var c = el('article', 'actu-carte');
    c.style.setProperty('--actu', n.color);
    c.style.setProperty('--actu-encre', encre(n.color));
    if (n.image_url) {
      var img = el('img');
      img.src = n.image_url;
      img.alt = n.title + ' - Mèfinlo Ghouse';
      img.loading = 'lazy';
      c.appendChild(img);
      if (n.image_only) return c;
    }
    var t = el('div', 'actu-texte');
    var meta = el('div', 'actu-meta');
    if (n.category) meta.appendChild(el('span', 'actu-badge', n.category));
    if (n.news_date) meta.appendChild(el('span', '', dateFr(n.news_date)));
    t.appendChild(meta);
    t.appendChild(el('h3', '', n.title));
    if (n.body) t.appendChild(el('p', '', n.body));
    if (n.button_label && n.button_url) {
      var a = el('a', 'actu-bouton', n.button_label);
      a.href = n.button_url;
      if (/^https?:/i.test(n.button_url)) { a.target = '_blank'; a.rel = 'noopener noreferrer'; }
      t.appendChild(a);
    }
    c.appendChild(t);
    return c;
  }

  window.Actualites = { API: API, carte: carte };

  var liste = document.getElementById('actualites-liste');
  if (!liste) return;

  var CLE = 'actualites-v1';
  var max = +liste.dataset.max || 0;            // accueil : seulement les dernières
  var section = max && liste.closest('section'); // accueil : cachée s'il n'y a rien à montrer
  function afficher(items) {
    if (section) section.hidden = !items.length;
    if (max) items = items.slice(0, max);
    liste.replaceChildren.apply(liste, items.length
      ? items.map(carte)
      : [el('p', 'actu-vide', 'Aucune actualité pour le moment. Revenez bientôt !')]);
  }

  // Dernière version connue d'abord, puis mise à jour dès que le serveur répond.
  var connu = null;
  try { connu = JSON.parse(localStorage.getItem(CLE)); } catch (e) { /* stockage indisponible */ }
  if (connu) afficher(connu);

  fetch(API + '/news')
    .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(function (items) {
      afficher(items);
      try { localStorage.setItem(CLE, JSON.stringify(items)); } catch (e) { /* stockage indisponible */ }
    })
    .catch(function (e) {
      console.warn('Actualités : serveur injoignable', e);
      if (!connu) liste.replaceChildren(el('p', 'actu-vide', 'Les actualités ne peuvent pas s’afficher pour le moment. Réessayez dans un instant.'));
    });
})();
