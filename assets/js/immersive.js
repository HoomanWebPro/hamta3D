/* immersive.js: صحنه سه‌بعدی WebGL (three.js) و انیمیشن اسکرول (GSAP) فقط برای صفحه اصلی
   بعد از لود کامل صفحه و فقط روی دستگاه‌های توانا اجرا می‌شود؛ در غیر این صورت سایت همان نسخه سبک CSS است */
(function () {
  var rm = matchMedia('(prefers-reduced-motion:reduce)').matches, nav = navigator, cn = nav.connection || {};
  var weak = cn.saveData || (nav.deviceMemory && nav.deviceMemory <= 2) || (nav.hardwareConcurrency && nav.hardwareConcurrency <= 2);
  if (rm) return;                                                           // حرکت کمتر: هیچ افکتی اجرا نشود
  function js(s) { return new Promise(function (ok, no) { var e = document.createElement('script'); e.src = s; e.onload = ok; e.onerror = no; document.head.appendChild(e); }); }
  function webgl() { try { return !!document.createElement('canvas').getContext('webgl2'); } catch (e) { return false; } }
  function ready() { return new Promise(function (r) { if (document.readyState === 'complete') r(); else addEventListener('load', r); }); }
  ready().then(function () { return new Promise(function (r) { (window.requestIdleCallback || setTimeout)(r, { timeout: 1500 }); }); })
    .then(function () { return js('assets/vendor/gsap.min.js'); }).then(function () { return js('assets/vendor/ScrollTrigger.min.js'); })
    .then(function () {
      gsap.registerPlugin(ScrollTrigger); ScrollTrigger.config({ ignoreMobileResize: true });
      gsap.to(document.documentElement, { '--hue': 360, ease: 'none', scrollTrigger: { trigger: document.body, start: 'top top', end: 'bottom bottom', scrub: true } }); // چرخش رنگ طیفی تیترها
      var gl0 = document.getElementById('gl');                              // صفحه اصلی: صحنه سه‌بعدی بعد از عبور از بخش اول نمایان می‌شود تا دایره‌های CMYK همیشه دیده شوند
      if (gl0 && gl0.dataset.scene === 'index' && document.querySelector('.hero')) ScrollTrigger.create({ trigger: '.hero', start: 'bottom 60%', end: 'max', toggleClass: { targets: document.documentElement, className: 'past-hero' } });
      gsap.utils.toArray('.shot').forEach(function (p) {                    // ویترین: تصاویر بزرگ سه‌بعدی وابسته به اسکرول
        var f = p.querySelector('.frame'), c = p.querySelector('.cp');
        gsap.fromTo(f, { rotateY: -28, rotateX: 10, scale: .8, opacity: .25 }, { rotateY: 0, rotateX: 0, scale: 1, opacity: 1, ease: 'none', scrollTrigger: { trigger: p, start: 'top 85%', end: 'center 55%', scrub: .6 } });
        gsap.to(f, { rotateY: 22, scale: .9, y: -40, ease: 'none', immediateRender: false, scrollTrigger: { trigger: p, start: 'center 40%', end: 'bottom 5%', scrub: .6 } });
        gsap.from(c, { y: 60, opacity: 0, scrollTrigger: { trigger: p, start: 'top 70%', end: 'top 35%', scrub: .6 } });
      });
      gsap.utils.toArray('.ba,.ph,#qf,.grid').forEach(function (el) {         // بلوک‌های بزرگ سایر صفحات: خم شدن سه‌بعدی با اسکرول
        gsap.fromTo(el, { rotateX: 7, y: 36, transformPerspective: 900 }, { rotateX: 0, y: 0, ease: 'none', scrollTrigger: { trigger: el, start: 'top 95%', end: 'top 55%', scrub: .6 } });
      });
      if (weak || !webgl()) return;                                         // دستگاه ضعیف: بدون WebGL
      return import('../vendor/three.module.min.js').then(scene);
    }).catch(function () {});
  function scene(T) {
    var cv = document.getElementById('gl'); if (!cv) return;
    var sceneName = cv.dataset.scene || 'index';                           // نام صفحه: هر صفحه جسم، کلمه و رنگ مخصوص خودش را دارد
    var HB = { index: .92, portfolio: .55, services: .12, about: .75, contact: .35 }[sceneName] || .92;   // رنگ پایه طیف
    var WORDS = { index: ['همتا', 'طراحی', 'لیتوگرافی', 'صحافی'], portfolio: ['نمونه\u200cکار', 'لوگو', 'بنر', 'کارت ویزیت'], services: ['خدمات', 'طراحی', 'چاپ', 'صحافی'], about: ['درباره من', 'تجربه', 'هنر', 'دقت'], contact: ['تماس', 'سفارش', 'قیمت', 'همتا'] }[sceneName] || ['همتا', 'طراحی', 'لیتوگرافی', 'صحافی'];
    var mob = innerWidth < 760, sx = mob ? 0 : -3.3, sy = mob ? -2.4 : 0, k = mob ? .55 : 1;
    var r = new T.WebGLRenderer({ canvas: cv, alpha: true, antialias: !mob, powerPreference: 'high-performance' });
    r.setPixelRatio(Math.min(devicePixelRatio, mob ? 1.25 : 1.75)); r.setSize(innerWidth, innerHeight, false);
    var sc = new T.Scene(), cam = new T.PerspectiveCamera(50, innerWidth / innerHeight, .1, 100); cam.position.set(0, 0, 9);
    sc.add(new T.HemisphereLight(0xffffff, 0x6a5acd, 1.1)); var dl = new T.DirectionalLight(0xffffff, 1.6); dl.position.set(4, 6, 5); sc.add(dl);
    var g = new T.Group(); sc.add(g), hue = { h: 0 };                       // گروه اصلی که همیشه جلوی دوربین می‌ماند
    var mat = new T.MeshPhysicalMaterial({ color: 0xff2d95, metalness: .25, roughness: .18, iridescence: 1, clearcoat: 1 });
    function mk() {                                                         // جسم اصلی هر صفحه
      var s = mob ? .7 : 1;
      switch (sceneName) {
        case 'portfolio': return new T.IcosahedronGeometry(1.5 * s, 1);
        case 'services': return new T.TorusGeometry(1.4 * s, .32 * s, 24, mob ? 60 : 100);
        case 'about': return new T.OctahedronGeometry(1.6 * s, 0);
        case 'contact': return new T.DodecahedronGeometry(1.5 * s, 0);
        default: return new T.TorusKnotGeometry(1.2 * s, .36 * s, mob ? 120 : 220, mob ? 16 : 28);
      }
    }
    mat.flatShading = sceneName === 'portfolio' || sceneName === 'about' || sceneName === 'contact';   // وجه‌های تیز برای شکل‌های هندسی
    var knot = new T.Mesh(mk(), mat); knot.position.set(sx, sy - .8, 0); g.add(knot);
    var orbs = [0x00aeef, 0xec008c, 0xfff200, 0x231f20].map(function (c) { var m = new T.Mesh(new T.SphereGeometry(.4 * k, 32, 32), new T.MeshStandardMaterial({ color: c, roughness: .35 })); g.add(m); return m; }); // چهار رنگ CMYK به‌صورت کره
    var tl = new T.TextureLoader(), cards = ['logo-hamta.webp', 'works/ara-plast-arezoo-logo.webp', 'works/raya-atis-aria-logo.webp'].map(function (f, i) { // کارت‌های سه‌بعدی نمونه‌کار
      var m, t = tl.load('assets/img/' + f, function (tx) { m.scale.x = (tx.image.width / tx.image.height) / (2.6 / 1.7); });
      t.colorSpace = T.SRGBColorSpace; var s = new T.MeshStandardMaterial({ color: 0x231f20 }), face = new T.MeshStandardMaterial({ map: t, roughness: .5 });
      m = new T.Mesh(new T.BoxGeometry(2.6, 1.7, .08), [s, s, s, s, face, face]); m.scale.setScalar(k);
      m.position.set((i % 2 ? -3.4 : 3.4) * (mob ? .45 : 1), i * .4, -3 - i * 4); m.rotation.set(.1, (i % 2 ? .4 : -.4), 0); sc.add(m); return m; });
    function label(txt, px, w, h) {                                         // متن فارسی روی بوم 2D، چندلایه برای عمق سه‌بعدی
      return document.fonts.load('200px Lalezar', txt).then(function () {
        var c = document.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * h / w); var x = c.getContext('2d');
        x.font = px + 'px Lalezar'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = 'rtl';
        var gr = x.createLinearGradient(0, 0, c.width, 0); ['#ff2d95', '#ff9a00', '#ffe600', '#2ee66b', '#00c8ff', '#7a3cff'].forEach(function (s, i) { gr.addColorStop(i / 5, s); });
        x.fillStyle = gr; x.fillText(txt, c.width / 2, c.height / 2);
        var tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace, grp = new T.Group();
        for (var i = 0; i < 7; i++) { var m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tx, transparent: true, alphaTest: .3, color: i ? 0x2a2540 : 0xffffff })); m.position.z = -i * .045; grp.add(m); }
        return grp; });
    }
    label(WORDS[0], WORDS[0].length > 4 ? 200 : 330, 6, 3).then(function (t) { t.position.set(sx, sy + 1.9, -1.5); t.scale.setScalar(mob ? .5 : .8); g.add(t); window.__t = t; });
    [[WORDS[1], 2.6, -2.8, -6], [WORDS[2], -2.8, 1.8, -10], [WORDS[3], 2.6, -1.6, -14]].forEach(function (a) {
      label(a[0], 200, 3.6, 0.9 * 1.8).then(function (t) { t.position.set(a[1] * (mob ? .4 : 1), a[2], a[3]); t.scale.setScalar(k); sc.add(t); }); });
    var n = mob ? 150 : 400, pos = new Float32Array(n * 3), col = new Float32Array(n * 3), cc = new T.Color();   // ذرات طیفی
    for (var i = 0; i < n; i++) { pos.set([(Math.random() - .5) * 24, (Math.random() - .5) * 14, -Math.random() * 30 + 4], i * 3); cc.setHSL(Math.random(), .9, .6); col.set([cc.r, cc.g, cc.b], i * 3); }
    var pg = new T.BufferGeometry(); pg.setAttribute('position', new T.BufferAttribute(pos, 3)); pg.setAttribute('color', new T.BufferAttribute(col, 3));
    sc.add(new T.Points(pg, new T.PointsMaterial({ size: .07, vertexColors: true, transparent: true, opacity: .8 })));
    gsap.timeline({ scrollTrigger: { trigger: document.body, start: 'top top', end: 'bottom bottom', scrub: 1.2 } })   // پرواز دوربین از میان بخش‌ها
      .to(cam.position, { z: -14, ease: 'none', duration: 1 }, 0).to(cam.position, { x: 1.2, y: .8, duration: .5, yoyo: true, repeat: 1, ease: 'sine.inOut' }, 0)
      .to(g.rotation, { y: Math.PI * 2, ease: 'none', duration: 1 }, 0).to(hue, { h: 1, ease: 'none', duration: 1 }, 0);
    var mx = 0, my = 0; addEventListener('pointermove', function (e) { mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; }, { passive: true });
    addEventListener('resize', function () { cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); r.setSize(innerWidth, innerHeight, false); });
    var first = true;
    gsap.ticker.add(function () {
      if (document.hidden) return; if (sceneName === 'index' && !first && !document.documentElement.classList.contains('past-hero')) return;   // تا وقتی دیده نمی‌شود رندر نکن (صرفه‌جویی)
      var t = performance.now() / 1000;
      g.position.z = cam.position.z - 9; g.position.x = cam.position.x; g.position.y = cam.position.y;      // گروه اصلی همراه دوربین
      knot.rotation.set(t * .3, t * .4, 0);
      orbs.forEach(function (o, i) { var a = t * .6 + i * Math.PI / 2; o.position.set(knot.position.x + Math.cos(a) * 2.2 * k, knot.position.y + Math.sin(a) * 1.3 * k, Math.sin(a) * 1.4); });
      cards.forEach(function (c, i) { c.rotation.y += Math.sin(t + i) * .0015; });
      cam.rotation.y = -mx * .12; cam.rotation.x = -my * .08;
      mat.color.setHSL((HB + hue.h) % 1, .85, .55); r.render(sc, cam);
      if (first) { first = false; cv.classList.add('on'); document.documentElement.classList.add('gl-on'); }
    });
  }
})();
