'use client';

import React, { useRef, useState } from 'react';
import { DatabaseBackup, Upload } from 'lucide-react';
import { useAppData } from '@/context/AppContext';
import { Card } from '@/components/shared/Card';
import { Button } from '@/components/shared/Button';
import { Modal } from '@/components/shared/Modal';
import { downloadJSON, parseImportedJSON } from '@/lib/storage';
import type { AppData } from '@/types';

export default function BackupPage() {
  const { data, replaceData, showToast } = useAppData();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [pendingImport, setPendingImport] = useState<AppData | null>(null);
  const [importError, setImportError] = useState<string | null>(null);

  function handleExport() {
    downloadJSON(data);
    showToast('Backup JSON berhasil diunduh');
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = parseImportedJSON(String(reader.result));
        setPendingImport(parsed);
        setImportError(null);
      } catch {
        setImportError('File backup tidak valid atau rusak');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  }

  function confirmImport() {
    if (!pendingImport) return;
    replaceData(pendingImport);
    setPendingImport(null);
    showToast('Data berhasil direstore');
  }

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-semibold text-[#333]">Backup & Restore Data</h1>

      <Card className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold text-[#333]">Export Data</h2>
        <p className="text-sm text-gray-600">
          Unduh seluruh data (penyewa, kamar, pembayaran, chat) sebagai file JSON untuk cadangan.
        </p>
        <Button onClick={handleExport} className="flex w-fit items-center gap-2">
          <DatabaseBackup size={16} /> Download Backup
        </Button>
      </Card>

      <Card className="flex flex-col gap-3">
        <h2 className="text-sm font-semibold text-[#333]">Import Data</h2>
        <p className="text-sm text-gray-600">
          Upload file backup JSON untuk mengembalikan data. Data saat ini akan digantikan sepenuhnya.
        </p>
        <input
          ref={fileInputRef}
          type="file"
          accept=".json"
          className="hidden"
          onChange={handleFileChange}
        />
        <Button
          variant="secondary"
          onClick={() => fileInputRef.current?.click()}
          className="flex w-fit items-center gap-2"
        >
          <Upload size={16} /> Upload Backup
        </Button>
        {importError && <p className="text-sm text-[#e74c3c]">{importError}</p>}
      </Card>

      <Modal open={!!pendingImport} onClose={() => setPendingImport(null)} title="Konfirmasi Restore Data">
        <p className="mb-4 text-sm text-gray-600">
          Replace semua data dengan backup ini? Tindakan ini tidak dapat dibatalkan.
        </p>
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={() => setPendingImport(null)}>
            Batal
          </Button>
          <Button variant="danger" onClick={confirmImport}>
            Ya, Restore
          </Button>
        </div>
      </Modal>
    </div>
  );
}
