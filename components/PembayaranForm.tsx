'use client';

import React, { useMemo, useState } from 'react';
import type { MetodePembayaran, Pembayaran, Penyewa, Kamar } from '@/types';
import { Field, Input, Select, Textarea } from '@/components/shared/Input';
import { Button } from '@/components/shared/Button';
import { calcHargaSewa } from '@/lib/calculations';
import { currentYearMonth } from '@/lib/formatters';

export interface PembayaranFormValues {
  penyewaId: string;
  bulan: string;
  jumlahSewa: number;
  jumlahUtilitas: number;
  total: number;
  tanggalTarget: string;
  tanggalPembayaran: string | null;
  metode: MetodePembayaran;
  catatan: string;
}

function targetDateFor(penyewa: Penyewa, bulan: string): string {
  const masuk = new Date(penyewa.tanggalMasuk);
  const [year, month] = bulan.split('-').map(Number);
  const day = masuk.getDate();
  const target = new Date(year, month - 1, day);
  return target.toISOString().slice(0, 10);
}

export function PembayaranForm({
  initial,
  penyewaAktif,
  kamar,
  onSubmit,
  onCancel,
}: {
  initial?: Pembayaran;
  penyewaAktif: Penyewa[];
  kamar: Kamar[];
  onSubmit: (values: PembayaranFormValues) => void;
  onCancel: () => void;
}) {
  const [penyewaId, setPenyewaId] = useState(initial?.penyewaId ?? penyewaAktif[0]?.id ?? '');
  const [bulan, setBulan] = useState(initial?.bulan ?? currentYearMonth());
  const [jumlahUtilitas, setJumlahUtilitas] = useState(String(initial?.jumlahUtilitas ?? 0));
  const [jumlahSewaOverride, setJumlahSewaOverride] = useState<string | null>(
    initial ? String(initial.jumlahSewa) : null
  );
  const [tanggalPembayaran, setTanggalPembayaran] = useState(
    initial?.tanggalPembayaran ? initial.tanggalPembayaran.slice(0, 10) : ''
  );
  const [metode, setMetode] = useState<MetodePembayaran>(initial?.metode ?? 'transfer');
  const [catatan, setCatatan] = useState(initial?.catatan ?? '');
  const [error, setError] = useState<string | null>(null);

  const selectedPenyewa = penyewaAktif.find((p) => p.id === penyewaId);
  const autoSewa = useMemo(() => {
    if (!selectedPenyewa) return 0;
    const k = kamar.find((km) => km.nomorKamar === selectedPenyewa.kamarNo);
    return calcHargaSewa(k, selectedPenyewa.durasiKontrak);
  }, [selectedPenyewa, kamar]);

  const jumlahSewa = jumlahSewaOverride !== null ? Number(jumlahSewaOverride) : autoSewa;
  const total = jumlahSewa + Number(jumlahUtilitas || 0);
  const tanggalTarget = selectedPenyewa ? targetDateFor(selectedPenyewa, bulan) : '';

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!penyewaId) {
      setError('Pilih penyewa terlebih dahulu');
      return;
    }
    onSubmit({
      penyewaId,
      bulan,
      jumlahSewa,
      jumlahUtilitas: Number(jumlahUtilitas || 0),
      total,
      tanggalTarget: new Date(tanggalTarget).toISOString(),
      tanggalPembayaran: tanggalPembayaran ? new Date(tanggalPembayaran).toISOString() : null,
      metode,
      catatan,
    });
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <Field label="Penyewa" htmlFor="penyewaId" required error={error}>
        <Select id="penyewaId" value={penyewaId} onChange={(e) => { setPenyewaId(e.target.value); setJumlahSewaOverride(null); }}>
          {penyewaAktif.map((p) => (
            <option key={p.id} value={p.id}>
              {p.nama} - Kamar {p.kamarNo}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Bulan Pembayaran" htmlFor="bulan" required>
        <Input id="bulan" type="month" value={bulan} onChange={(e) => setBulan(e.target.value)} />
      </Field>
      <Field label="Jumlah Sewa (Rp)" htmlFor="jumlahSewa" required>
        <Input
          id="jumlahSewa"
          type="number"
          value={jumlahSewa}
          onChange={(e) => setJumlahSewaOverride(e.target.value)}
        />
      </Field>
      <Field label="Jumlah Utilitas (Rp)" htmlFor="jumlahUtilitas">
        <Input id="jumlahUtilitas" type="number" min={0} value={jumlahUtilitas} onChange={(e) => setJumlahUtilitas(e.target.value)} />
      </Field>
      <Field label="Total (Rp)" htmlFor="total">
        <Input id="total" type="number" value={total} disabled />
      </Field>
      <Field label="Tanggal Target Pembayaran" htmlFor="tanggalTarget">
        <Input id="tanggalTarget" type="date" value={tanggalTarget} disabled />
      </Field>
      <Field label="Tanggal Pembayaran Aktual" htmlFor="tanggalPembayaran" required>
        <Input
          id="tanggalPembayaran"
          type="date"
          value={tanggalPembayaran}
          onChange={(e) => setTanggalPembayaran(e.target.value)}
        />
      </Field>
      <Field label="Metode Pembayaran" htmlFor="metode" required>
        <Select id="metode" value={metode} onChange={(e) => setMetode(e.target.value as MetodePembayaran)}>
          <option value="tunai">Tunai</option>
          <option value="transfer">Transfer</option>
          <option value="cheque">Cheque</option>
          <option value="lainnya">Lainnya</option>
        </Select>
      </Field>
      <Field label="Catatan" htmlFor="catatan">
        <Textarea id="catatan" rows={2} value={catatan} onChange={(e) => setCatatan(e.target.value)} />
      </Field>
      <div className="mt-4 flex justify-end gap-2">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Batal
        </Button>
        <Button type="submit">{initial ? 'Simpan Perubahan' : 'Catat Pembayaran'}</Button>
      </div>
    </form>
  );
}
