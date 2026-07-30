'use client';

import React, { useMemo, useState } from 'react';
import { useAppData } from '@/context/AppContext';
import { Card } from '@/components/shared/Card';
import { Badge } from '@/components/shared/Badge';
import { Button } from '@/components/shared/Button';
import { Modal } from '@/components/shared/Modal';
import { Field, Input, Select } from '@/components/shared/Input';
import { formatRupiah } from '@/lib/formatters';
import { validateHarga } from '@/lib/validators';
import type { Kamar, StatusKamar } from '@/types';

const LANTAI_1 = ['101', '102', '103', '104', '105', '106', '107', '108'];
const LANTAI_2 = ['201', '202', '203', '204', '205', '206', '207', '208', '209'];

const STATUS_TONE: Record<StatusKamar, 'success' | 'neutral' | 'warning' | 'info'> = {
  terisi: 'success',
  kosong: 'neutral',
  maintenance: 'warning',
  pemilik: 'info',
};

const STATUS_LABEL: Record<StatusKamar, string> = {
  terisi: 'Terisi',
  kosong: 'Kosong',
  maintenance: 'Maintenance',
  pemilik: 'Pemilik',
};

export default function KamarPage() {
  const { data, updateKamar, bulkUpdateKamarHarga, showToast } = useAppData();
  const { kamar, penyewa } = data;
  const [editing, setEditing] = useState<Kamar | undefined>(undefined);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [bulkGroup, setBulkGroup] = useState<'lantai1' | 'lantai2'>('lantai1');
  const [bulkBulanan, setBulkBulanan] = useState('');
  const [bulkTiga, setBulkTiga] = useState('');
  const [bulkError, setBulkError] = useState<string | null>(null);

  const kamarByNo = useMemo(() => {
    const map: Record<string, Kamar> = {};
    kamar.forEach((k) => (map[k.nomorKamar] = k));
    return map;
  }, [kamar]);

  function penyewaNama(id: string | null) {
    if (!id) return null;
    return penyewa.find((p) => p.id === id)?.nama ?? null;
  }

  function handleBulkSubmit(e: React.FormEvent) {
    e.preventDefault();
    const bulanan = Number(bulkBulanan);
    const tiga = Number(bulkTiga);
    const err = validateHarga(bulanan) || validateHarga(tiga);
    if (err) {
      setBulkError(err);
      return;
    }
    const list = bulkGroup === 'lantai1' ? LANTAI_1.filter((n) => n !== '101') : LANTAI_2;
    bulkUpdateKamarHarga(list, bulanan, tiga);
    showToast('Harga kamar berhasil diperbarui untuk grup');
    setBulkOpen(false);
    setBulkBulanan('');
    setBulkTiga('');
    setBulkError(null);
  }

  function renderRoomCard(no: string) {
    const k = kamarByNo[no];
    if (!k) return null;
    const nama = penyewaNama(k.penyewaId);
    return (
      <Card key={no} className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="text-lg font-semibold text-[#333]">{no}</span>
          <Badge tone={STATUS_TONE[k.status]}>{STATUS_LABEL[k.status]}</Badge>
        </div>
        {nama && <p className="text-sm text-gray-600">Penyewa: {nama}</p>}
        {k.status !== 'pemilik' && (
          <>
            <p className="text-sm text-gray-600">Bulanan: {formatRupiah(k.hargaBulanan)}</p>
            <p className="text-sm text-gray-600">3 Bulan: {formatRupiah(k.harga3Bulan)}</p>
          </>
        )}
        {k.catatan && <p className="text-xs italic text-gray-400">{k.catatan}</p>}
        {k.status !== 'pemilik' && (
          <Button variant="secondary" className="mt-2" onClick={() => setEditing(k)}>
            Edit Kamar
          </Button>
        )}
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-semibold text-[#333]">Manajemen Kamar</h1>
        <Button onClick={() => setBulkOpen(true)}>Edit Harga Grup</Button>
      </div>

      <div>
        <h2 className="mb-3 text-sm font-semibold text-gray-500">Lantai 1</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {LANTAI_1.map(renderRoomCard)}
        </div>
      </div>

      <div>
        <h2 className="mb-3 text-sm font-semibold text-gray-500">Lantai 2</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {LANTAI_2.map(renderRoomCard)}
        </div>
      </div>

      <Modal open={!!editing} onClose={() => setEditing(undefined)} title={`Edit Kamar ${editing?.nomorKamar ?? ''}`}>
        {editing && (
          <KamarEditForm
            kamar={editing}
            penyewaAktif={penyewa.filter((p) => p.status === 'aktif')}
            onSave={(patch) => {
              updateKamar(editing.nomorKamar, patch);
              showToast('Kamar berhasil diperbarui');
              setEditing(undefined);
            }}
            onCancel={() => setEditing(undefined)}
          />
        )}
      </Modal>

      <Modal open={bulkOpen} onClose={() => setBulkOpen(false)} title="Edit Harga per Grup">
        <form onSubmit={handleBulkSubmit}>
          <Field label="Grup Kamar" htmlFor="bulkGroup" required>
            <Select id="bulkGroup" value={bulkGroup} onChange={(e) => setBulkGroup(e.target.value as typeof bulkGroup)}>
              <option value="lantai1">Semua Lantai 1 (kecuali 101)</option>
              <option value="lantai2">Semua Lantai 2</option>
            </Select>
          </Field>
          <Field label="Harga Bulanan (Rp)" htmlFor="bulkBulanan" required error={bulkError}>
            <Input id="bulkBulanan" type="number" min={1} value={bulkBulanan} onChange={(e) => setBulkBulanan(e.target.value)} />
          </Field>
          <Field label="Harga 3 Bulan (Rp)" htmlFor="bulkTiga" required>
            <Input id="bulkTiga" type="number" min={1} value={bulkTiga} onChange={(e) => setBulkTiga(e.target.value)} />
          </Field>
          <div className="mt-4 flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setBulkOpen(false)}>
              Batal
            </Button>
            <Button type="submit">Simpan</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

function KamarEditForm({
  kamar,
  penyewaAktif,
  onSave,
  onCancel,
}: {
  kamar: Kamar;
  penyewaAktif: { id: string; nama: string }[];
  onSave: (patch: Partial<Kamar>) => void;
  onCancel: () => void;
}) {
  const [hargaBulanan, setHargaBulanan] = useState(String(kamar.hargaBulanan));
  const [harga3Bulan, setHarga3Bulan] = useState(String(kamar.harga3Bulan));
  const [status, setStatus] = useState<StatusKamar>(kamar.status);
  const [penyewaId, setPenyewaId] = useState<string>(kamar.penyewaId ?? '');
  const [catatan, setCatatan] = useState(kamar.catatan);
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const bulanan = Number(hargaBulanan);
    const tiga = Number(harga3Bulan);
    const err = validateHarga(bulanan) || validateHarga(tiga);
    if (err) {
      setError(err);
      return;
    }
    onSave({
      hargaBulanan: bulanan,
      harga3Bulan: tiga,
      status,
      penyewaId: status === 'terisi' ? penyewaId || null : null,
      catatan,
    });
  }

  return (
    <form onSubmit={handleSubmit}>
      <Field label="Harga Bulanan (Rp)" htmlFor="hargaBulanan" required error={error}>
        <Input id="hargaBulanan" type="number" min={1} value={hargaBulanan} onChange={(e) => setHargaBulanan(e.target.value)} />
      </Field>
      <Field label="Harga 3 Bulan (Rp)" htmlFor="harga3Bulan" required>
        <Input id="harga3Bulan" type="number" min={1} value={harga3Bulan} onChange={(e) => setHarga3Bulan(e.target.value)} />
      </Field>
      <Field label="Status Kamar" htmlFor="status" required>
        <Select id="status" value={status} onChange={(e) => setStatus(e.target.value as StatusKamar)}>
          <option value="kosong">Kosong</option>
          <option value="terisi">Terisi</option>
          <option value="maintenance">Maintenance</option>
        </Select>
      </Field>
      {status === 'terisi' && (
        <Field label="Penyewa" htmlFor="penyewaId" required>
          <Select id="penyewaId" value={penyewaId} onChange={(e) => setPenyewaId(e.target.value)}>
            <option value="">Pilih penyewa...</option>
            {penyewaAktif.map((p) => (
              <option key={p.id} value={p.id}>
                {p.nama}
              </option>
            ))}
          </Select>
        </Field>
      )}
      <Field label="Catatan / Maintenance" htmlFor="catatan">
        <Input id="catatan" value={catatan} onChange={(e) => setCatatan(e.target.value)} />
      </Field>
      <div className="mt-4 flex justify-end gap-2">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Batal
        </Button>
        <Button type="submit">Simpan</Button>
      </div>
    </form>
  );
}
