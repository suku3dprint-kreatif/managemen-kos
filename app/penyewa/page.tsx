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
import { PenyewaForm, PenyewaFormValues } from '@/components/PenyewaForm';
import { formatDateDisplay } from '@/lib/formatters';
import type { Penyewa } from '@/types';

type SortKey = 'nama' | 'kamarNo' | 'tanggalMasuk' | 'tanggalBerakhir';

export default function PenyewaPage() {
  const { data, addPenyewa, updatePenyewa, deletePenyewa, showToast } = useAppData();
  const { penyewa } = data;

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Penyewa | undefined>(undefined);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<'semua' | 'aktif' | 'tidak aktif'>('semua');
  const [sortKey, setSortKey] = useState<SortKey>('nama');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    let list = penyewa.filter((p) => {
      const matchesSearch =
        p.nama.toLowerCase().includes(search.toLowerCase()) ||
        p.kamarNo.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = filterStatus === 'semua' || p.status === filterStatus;
      return matchesSearch && matchesStatus;
    });
    list = [...list].sort((a, b) => {
      if (sortKey === 'nama') return a.nama.localeCompare(b.nama);
      if (sortKey === 'kamarNo') return a.kamarNo.localeCompare(b.kamarNo);
      if (sortKey === 'tanggalMasuk') return a.tanggalMasuk.localeCompare(b.tanggalMasuk);
      return a.tanggalBerakhir.localeCompare(b.tanggalBerakhir);
    });
    return list;
  }, [penyewa, search, filterStatus, sortKey]);

  function openAdd() {
    setEditing(undefined);
    setModalOpen(true);
  }

  function openEdit(p: Penyewa) {
    setEditing(p);
    setModalOpen(true);
  }

  function handleSubmit(values: PenyewaFormValues) {
    if (editing) {
      updatePenyewa(editing.id, values);
      showToast('Data penyewa berhasil diperbarui');
    } else {
      addPenyewa(values);
      showToast('Penyewa baru berhasil ditambahkan');
    }
    setModalOpen(false);
  }

  function handleDelete(id: string) {
    deletePenyewa(id);
    showToast('Penyewa dihapus', 'info');
    setConfirmDeleteId(null);
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-2xl font-semibold text-[#333]">Manajemen Penyewa</h1>
        <Button onClick={openAdd} className="flex items-center gap-1">
          <Plus size={16} /> Tambah Penyewa
        </Button>
      </div>

      <Card>
        <div className="mb-4 flex flex-wrap gap-3">
          <div className="relative flex-1 min-w-[200px]">
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <Input
              placeholder="Cari nama atau kamar..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <Select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value as typeof filterStatus)} className="w-auto">
            <option value="semua">Semua Status</option>
            <option value="aktif">Aktif</option>
            <option value="tidak aktif">Tidak Aktif</option>
          </Select>
          <Select value={sortKey} onChange={(e) => setSortKey(e.target.value as SortKey)} className="w-auto">
            <option value="nama">Urutkan: Nama</option>
            <option value="kamarNo">Urutkan: Kamar</option>
            <option value="tanggalMasuk">Urutkan: Tgl Masuk</option>
            <option value="tanggalBerakhir">Urutkan: Tgl Berakhir</option>
          </Select>
        </div>

        {filtered.length === 0 ? (
          <EmptyState message="Tidak ada penyewa ditemukan" />
        ) : (
          <Table>
            <Thead>
              <Tr>
                <Th>Nama</Th>
                <Th>Kamar</Th>
                <Th>Durasi</Th>
                <Th>Masuk</Th>
                <Th>Berakhir</Th>
                <Th>Status</Th>
                <Th>Aksi</Th>
              </Tr>
            </Thead>
            <Tbody>
              {filtered.map((p) => (
                <Tr key={p.id}>
                  <Td>{p.nama}</Td>
                  <Td>{p.kamarNo}</Td>
                  <Td>{p.durasiKontrak} bulan</Td>
                  <Td>{formatDateDisplay(p.tanggalMasuk)}</Td>
                  <Td>{formatDateDisplay(p.tanggalBerakhir)}</Td>
                  <Td>
                    <Badge tone={p.status === 'aktif' ? 'success' : 'neutral'}>
                      {p.status === 'aktif' ? 'Aktif' : 'Tidak Aktif'}
                    </Badge>
                  </Td>
                  <Td>
                    <div className="flex gap-2">
                      <button
                        aria-label={`Edit ${p.nama}`}
                        onClick={() => openEdit(p)}
                        className="rounded p-1 text-[#667eea] hover:bg-gray-100"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        aria-label={`Hapus ${p.nama}`}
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

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Penyewa' : 'Tambah Penyewa'}>
        <PenyewaForm
          initial={editing}
          editingId={editing?.id}
          existingPenyewa={penyewa}
          onSubmit={handleSubmit}
          onCancel={() => setModalOpen(false)}
        />
      </Modal>

      <Modal open={!!confirmDeleteId} onClose={() => setConfirmDeleteId(null)} title="Konfirmasi Hapus">
        <p className="mb-4 text-sm text-gray-600">
          Apakah Anda yakin ingin menghapus penyewa ini? Tindakan ini tidak dapat dibatalkan.
        </p>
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
