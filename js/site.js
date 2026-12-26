/* Zekaya.fr — menu mobile, barre de téléchargement mobile et liens de campagne.
   Sans dépendance, sans collecte de données.
   La FAQ utilise <details>/<summary> natifs : elle fonctionne sans JavaScript. */
(function () {
  'use strict';

  /* Mettre false pour désactiver la barre de téléchargement mobile (aucune autre modification nécessaire). */
  var CTA_BAR = true;

  /* Liens de campagne. Mettre false pour les désactiver.
     La provenance (utm_source, utm_medium, utm_campaign) est ajoutée aux liens Google Play.
     Rien n'est enregistré dans le navigateur ni envoyé ailleurs : la Play Console la reçoit au clic. */
  var CAMPAIGN_LINKS = true;

  document.documentElement.classList.add('js');

  /* --- Liens de campagne --- */
  if (CAMPAIGN_LINKS && 'URLSearchParams' in window) {
    var query = new URLSearchParams(window.location.search);
    var value = function (key) {
      var v = (query.get(key) || '').toLowerCase();
      return /^[a-z0-9._-]{1,64}$/.test(v) ? v : '';
    };
    var source = value('utm_source');
    var tags = source ? { utm_source: source, utm_medium: value('utm_medium'), utm_campaign: value('utm_campaign') }
                      : { utm_source: 'zekaya.fr', utm_medium: 'site' };
    var referrer = Object.keys(tags).filter(function (k) { return tags[k]; })
      .map(function (k) { return k + '=' + tags[k]; }).join('&');
    document.querySelectorAll('a[href^="https://play.google.com/store/apps/details?id=com.aomy.zekaya"]').forEach(function (a) {
      a.href += '&referrer=' + encodeURIComponent(referrer);
    });
  }

  /* --- Menu mobile --- */
  var btn = document.querySelector('.menu-btn');
  var nav = document.getElementById('menu-principal');
  if (btn && nav) {
    var setOpen = function (open) {
      nav.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? 'Fermer le menu' : 'Ouvrir le menu');
    };
    btn.addEventListener('click', function () { setOpen(btn.getAttribute('aria-expanded') !== 'true'); });
    nav.addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') { setOpen(false); btn.focus(); }
    });
  }

  /* --- Barre de téléchargement : visible une fois le badge du haut passé ;
         masquée dès qu'un autre badge (milieu, appel final) ou le pied de page est à l'écran --- */
  var bar = document.getElementById('cta-bar');
  var heroBadge = document.getElementById('hero-badge');
  var guards = [document.querySelector('.cta-mid'), document.getElementById('telecharger'), document.querySelector('.site-footer')];
  if (!CTA_BAR || !bar || !heroBadge || guards.indexOf(null) !== -1 || !('IntersectionObserver' in window)) return;

  var heroVisible = true, guardVisible = [false, false, false];
  var refresh = function () {
    var blocked = heroVisible || guardVisible.indexOf(true) !== -1;
    bar.classList.toggle('show', !blocked);
  };
  document.documentElement.classList.add('cta-bar-on');
  new IntersectionObserver(function (e) { heroVisible = e[0].isIntersecting; refresh(); }).observe(heroBadge);
  guards.forEach(function (el, i) {
    new IntersectionObserver(function (e) { guardVisible[i] = e[0].isIntersecting; refresh(); }, { rootMargin: '0px 0px 80px 0px' }).observe(el);
  });
})();
