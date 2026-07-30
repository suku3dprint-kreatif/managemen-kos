export function validateNama(nama: string): string | null {
  if (!nama.trim()) return 'Nama wajib diisi';
  if (nama.length > 100) return 'Nama maksimal 100 karakter';
  return null;
}

export function validateNoHp(noHp: string): string | null {
  const digits = noHp.replace(/\D/g, '');
  if (!digits) return 'No HP wajib diisi';
  if (digits.length < 10) return 'No HP minimal 10 digit';
  return null;
}

export function validateEmail(email: string): string | null {
  if (!email) return null;
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!re.test(email)) return 'Format email tidak valid';
  return null;
}

export function validateTanggalMasuk(tanggal: string): string | null {
  if (!tanggal) return 'Tanggal masuk wajib diisi';
  const d = new Date(tanggal);
  if (d.getTime() > Date.now()) return 'Tanggal masuk tidak boleh di masa depan';
  return null;
}

export function validateKamarUnique(
  kamarNo: string,
  excludeId: string | undefined,
  activePenyewa: { id: string; kamarNo: string; status: string }[]
): string | null {
  const conflict = activePenyewa.find(
    (p) => p.kamarNo === kamarNo && p.status === 'aktif' && p.id !== excludeId
  );
  if (conflict) return 'Kamar sudah ditempati penyewa aktif lain';
  return null;
}

export function validateHarga(value: number): string | null {
  if (isNaN(value) || value <= 0) return 'Harga harus lebih dari 0';
  return null;
}
