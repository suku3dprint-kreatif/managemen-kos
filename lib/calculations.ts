import type { Kamar, Pembayaran, Penyewa, StatusPembayaran } from '@/types';

export function calcTanggalBerakhir(tanggalMasuk: string, durasiKontrak: 1 | 3): string {
  const d = new Date(tanggalMasuk);
  d.setMonth(d.getMonth() + durasiKontrak);
  return d.toISOString();
}

export function calcHargaSewa(kamar: Kamar | undefined, durasiKontrak: 1 | 3): number {
  if (!kamar) return 0;
  return durasiKontrak === 1 ? kamar.hargaBulanan : kamar.harga3Bulan;
}

export function calcStatusPembayaran(
  tanggalTarget: string,
  tanggalPembayaran: string | null
): StatusPembayaran {
  if (!tanggalPembayaran) return 'belum';
  const target = new Date(tanggalTarget).getTime();
  const bayar = new Date(tanggalPembayaran).getTime();
  return bayar <= target ? 'lunas' : 'terlambat';
}

export function isKamarPenghuni(kamarNo: string): boolean {
  return kamarNo !== '101';
}

export function getOccupancy(kamar: Kamar[]) {
  const rentable = kamar.filter((k) => k.nomorKamar !== '101');
  const terisi = rentable.filter((k) => k.status === 'terisi').length;
  const kosong = rentable.filter((k) => k.status === 'kosong').length;
  const maintenance = rentable.filter((k) => k.status === 'maintenance').length;
  return { total: rentable.length, terisi, kosong, maintenance };
}

export function getPendapatanBulanIni(pembayaran: Pembayaran[], bulan: string): number {
  return pembayaran
    .filter((p) => p.bulan === bulan && p.status !== 'belum')
    .reduce((sum, p) => sum + p.total, 0);
}

export function getPembayaranHariIni(pembayaran: Pembayaran[]): number {
  const today = new Date();
  const todayStr = today.toDateString();
  return pembayaran
    .filter((p) => p.tanggalPembayaran && new Date(p.tanggalPembayaran).toDateString() === todayStr)
    .reduce((sum, p) => sum + p.total, 0);
}

export function getTunggakan(pembayaran: Pembayaran[], bulan: string) {
  const list = pembayaran.filter((p) => p.bulan === bulan && p.status === 'belum');
  return {
    count: list.length,
    total: list.reduce((sum, p) => sum + p.total, 0),
  };
}

export function seharusnyaDiterima(penyewa: Penyewa[], kamar: Kamar[], bulan: string): number {
  const [year, month] = bulan.split('-').map(Number);
  return penyewa
    .filter((p) => {
      if (p.status !== 'aktif') return false;
      const masuk = new Date(p.tanggalMasuk);
      const berakhir = new Date(p.tanggalBerakhir);
      const bulanDate = new Date(year, month - 1, 1);
      const bulanEnd = new Date(year, month, 0);
      return masuk <= bulanEnd && berakhir >= bulanDate;
    })
    .reduce((sum, p) => {
      const k = kamar.find((km) => km.nomorKamar === p.kamarNo);
      return sum + calcHargaSewa(k, p.durasiKontrak);
    }, 0);
}
