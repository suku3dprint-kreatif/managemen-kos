'use client';

import React, { useMemo, useState } from 'react';
import { Plus, Pencil, Trash2, Search } from 'lucide-react';
import { useAppData } from '@/context/AppContext';
import { Card } from '@/components/shared/Card';
import { Button } from '@/components/shared/Button';
import { Badge } from '@/components/shared/Badge';
import { Modal } from '@/components/shared/Modal';
import { Input, Select } from '@/components/shared/Input';
import { Table, Thead, Tbody, Tr, Th, Td, EmptyState } from '@/components/shared/Table';
import { PembayaranForm, PembayaranFormValues } from '@/components/PembayaranForm';
import { formatRupiah, formatDateDisplay, monthLabel } from '@/lib/formatters';
import type { Pembayaran, StatusPembayaran } from '@/types';

const STATUS_TONE: Record<StatusPembayaran, 'success' | 'warning' | 'danger'> = {
  lunas: 'success',
  belum: 'warning',
  terlambat: 'danger',
};

const STATUS_LABEL: Record<StatusPembayaran, string> = {
  lunas: 'Lunas',
  belum: 'Belum',
  terlambat: 'Terlambat',
};

export default function PembayaranPage() {
  const { data, addPembayaran, updatePembayaran, deletePembayaran, showToast } = useAppData();
  const { pembayaran, penyewa, kamar } = data;

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Pembayaran | undefined>(undefined);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<'semua' | StatusPembayaran>('semua');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const penyewaAktif = penyewa.filter((p) => p.status === 'aktif');

  function penyewaNama(id: string) {
    return penyewa.find((p) => p.id === id)?.nama ?? '-';
  }

  const filtered = useMemo(() => {
    return pembayaran
      .filter((p) => {
        const nama = penyewaNama(p.penyewaId).toLowerCase();
        const matchesSearch = nama.includes(search.toLowerCase()) || p.bulan.includes(search);
        const matchesStatus = filterStatus === 'semua' || p.status === filterStatus;
        return matchesSearch && matchesStatus;
      })
      .sort((a, b) => (b.tanggalPembayaran ?? '').localeCompare(a.tanggalPembayaran ?? ''));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pembayaran, search, filterStatus, penyewa]);

  function handleSubmit(values: PembayaranFormValues) {
    if (editing) {
      updatePembayaran(editing.id, values);
      showToast('Pembayaran berhasil diperbarui');
    } else {
      addPembayaran(values);
      showToast('Pembayaran berhasil dicatat');
    }
    setModalOpen(false);
    setEditing(undefined);
  }

  function handleDelete(id: string) {
    deletePembayaran(id);
    showToast('Pembayaran dihapus', 'info');
    setConfirmDeleteId(null);
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-semibold text-[#333]">Pembayaran Sewa</h1>
        <Button
          onClick={() => {
            setEditing(undefined);
            setModalOpen(true);
          }}
          disabled={penyewaAktif.length === 0}
          className="flex items-center gap-1"
        >
          <Plus size={16} /> Catat Pembayaran
        </Button>
      </div>

      <Card>
        <div className="mb-4 flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <Input
              placeholder="Cari penyewa atau bulan (YYYY-MM)..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value as typeof filterStatus)} className="w-auto">
            <option value="semua">Semua Status</option>
            <option value="lunas">Lunas</option>
            <option value="terlambat">Terlambat</option>
            <option value="belum">Belum</option>
          </Select>
        </div>

        {filtered.length === 0 ? (
          <EmptyState message="Belum ada data pembayaran" />
        ) : (
          <Table>
            <Thead>
              <Tr>
                <Th>Penyewa</Th>
                <Th>Bulan</Th>
                <Th>Sewa</Th>
                <Th>Total</Th>
                <Th>Tgl Target</Th>
                <Th>Tgl Bayar</Th>
                <Th>Status</Th>
                <Th>Aksi</Th>
              </Tr>
            </Thead>
            <Tbody>
              {filtered.map((p) => (
                <Tr key={p.id}>
                  <Td>{penyewaNama(p.penyewaId)}</Td>
                  <Td>{monthLabel(p.bulan)}</Td>
                  <Td>{formatRupiah(p.jumlahSewa)}</Td>
                  <Td>{formatRupiah(p.total)}</Td>
                  <Td>{formatDateDisplay(p.tanggalTarget)}</Td>
                  <Td>{formatDateDisplay(p.tanggalPembayaran)}</Td>
                  <Td>
                    <Badge tone={STATUS_TONE[p.status]}>{STATUS_LABEL[p.status]}</Badge>
                  </Td>
                  <Td>
                    <div className="flex gap-2">
                      <button
                        aria-label="Edit pembayaran"
                        onClick={() => {
                          setEditing(p);
                          setModalOpen(true);
                        }}
                        className="rounded p-1 text-[#667eea] hover:bg-gray-100"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        aria-label="Hapus pembayaran"
                        onClick={() => setConfirmDeleteId(p.id)}
                        className="rounded p-1 text-[#e74c3c] hover:bg-gray-100"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </Td>
                </Tr>
              ))}
            </Tbody>
          </Table>
        )}
      </Card>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Pembayaran' : 'Catat Pembayaran'}
      >
        <PembayaranForm
          initial={editing}
          penyewaAktif={penyewaAktif}
          kamar={kamar}
          onSubmit={handleSubmit}
          onCancel={() => setModalOpen(false)}
        />
      </Modal>

      <Modal open={!!confirmDeleteId} onClose={() => setConfirmDeleteId(null)} title="Konfirmasi Hapus">
        <p className="mb-4 text-sm text-gray-600">Hapus data pembayaran ini?</p>
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setConfirmDeleteId(null)}>
            Batal
          </Button>
          <Button variant="danger" onClick={() => confirmDeleteId && handleDelete(confirmDeleteId)}>
            Hapus
          </Button>
        </div>
      </Modal>
    </div>
  );
}
