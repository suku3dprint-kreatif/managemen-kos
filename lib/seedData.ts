import type { AppData, Kamar, Penyewa } from '@/types';
import { calcTanggalBerakhir } from './calculations';

const TIER_PRICES: Record<string, { bulanan: number; tiga: number }> = {
  '102': { bulanan: 550000, tiga: 1500000 },
  '103': { bulanan: 550000, tiga: 1500000 },
  '107': { bulanan: 550000, tiga: 1500000 },
  '104': { bulanan: 700000, tiga: 1950000 },
  '106': { bulanan: 700000, tiga: 1950000 },
  '105': { bulanan: 650000, tiga: 1800000 },
  '108': { bulanan: 650000, tiga: 1800000 },
  '201': { bulanan: 550000, tiga: 1500000 },
  '202': { bulanan: 550000, tiga: 1500000 },
  '203': { bulanan: 550000, tiga: 1500000 },
  '204': { bulanan: 650000, tiga: 1800000 },
  '205': { bulanan: 700000, tiga: 1950000 },
  '206': { bulanan: 600000, tiga: 1650000 },
  '207': { bulanan: 600000, tiga: 1650000 },
  '208': { bulanan: 600000, tiga: 1650000 },
  '209': { bulanan: 650000, tiga: 1650000 },
};

const ALL_ROOMS = [
  '101', '102', '103', '104', '105', '106', '107', '108',
  '201', '202', '203', '204', '205', '206', '207', '208', '209',
];

function buildKamar(): Kamar[] {
  const now = new Date().toISOString();
  return ALL_ROOMS.map((nomor) => {
    if (nomor === '101') {
      return {
        nomorKamar: nomor,
        hargaBulanan: 0,
        harga3Bulan: 0,
        status: 'pemilik' as const,
        penyewaId: null,
        foto: '',
        catatan: 'Kamar pemilik',
        createdAt: now,
        updatedAt: now,
      };
    }
    const tier = TIER_PRICES[nomor];
    return {
      nomorKamar: nomor,
      hargaBulanan: tier.bulanan,
      harga3Bulan: tier.tiga,
      status: 'kosong' as const,
      penyewaId: null,
      foto: '',
      catatan: '',
      createdAt: now,
      updatedAt: now,
    };
  });
}

function buildPenyewaSeed(): Penyewa[] {
  const now = new Date().toISOString();
  const base: Array<Pick<Penyewa, 'nama' | 'kamarNo' | 'durasiKontrak' | 'tanggalMasuk'>> = [
    { nama: 'Fitri', kamarNo: '201', durasiKontrak: 3, tanggalMasuk: '2024-01-01' },
    { nama: 'Dinda', kamarNo: '208', durasiKontrak: 1, tanggalMasuk: '2024-01-15' },
    { nama: 'Felda', kamarNo: '209', durasiKontrak: 3, tanggalMasuk: '2024-01-01' },
    { nama: 'Astrid', kamarNo: '108', durasiKontrak: 1, tanggalMasuk: '2024-01-20' },
  ];
  return base.map((b, i) => {
    const masukISO = new Date(b.tanggalMasuk).toISOString();
    return {
      id: `P-00${i + 1}-${Date.now() + i}`,
      nama: b.nama,
      noHp: '0812-0000-000' + (i + 1),
      email: '',
      alamatAsal: '',
      tanggalMasuk: masukISO,
      tanggalBerakhir: calcTanggalBerakhir(masukISO, b.durasiKontrak),
      noKtp: '',
      pekerjaan: '',
      emergencyContact: '',
      fotoId: '',
      kamarNo: b.kamarNo,
      durasiKontrak: b.durasiKontrak,
      status: 'aktif',
      catatan: '',
      createdAt: now,
      updatedAt: now,
    };
  });
}

export function buildSeedData(): AppData {
  const kamar = buildKamar();
  const penyewa = buildPenyewaSeed();
  penyewa.forEach((p) => {
    const k = kamar.find((km) => km.nomorKamar === p.kamarNo);
    if (k) {
      k.status = 'terisi';
      k.penyewaId = p.id;
    }
  });
  const now = new Date().toISOString();
  return {
    penyewa,
    kamar,
    pembayaran: [],
    messages: [],
    config: {
      kosName: 'Kost Biru MU 21',
      kosAddress: 'Jl. Margo Utomo No.21, Jetis, Mulyoagung, Kec. Dau, Kabupaten Malang, Jawa Timur 65151',
      version: 'Fase 3',
      lastUpdated: now,
      settings: {
        currency: 'IDR',
        dateFormat: 'DD/MM/YY',
        timezone: 'Asia/Jakarta',
      },
    },
  };
}
