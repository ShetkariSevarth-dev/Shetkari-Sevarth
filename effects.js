/* शेतकरी सेवार्थ - shared GSAP effects
   प्रत्येक page च्या </body> आधी हे add करा:
   <script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/gsap.min.js"></script>
   <script src="https://cdn.jsdelivr.net/npm/gsap@3.12.5/dist/ScrollTrigger.min.js"></script>
   <script src="effects.js"></script>
   GSAP न चालल्यास किंवा reduced-motion असल्यास सर्व काही आपोआप बंद राहते. */
(function () {
  window.SvFX = { cards: function () {} };            // बंद असताना सुरक्षित रिकामे function
  if (!window.gsap || !window.ScrollTrigger) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  gsap.registerPlugin(ScrollTrigger);

  // ज्या elements ना scroll-reveal हवा त्यांचे selectors (गरजेनुसार बदला)
  var CARD_SEL = '.scheme-card, main .card, main article';

  var noTrans = function (els, off) {
    gsap.utils.toArray(els).forEach(function (e) { e.style.transition = off ? 'none' : ''; });
  };

  // 1) Header: शीर्षक वरून येते, मग बटणे एकामागून एक
  function header() {
    var title = document.querySelector('#headerTitle, header h1');
    var controls = gsap.utils.toArray('header .flex-wrap > *');
    var tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
    if (title) tl.from(title, { y: -30, autoAlpha: 0, letterSpacing: '0.2em', duration: 1, clearProps: 'all' });
    if (controls.length) {
      noTrans(controls, true);
      tl.from(controls, {
        y: -20, autoAlpha: 0, stagger: 0.12, duration: 0.6,
        clearProps: 'transform,opacity,visibility',
        onComplete: function () { noTrans(controls, false); }
      }, '-=0.5');
    }
  }

  // 2) Scroll reveal + 3) [नवीन] badge pop
  //    dynamic (JS ने बनणाऱ्या) cards नंतर बनत असतील तर render नंतर SvFX.cards(grid) बोलवा
  function cards(root) {
    var els = gsap.utils.toArray((root || document).querySelectorAll(CARD_SEL))
      .filter(function (e) { return !e.dataset.fx; });
    if (!els.length) return;
    els.forEach(function (e) { e.dataset.fx = '1'; });
    noTrans(els, true);
    gsap.set(els, { autoAlpha: 0, y: 40 });
    ScrollTrigger.batch(els, {
      start: 'top 92%', once: true,
      onEnter: function (batch) {
        gsap.to(batch, {
          autoAlpha: 1, y: 0, duration: 0.6, ease: 'power2.out', stagger: 0.07, overwrite: true,
          clearProps: 'transform,opacity,visibility',
          onComplete: function () { noTrans(batch, false); }
        });
        var badges = [];
        batch.forEach(function (c) { c.querySelectorAll('span.bg-red-100').forEach(function (b) { badges.push(b); }); });
        if (badges.length) gsap.from(badges, { scale: 0, rotation: -15, duration: 0.5, ease: 'back.out(3)', delay: 0.4, stagger: 0.07 });
      }
    });
    requestAnimationFrame(function () { ScrollTrigger.refresh(); });
  }
  window.SvFX.cards = cards;

  // 4) Card वर hover केला की emoji उडी मारतो
  function hover() {
    document.addEventListener('mouseover', function (e) {
      var card = e.target.closest && e.target.closest('.scheme-card');
      if (!card || card.contains(e.relatedTarget)) return;
      var emoji = card.querySelector('span.text-3xl');
      if (!emoji) return;
      emoji.style.display = 'inline-block';
      gsap.killTweensOf(emoji);
      gsap.timeline()
        .to(emoji, { scale: 1.35, rotation: -12, duration: 0.15, ease: 'power2.out' })
        .to(emoji, { scale: 1, rotation: 0, duration: 0.9, ease: 'elastic.out(1, 0.3)' });
    });
  }

  // 5) वरची scroll progress पट्टी (HTML मध्ये काही add करावे लागत नाही, JS स्वतः बनवते)
  function progress() {
    var bar = document.createElement('div');
    bar.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:4px;z-index:9999;transform-origin:left;transform:scaleX(0);background:linear-gradient(90deg,#fbbf24,#059669);pointer-events:none';
    document.body.appendChild(bar);
    gsap.fromTo(bar, { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } });
  }

  // बोनस: #updateBadge असेल तर तो दर काही सेकंदांनी हलतो
  function badge() {
    if (!document.getElementById('updateBadge')) return;
    gsap.timeline({ repeat: -1, repeatDelay: 3 })
      .to('#updateBadge', { rotation: -5, duration: 0.07 })
      .to('#updateBadge', { rotation: 5, duration: 0.07, repeat: 5, yoyo: true })
      .to('#updateBadge', { rotation: 0, duration: 0.07 });
  }

  function init() { header(); cards(); hover(); progress(); badge(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
