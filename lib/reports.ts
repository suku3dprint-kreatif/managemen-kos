import type { Kamar, Pembayaran, Penyewa } from '@/types';
import { calcHargaSewa } from './calculations';

export interface DetailRow {
  penyewaNama: string;
  kamarNo: string;
  durasiKontrak: number;
  seharusnya: number;
  diterima: number;
  kurang: number;
  status: 'Lunas' | 'Tunggakan';
}

export function buildDetailRows(penyewa: Penyewa[], kamar: Kamar[], pembayaran: Pembayaran[], bulan: string): DetailRow[] {
  const [year, month] = bulan.split('-').map(Number);
  const bulanStart = new Date(year, month - 1, 1);
  const bulanEnd = new Date(year, month, 0);

  return penyewa
    .filter((p) => {
      if (p.status !== 'aktif') return false;
      const masuk = new Date(p.tanggalMasuk);
      const berakhir = new Date(p.tanggalBerakhir);
      return masuk <= bulanEnd && berakhir >= bulanStart;
    })
    .map((p) => {
      const k = kamar.find((km) => km.nomorKamar === p.kamarNo);
      const seharusnya = calcHargaSewa(k, p.durasiKontrak);
      const pay = pembayaran.find((pm) => pm.penyewaId === p.id && pm.bulan === bulan);
      const diterima = pay && pay.status !== 'belum' ? pay.total : 0;
      const kurang = Math.max(0, seharusnya - diterima);
      return {
        penyewaNama: p.nama,
        kamarNo: p.kamarNo,
        durasiKontrak: p.durasiKontrak,
        seharusnya,
        diterima,
        kurang,
        status: kurang > 0 ? 'Tunggakan' : ('Lunas' as const),
      };
    });
}

export function buildTrend12Bulan(penyewa: Penyewa[], kamar: Kamar[], pembayaran: Pembayaran[], akhirBulan: string) {
  const [year, month] = akhirBulan.split('-').map(Number);
  const months: string[] = [];
  for (let i = 11; i >= 0; i--) {
    const d = new Date(year, month - 1 - i, 1);
    months.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
  }
  return months.map((m) => {
    const rows = buildDetailRows(penyewa, kamar, pembayaran, m);
    const seharusnya = rows.reduce((s, r) => s + r.seharusnya, 0);
    const diterima = rows.reduce((s, r) => s + r.diterima, 0);
    const kurang = seharusnya - diterima;
    const pct = seharusnya > 0 ? Math.round((diterima / seharusnya) * 100) : 0;
    return { bulan: m, seharusnya, diterima, kurang, pct };
  });
}
