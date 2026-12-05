/* KAFFAH MR PRO versi web: daftarkan service worker, petunjuk pasang di iPhone,
   tautan Google Play di Android, dan izin sensor arah iOS pada sentuhan pertama. */
(function () {
  if ('serviceWorker' in navigator && location.protocol === 'https:') {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () { }); });
  }

  // iOS Safari meminta izin sensor arah lewat sentuhan pengguna (kompas, teodolit, rukyat)
  var ditanya = false;
  function izinSensor() {
    if (ditanya) return; ditanya = true;
    try { var D = window.DeviceOrientationEvent; if (D && typeof D.requestPermission === 'function') D.requestPermission().catch(function () { }); } catch (e) { }
  }
  document.addEventListener('touchend', izinSensor, true);
  document.addEventListener('click', izinSensor, true);

  var ua = navigator.userAgent;
  var ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  var android = /Android/.test(ua);
  var terpasang = window.navigator.standalone === true || (window.matchMedia && matchMedia('(display-mode: standalone)').matches);
  if (terpasang || (!ios && !android)) return;
  var KUNCI = 'kaffah_pwa_banner_tutup';
  try { var t = +localStorage.getItem(KUNCI) || 0; if (Date.now() - t < 7 * 864e5) return; } catch (e) { }

  var id = /^id|^ms/i.test(navigator.language || '');
  var PLAY = 'https://play.google.com/store/apps/details?id=id.ac.uinsgd.kaffah.mrpro';
  var bagikan = '<svg width="16" height="18" viewBox="0 0 16 20" style="vertical-align:-3px;margin:0 2px" aria-label="Bagikan"><path d="M8 1v12M4 5l4-4 4 4" fill="none" stroke="#0a7aff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M5 8H2.5A1.5 1.5 0 0 0 1 9.5v8A1.5 1.5 0 0 0 2.5 19h11a1.5 1.5 0 0 0 1.5-1.5v-8A1.5 1.5 0 0 0 13.5 8H11" fill="none" stroke="#0a7aff" stroke-width="1.8" stroke-linecap="round"/></svg>';
  var isi = ios
    ? (id ? '<b>Pasang KAFFAH di iPhone</b><br>Buka di <b>Safari</b>, ketuk ' + bagikan + ' <b>Bagikan</b>, lalu pilih <b>Tambahkan ke Layar Utama</b>. Setelah itu bisa dibuka tanpa internet.'
          : '<b>Install KAFFAH on your iPhone</b><br>Open in <b>Safari</b>, tap ' + bagikan + ' <b>Share</b>, then <b>Add to Home Screen</b>. It then works offline.')
    : (id ? '<b>Aplikasi Android lebih lengkap</b><br>Dengan pengingat adzan dan widget. <a href="' + PLAY + '" target="_blank" rel="noopener">Pasang dari Google Play</a>'
          : '<b>The Android app has more</b><br>Adhan reminders and a widget. <a href="' + PLAY + '" target="_blank" rel="noopener">Get it on Google Play</a>');

  function tampil() {
    var d = document.createElement('div');
    d.id = 'kaffah-pasang';
    d.setAttribute('role', 'dialog');
    d.style.cssText = 'position:fixed;left:12px;right:12px;bottom:calc(76px + env(safe-area-inset-bottom));z-index:99999;' +
      'background:#fff;color:#0f172a;border:1px solid #d1fae5;border-radius:16px;box-shadow:0 12px 32px rgba(6,78,59,.25);' +
      'padding:12px 40px 12px 12px;font:13.5px/1.45 Inter,system-ui,sans-serif;display:flex;gap:10px;align-items:flex-start;max-width:520px;margin:0 auto';
    d.innerHTML = '<img src="ikon-192.png" alt="" style="width:40px;height:40px;border-radius:10px;flex:none">' +
      '<div style="flex:1">' + isi + '</div>' +
      '<button aria-label="Tutup" style="position:absolute;top:6px;right:6px;width:30px;height:30px;border:0;background:transparent;font-size:20px;color:#64748b">×</button>';
    d.querySelector('a') && (d.querySelector('a').style.cssText = 'color:#047857;font-weight:700');
    d.querySelector('button').onclick = function () { d.remove(); try { localStorage.setItem(KUNCI, String(Date.now())); } catch (e) { } };
    document.body.appendChild(d);
  }
  if (document.readyState === 'complete') setTimeout(tampil, 2500); else window.addEventListener('load', function () { setTimeout(tampil, 2500); });
})();
