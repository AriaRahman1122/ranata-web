import { pakaiTautan } from '@/lib/akun';

/**
 * Tautan undangan dan lupa sandi kembali ke sini dengan token di hash, yang juga dipakai
 * router. Tokennya ditukar menjadi sesi lalu langsung dihapus dari alamat.
 */
export async function terimaTautanEmail() {
  const p = new URLSearchParams(location.hash.replace(/^#\/?/, ''));
  const ke = (hash: string) => history.replaceState(null, '', `${location.pathname}${hash}`);
  if (p.has('error') || p.has('error_code')) return ke('#/masuk?tautan=kedaluwarsa');
  const access_token = p.get('access_token');
  const refresh_token = p.get('refresh_token');
  if (!access_token || !refresh_token) return;
  await pakaiTautan(access_token, refresh_token).then(
    () => ke('#/atur-sandi'),
    () => ke('#/masuk?tautan=kedaluwarsa'),
  );
}
