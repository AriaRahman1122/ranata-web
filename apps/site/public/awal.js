// Dimuat di <head> sebelum halaman digambar, supaya tidak ada yang berkedip.

// Di puncak halaman navbar menyatu dengan isinya; latarnya baru muncul setelah digulir.
(function () {
  var h = document.documentElement;
  var periksa = function () {
    h.classList.toggle('puncak', scrollY < 8);
  };
  periksa();
  addEventListener('scroll', periksa, { passive: true });
  addEventListener('pageshow', periksa);
})();

// Menandai kunjungan pertama supaya sapaan tampil sekali.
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
