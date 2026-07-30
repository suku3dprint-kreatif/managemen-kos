export type DurasiKontrak = 1 | 3;

export type StatusPenyewa = 'aktif' | 'tidak aktif';

export interface Penyewa {
  id: string;
  nama: string;
  noHp: string;
  email: string;
  alamatAsal: string;
  tanggalMasuk: string; // ISO date
  tanggalBerakhir: string; // ISO date, auto-calculated
  noKtp: string;
  pekerjaan: string;
  emergencyContact: string;
  fotoId: string;
  kamarNo: string;
  durasiKontrak: DurasiKontrak;
  status: StatusPenyewa;
  catatan: string;
  createdAt: string;
  updatedAt: string;
}

export type StatusKamar = 'kosong' | 'terisi' | 'maintenance' | 'pemilik';

export interface Kamar {
  nomorKamar: string;
  hargaBulanan: number;
  harga3Bulan: number;
  status: StatusKamar;
  penyewaId: string | null;
  foto: string;
  catatan: string;
  createdAt: string;
  updatedAt: string;
}

export type MetodePembayaran = 'tunai' | 'transfer' | 'cheque' | 'lainnya';
export type StatusPembayaran = 'belum' | 'lunas' | 'terlambat';

export interface Pembayaran {
  id: string;
  penyewaId: string;
  bulan: string; // YYYY-MM
  jumlahSewa: number;
  jumlahUtilitas: number;
  total: number;
  tanggalTarget: string; // ISO date
  tanggalPembayaran: string | null; // ISO date
  metode: MetodePembayaran;
  catatan: string;
  status: StatusPembayaran;
  createdAt: string;
  updatedAt: string;
}

export type MessageType = 'private' | 'broadcast';

export interface Message {
  id: string;
  type: MessageType;
  penyewaId: string | null;
  penyewaNama: string;
  senderType: 'owner';
  message: string;
  timestamp: string;
  read: boolean;
}

export interface AppConfig {
  kosName: string;
  kosAddress: string;
  version: string;
  lastUpdated: string;
  settings: {
    currency: 'IDR';
    dateFormat: string;
    timezone: string;
  };
}

export interface AppData {
  penyewa: Penyewa[];
  kamar: Kamar[];
  pembayaran: Pembayaran[];
  messages: Message[];
  config: AppConfig;
}

export type ReportType = 'ringkas' | 'detail' | 'analisis';
