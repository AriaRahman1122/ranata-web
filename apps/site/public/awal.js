// Dimuat di <head> sebelum halaman digambar. Menandai kunjungan pertama supaya sapaan tampil sekali.
(function () {
  var h = document.documentElement;
  try {
    if (sessionStorage.getItem('ranata-sapa') || matchMedia('(prefers-reduced-motion: reduce)').matches)
      return;
    sessionStorage.setItem('ranata-sapa', '1');
  } catch {
    return;
  }
  h.classList.add('intro');
  var selesai = function () {
    h.classList.remove('intro');
  };
  addEventListener('pointerdown', selesai, { once: true });
  addEventListener('keydown', selesai, { once: true });
  setTimeout(selesai, 2100);
})();
