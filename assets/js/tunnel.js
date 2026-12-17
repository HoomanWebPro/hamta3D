/* tunnel.js: انتقال «تونل زمان» بین صفحه‌ها با حلقه‌های رنگ چاپ (CMYK)
   خروج: حلقه‌ها با پس‌زمینه مشکی جلوی چشم باز می‌شوند و بعد صفحه عوض می‌شود. ورود: همین تونل در صفحه بعد ادامه پیدا می‌کند و محو می‌شود.
   فقط CSS transform و opacity؛ بدون تصویر. در حالت «حرکت کمتر» غیرفعال است */
(function () {
  var root = document.documentElement, store = window.sessionStorage;
  function flag(v) { try { v ? store.setItem('tun', '1') : store.removeItem('tun'); } catch (e) {} }
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) { flag(false); root.classList.remove('tin'); return; }
  var t = document.createElement('div'); t.className = 'tun'; t.setAttribute('aria-hidden', 'true');
  var h = '<b></b>'; for (var i = 0; i < 7; i++) h += '<i style="--i:' + i + '"></i>'; t.innerHTML = h;   // هفت حلقه با تأخیر پله‌ای
  if (root.classList.contains('tin')) t.classList.add('show');                       // آمده‌ایم از صفحه دیگر: تونل از همین اول پوشاننده است
  document.body.appendChild(t); root.classList.remove('tin');
  if (t.classList.contains('show')) setTimeout(function () {                         // کمی بمان تا تونل دیده شود، بعد محو شو
    flag(false); t.classList.remove('show'); t.classList.add('out'); setTimeout(function () { t.className = 'tun'; }, 750);
  }, 350);
  var busy = false, norm = function (p) { return p.replace(/index\.html$/, ''); };
  document.addEventListener('click', function (e) {                                  // لینک‌های داخلی سایت
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || busy || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.target === '_blank' || a.hasAttribute('download') || a.origin !== location.origin) return;
    if (norm(a.pathname) === norm(location.pathname) && a.search === location.search) return;   // فقط پرش داخل همین صفحه
    e.preventDefault(); busy = true; flag(true); t.classList.add('go');
    if (window.hamtaSound) hamtaSound('whoosh');
    setTimeout(function () { location.href = a.href; }, 650);
  });
  addEventListener('pageshow', function (e) { if (e.persisted) { busy = false; t.className = 'tun'; root.classList.remove('tin'); flag(false); } });   // برگشت با دکمه Back
})();
