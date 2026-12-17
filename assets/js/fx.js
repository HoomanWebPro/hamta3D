/* fx.js: جلوه‌های مدرن و سبک (بدون تصویر و کتابخانه): نوار پیشرفت، نشانگر حلقه‌ای، تیلت و نورافکن کارت‌ها،
   دکمه مغناطیسی، تیتر کلمه‌به‌کلمه و شمارنده سال. روی دستگاه‌های لمسی یا حالت «حرکت کمتر» غیرفعال‌اند */
(function () {
  var rm = matchMedia('(prefers-reduced-motion:reduce)').matches, fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  var $ = function (s) { return document.querySelector(s); }, $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  /* ----- نوار پیشرفت اسکرول: لبه پایین هدر ----- */
  var bar = document.createElement('div'), tk = 0; bar.className = 'prog'; ($('.top') || document.body).appendChild(bar);
  function sp() { tk = 0; var m = document.documentElement.scrollHeight - innerHeight; bar.style.transform = 'scaleX(' + (m > 0 ? Math.min(scrollY / m, 1) : 0) + ')'; }
  addEventListener('scroll', function () { if (!tk) tk = requestAnimationFrame(sp); }, { passive: true }); sp();
  /* ----- تیتر کلمه‌به‌کلمه (حروف فارسی به‌هم‌پیوسته‌اند، پس فقط کلمات جدا می‌شوند) ----- */
  var h = $('.hero h1');
  if (h && !rm) { var tx = h.textContent.trim(); h.setAttribute('aria-label', tx); h.classList.add('split');
    h.innerHTML = tx.split(/\s+/).map(function (w, i) { return '<span class="wd" aria-hidden="true" style="animation-delay:' + i * 80 + 'ms">' + w + '</span>'; }).join(' '); }
  /* ----- شمارنده سال‌ها (متن نهایی از قبل در HTML هست؛ پس بدون جاوااسکریپت هم درست دیده می‌شود) ----- */
  var fa = function (n) { return Math.round(n).toLocaleString('fa-IR', { useGrouping: false }); };
  if ('IntersectionObserver' in window && !rm) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (en) {
      if (!en.isIntersecting) return; io.unobserve(en.target); var el = en.target, to = +el.dataset.count, t0 = performance.now();
      (function step(t) { var p = Math.min((t - t0) / 1400, 1); el.textContent = fa(to * (1 - Math.pow(1 - p, 3))); if (p < 1) requestAnimationFrame(step); })(t0);
    }); }, { threshold: .6 });
    $$('[data-count]').forEach(function (el) { io.observe(el); });
  }
  if (!fine || rm) return;
  /* ----- نشانگر حلقه‌ای با حرکت نرم (lerp) ----- */
  var ring = document.createElement('div'), x = 0, y = 0, tx2 = 0, ty2 = 0, run = 0; ring.className = 'cur'; document.body.appendChild(ring);
  function go() { x += (tx2 - x) * .2; y += (ty2 - y) * .2; ring.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
    if (Math.abs(tx2 - x) > .1 || Math.abs(ty2 - y) > .1) requestAnimationFrame(go); else run = 0; }
  document.addEventListener('pointermove', function (e) {
    tx2 = e.clientX; ty2 = e.clientY; ring.classList.add('on'); ring.classList.toggle('big', !!e.target.closest('a,button,summary,.work,input,select,textarea,.ba'));
    if (!run) { run = 1; requestAnimationFrame(go); }
    var c = e.target.closest('.svc,.work,blockquote');                         // نورافکن و تیلت سه‌بعدی کارت
    if (c) { var r = c.getBoundingClientRect(), px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      c.style.setProperty('--mx', px * 100 + '%'); c.style.setProperty('--my', py * 100 + '%');
      c.style.setProperty('--rx', (.5 - py) * 8 + 'deg'); c.style.setProperty('--ry', (px - .5) * 8 + 'deg'); }
    var b = e.target.closest('.btn');                                          // دکمه مغناطیسی
    if (b) { var q = b.getBoundingClientRect(); b.style.setProperty('--bx', (e.clientX - q.left - q.width / 2) * .15 + 'px'); b.style.setProperty('--by', (e.clientY - q.top - q.height / 2) * .25 + 'px'); }
  }, { passive: true });
  document.addEventListener('pointerout', function (e) {
    var c = e.target.closest('.svc,.work,blockquote,.btn');
    if (c && !c.contains(e.relatedTarget)) ['--rx', '--ry', '--bx', '--by', '--mx', '--my'].forEach(function (p) { c.style.removeProperty(p); });
  });
  document.documentElement.addEventListener('mouseleave', function () { ring.classList.remove('on'); });
})();
