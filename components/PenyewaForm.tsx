'use client';

import React, { useState } from 'react';
import type { DurasiKontrak, Penyewa, StatusPenyewa } from '@/types';
import { Field, Input, Select, Textarea } from '@/components/shared/Input';
import { Button } from '@/components/shared/Button';
import {
  validateNama,
  validateNoHp,
  validateEmail,
  validateTanggalMasuk,
  validateKamarUnique,
} from '@/lib/validators';

const KAMAR_OPTIONS = [
  '102', '103', '104', '105', '106', '107', '108',
  '201', '202', '203', '204', '205', '206', '207', '208', '209',
];

export interface PenyewaFormValues {
  nama: string;
  noHp: string;
  email: string;
  alamatAsal: string;
  tanggalMasuk: string;
  noKtp: string;
  pekerjaan: string;
  emergencyContact: string;
  fotoId: string;
  kamarNo: string;
  durasiKontrak: DurasiKontrak;
  status: StatusPenyewa;
  catatan: string;
}

function toDateInputValue(iso: string): string {
  if (!iso) return '';
  return new Date(iso).toISOString().slice(0, 10);
}

export function PenyewaForm({
  initial,
  editingId,
  existingPenyewa,
  onSubmit,
  onCancel,
}: {
  initial?: Penyewa;
  editingId?: string;
  existingPenyewa: Penyewa[];
  onSubmit: (values: PenyewaFormValues) => void;
  onCancel: () => void;
}) {
  const [values, setValues] = useState<PenyewaFormValues>({
    nama: initial?.nama ?? '',
    noHp: initial?.noHp ?? '',
    email: initial?.email ?? '',
    alamatAsal: initial?.alamatAsal ?? '',
    tanggalMasuk: initial ? toDateInputValue(initial.tanggalMasuk) : '',
    noKtp: initial?.noKtp ?? '',
    pekerjaan: initial?.pekerjaan ?? '',
    emergencyContact: initial?.emergencyContact ?? '',
    fotoId: initial?.fotoId ?? '',
    kamarNo: initial?.kamarNo ?? KAMAR_OPTIONS[0],
    durasiKontrak: initial?.durasiKontrak ?? 1,
    status: initial?.status ?? 'aktif',
    catatan: initial?.catatan ?? '',
  });
  const [errors, setErrors] = useState<Record<string, string | null>>({});

  function update<K extends keyof PenyewaFormValues>(key: K, value: PenyewaFormValues[K]) {
    setValues((v) => ({ ...v, [key]: value }));
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const nextErrors: Record<string, string | null> = {
      nama: validateNama(values.nama),
      noHp: validateNoHp(values.noHp),
      email: validateEmail(values.email),
      tanggalMasuk: validateTanggalMasuk(values.tanggalMasuk),
      kamarNo: validateKamarUnique(values.kamarNo, editingId, existingPenyewa),
    };
    setErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) return;
    onSubmit({ ...values, tanggalMasuk: new Date(values.tanggalMasuk).toISOString() });
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <Field label="Nama Penyewa" htmlFor="nama" required error={errors.nama}>
        <Input id="nama" value={values.nama} onChange={(e) => update('nama', e.target.value)} maxLength={100} />
      </Field>
      <Field label="No HP" htmlFor="noHp" required error={errors.noHp}>
        <Input
          id="noHp"
          placeholder="08xx-xxxx-xxxx"
          value={values.noHp}
          onChange={(e) => update('noHp', e.target.value)}
        />
      </Field>
      <Field label="Email" htmlFor="email" error={errors.email}>
        <Input id="email" type="email" value={values.email} onChange={(e) => update('email', e.target.value)} />
      </Field>
      <Field label="Alamat Asal" htmlFor="alamatAsal">
        <Input id="alamatAsal" value={values.alamatAsal} onChange={(e) => update('alamatAsal', e.target.value)} />
      </Field>
      <Field label="Tanggal Masuk" htmlFor="tanggalMasuk" required error={errors.tanggalMasuk}>
        <Input
          id="tanggalMasuk"
          type="date"
          value={values.tanggalMasuk}
          onChange={(e) => update('tanggalMasuk', e.target.value)}
        />
      </Field>
      <Field label="Kamar" htmlFor="kamarNo" required error={errors.kamarNo}>
        <Select id="kamarNo" value={values.kamarNo} onChange={(e) => update('kamarNo', e.target.value)}>
          {KAMAR_OPTIONS.map((k) => (
            <option key={k} value={k}>
              {k}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Durasi Kontrak" htmlFor="durasiKontrak" required>
        <Select
          id="durasiKontrak"
          value={values.durasiKontrak}
          onChange={(e) => update('durasiKontrak', Number(e.target.value) as DurasiKontrak)}
        >
          <option value={1}>1 Bulan</option>
          <option value={3}>3 Bulan</option>
        </Select>
      </Field>
      <Field label="No KTP" htmlFor="noKtp">
        <Input id="noKtp" value={values.noKtp} onChange={(e) => update('noKtp', e.target.value)} />
      </Field>
      <Field label="Pekerjaan" htmlFor="pekerjaan">
        <Input id="pekerjaan" value={values.pekerjaan} onChange={(e) => update('pekerjaan', e.target.value)} />
      </Field>
      <Field label="Emergency Contact" htmlFor="emergencyContact">
        <Input
          id="emergencyContact"
          value={values.emergencyContact}
          onChange={(e) => update('emergencyContact', e.target.value)}
        />
      </Field>
      <Field label="Foto ID (URL)" htmlFor="fotoId">
        <Input id="fotoId" value={values.fotoId} onChange={(e) => update('fotoId', e.target.value)} />
      </Field>
      <div className="mb-3 flex items-center gap-2">
        <input
          id="status"
          type="checkbox"
          checked={values.status === 'aktif'}
          onChange={(e) => update('status', e.target.checked ? 'aktif' : 'tidak aktif')}
        />
        <label htmlFor="status" className="text-sm text-gray-700">
          Status Aktif
        </label>
      </div>
      <Field label="Catatan Khusus" htmlFor="catatan">
        <Textarea id="catatan" rows={3} value={values.catatan} onChange={(e) => update('catatan', e.target.value)} />
      </Field>
      <div className="mt-4 flex justify-end gap-2">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Batal
        </Button>
        <Button type="submit">{editingId ? 'Simpan Perubahan' : 'Tambah Penyewa'}</Button>
      </div>
    </form>
  );
}
