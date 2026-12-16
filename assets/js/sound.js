/* sound.js: صداهای نرم رابط (تیک، کلیک، ویژ، زنگ) با Howler.js
   پیش‌فرض خاموش است و فقط با دکمه «صدا» فعال می‌شود. کتابخانه فقط بعد از روشن شدن بارگذاری می‌شود */
(function () {
  var on = false, H = {}, last = 0, vol = { tick: .18, click: .3, whoosh: .15, chime: .3 };
  try { on = localStorage.getItem('snd') === '1'; } catch (e) {}          // یادآوری انتخاب کاربر
  var btn = document.createElement('button'); btn.type = 'button'; btn.className = 'snd';
  function label() { btn.setAttribute('aria-pressed', on); btn.textContent = on ? 'صدا: روشن' : 'صدا: خاموش'; }
  function load(cb) {                                                      // بارگذاری تنبل Howler
    if (window.Howl) return cb();
    var s = document.createElement('script'); s.src = 'assets/vendor/howler.min.js'; s.onload = cb; document.head.appendChild(s);
  }
  function init() { if (H.tick) return; Object.keys(vol).forEach(function (n) { H[n] = new Howl({ src: ['assets/sound/' + n + '.wav'], volume: vol[n] }); }); }
  function play(n) {
    if (!on || !H[n]) return; var t = Date.now();
    if (n === 'tick' && t - last < 90) return; last = t; H[n].play();     // تیک پشت‌سرهم نشود
  }
  window.hamtaSound = play;
  btn.addEventListener('click', function () {
    on = !on; try { localStorage.setItem('snd', on ? '1' : '0'); } catch (e) {}
    label(); if (on) load(function () { init(); play('chime'); });
  });
  label(); document.body.appendChild(btn);
  if (on) load(init);
  var HOV = '.btn,.work,.svc,nav a,.filters button';
  document.addEventListener('pointerover', function (e) {                  // تیک هنگام هاور (فقط ماوس)
    var el = e.pointerType === 'mouse' && e.target.closest(HOV);
    if (el && !el.contains(e.relatedTarget)) play('tick');
  });
  document.addEventListener('click', function (e) { if (e.target.closest('a,button') && !e.target.closest('.snd')) play('click'); });
  if ('IntersectionObserver' in window) {                                  // ویژ نرم هنگام ورود هر بخش (یک بار)
    var io = new IntersectionObserver(function (es) { es.forEach(function (en) { if (en.isIntersecting) { io.unobserve(en.target); play('whoosh'); } }); }, { threshold: .35 });
    document.querySelectorAll('main section').forEach(function (s) { io.observe(s); });
  }
})();
