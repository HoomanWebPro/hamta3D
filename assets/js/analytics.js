/* analytics.js: اتصال گوگل ادز. فقط دو مقدار زیر را بعد از ساخت حساب عوض کنید */
var ADS_ID = 'AW-XXXXXXXXXX';                      // شناسه حساب گوگل ادز
var CONVERSIONS = { generate_lead: 'XXXXXXXXXXX',   // برچسب تبدیل ارسال فرم
                    phone_click: 'XXXXXXXXXXX',     // برچسب تبدیل کلیک تماس
                    whatsapp_click: 'XXXXXXXXXXX' };// برچسب تبدیل کلیک واتس‌اپ
window.dataLayer = window.dataLayer || [];          // لایه داده (آماده برای Tag Manager)
function gtag() { dataLayer.push(arguments); }
if (ADS_ID.indexOf('X') === -1) {                   // تا شناسه واقعی نباشد چیزی لود نمی‌شود
  var s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ADS_ID;
  document.head.appendChild(s); gtag('js', new Date()); gtag('config', ADS_ID);
}
function trackEvent(name, conversion) {             // ثبت رویداد و تبدیل
  dataLayer.push({ event: name });
  if (conversion && ADS_ID.indexOf('X') === -1 && CONVERSIONS[name]) gtag('event', 'conversion', { send_to: ADS_ID + '/' + CONVERSIONS[name] });
}
document.addEventListener('click', function (e) {   // هر لینک با data-track به‌صورت خودکار ثبت می‌شود
  var el = e.target.closest('[data-track]'); if (el) trackEvent(el.dataset.track, el.dataset.track !== 'quote_click');
});
