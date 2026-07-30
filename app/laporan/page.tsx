'use client';

import React, { useMemo, useState } from 'react';
import Papa from 'papaparse';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { Download, FileText } from 'lucide-react';
import { useAppData } from '@/context/AppContext';
import { Card } from '@/components/shared/Card';
import { Button } from '@/components/shared/Button';
import { Badge } from '@/components/shared/Badge';
import { Select } from '@/components/shared/Input';
import { Table, Thead, Tbody, Tr, Th, Td, EmptyState } from '@/components/shared/Table';
import { formatRupiah, monthLabel, currentYearMonth } from '@/lib/formatters';
import { getOccupancy } from '@/lib/calculations';
import { buildDetailRows, buildTrend12Bulan } from '@/lib/reports';
import type { ReportType } from '@/types';

function monthOptions(): string[] {
  const now = new Date();
  const options: string[] = [];
  for (let i = -6; i <= 6; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
    options.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
  }
  return options;
}

export default function LaporanPage() {
  const { data, showToast } = useAppData();
  const { penyewa, kamar, pembayaran, config } = data;
  const [bulan, setBulan] = useState(currentYearMonth());
  const [tipe, setTipe] = useState<ReportType>('ringkas');

  const detailRows = useMemo(() => buildDetailRows(penyewa, kamar, pembayaran, bulan), [penyewa, kamar, pembayaran, bulan]);
  const trend = useMemo(() => buildTrend12Bulan(penyewa, kamar, pembayaran, bulan), [penyewa, kamar, pembayaran, bulan]);
  const occupancy = useMemo(() => getOccupancy(kamar), [kamar]);

  const seharusnya = detailRows.reduce((s, r) => s + r.seharusnya, 0);
  const diterima = detailRows.reduce((s, r) => s + r.diterima, 0);
  const kurang = seharusnya - diterima;
  const pctBayar = seharusnya > 0 ? Math.round((diterima / seharusnya) * 100) : 0;

  const lunasCount = detailRows.filter((r) => r.status === 'Lunas').length;
  const tunggakanCount = detailRows.filter((r) => r.status === 'Tunggakan').length;
  const avgPembayaran = detailRows.length ? Math.round(diterima / detailRows.length) : 0;
  const problematic = detailRows.filter((r) => r.kurang > 0);

  function exportCSV() {
    const rows = detailRows.map((r) => ({
      Penyewa: r.penyewaNama,
      Kamar: r.kamarNo,
      Seharusnya: r.seharusnya,
      Diterima: r.diterima,
      Kurang: r.kurang,
      Status: r.status,
    }));
    const csv = Papa.unparse(rows);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Laporan-${bulan}.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('CSV berhasil diunduh');
  }

  function exportPDF() {
    const doc = new jsPDF();
    doc.setFontSize(14);
    doc.text(config.kosName, 14, 16);
    doc.setFontSize(9);
    doc.text(config.kosAddress, 14, 22);
    doc.text(`Laporan ${tipe} - Periode ${monthLabel(bulan)}`, 14, 28);
    doc.text(`Dicetak: ${new Date().toLocaleString('id-ID')}`, 14, 33);

    autoTable(doc, {
      startY: 38,
      head: [['Penyewa', 'Kamar', 'Seharusnya', 'Diterima', 'Kurang', 'Status']],
      body: detailRows.map((r) => [
        r.penyewaNama,
        r.kamarNo,
        formatRupiah(r.seharusnya),
        formatRupiah(r.diterima),
        formatRupiah(r.kurang),
        r.status,
      ]),
    });

    doc.save(`Laporan-${bulan}.pdf`);
    showToast('PDF berhasil diunduh');
  }

  return (
    <div className="flex flex-col gap-4">
      <h1 className="text-2xl font-semibold text-[#333]">Laporan Keuangan & Analytics</h1>

      <Card>
        <div className="flex flex-wrap items-center gap-3">
          <Select value={bulan} onChange={(e) => setBulan(e.target.value)} className="w-auto">
            {monthOptions().map((m) => (
              <option key={m} value={m}>
                {monthLabel(m)}
              </option>
            ))}
          </Select>
          <div className="flex gap-2" role="radiogroup" aria-label="Tipe Laporan">
            {(['ringkas', 'detail', 'analisis'] as ReportType[]).map((t) => (
              <button
                key={t}
                role="radio"
                aria-checked={tipe === t}
                onClick={() => setTipe(t)}
                className={`rounded-md px-3 py-1.5 text-sm font-medium capitalize ${
                  tipe === t ? 'bg-[#667eea] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
          <div className="ml-auto flex gap-2">
            <Button variant="secondary" onClick={exportCSV} className="flex items-center gap-1">
              <Download size={16} /> CSV
            </Button>
            <Button variant="secondary" onClick={exportPDF} className="flex items-center gap-1">
              <FileText size={16} /> PDF
            </Button>
          </div>
        </div>
      </Card>

      {tipe === 'ringkas' && (
        <Card>
          <h2 className="mb-3 text-sm font-semibold text-[#333]">Laporan Ringkas - {monthLabel(bulan)}</h2>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <SummaryItem label="Seharusnya Diterima" value={formatRupiah(seharusnya)} />
            <SummaryItem label="Total Diterima" value={formatRupiah(diterima)} />
            <SummaryItem label="Kurang / Surplus" value={formatRupiah(kurang)} />
            <SummaryItem label="% Tingkat Pembayaran" value={`${pctBayar}%`} />
          </div>
        </Card>
      )}

      {tipe === 'detail' && (
        <Card>
          <h2 className="mb-3 text-sm font-semibold text-[#333]">Laporan Detail - {monthLabel(bulan)}</h2>
          {detailRows.length === 0 ? (
            <EmptyState message="Tidak ada data penyewa pada bulan ini" />
          ) : (
            <Table>
              <Thead>
                <Tr>
                  <Th>Penyewa</Th>
                  <Th>Kamar</Th>
                  <Th>Durasi</Th>
                  <Th>Seharusnya</Th>
                  <Th>Diterima</Th>
                  <Th>Kurang</Th>
                  <Th>Status</Th>
                </Tr>
              </Thead>
              <Tbody>
                {detailRows.map((r) => (
                  <Tr key={r.penyewaNama + r.kamarNo}>
                    <Td>{r.penyewaNama}</Td>
                    <Td>{r.kamarNo}</Td>
                    <Td>{r.durasiKontrak} bulan</Td>
                    <Td>{formatRupiah(r.seharusnya)}</Td>
                    <Td>{formatRupiah(r.diterima)}</Td>
                    <Td>{formatRupiah(r.kurang)}</Td>
                    <Td>
                      <Badge tone={r.status === 'Lunas' ? 'success' : 'danger'}>{r.status}</Badge>
                    </Td>
                  </Tr>
                ))}
              </Tbody>
            </Table>
          )}
        </Card>
      )}

      {tipe === 'analisis' && (
        <div className="flex flex-col gap-4">
          <Card>
            <h2 className="mb-3 text-sm font-semibold text-[#333]">Analisis Pembayaran - {monthLabel(bulan)}</h2>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              <SummaryItem label="Penyewa Lunas" value={String(lunasCount)} />
              <SummaryItem label="Penyewa Tunggakan" value={String(tunggakanCount)} />
              <SummaryItem label="Rata-rata Pembayaran" value={formatRupiah(avgPembayaran)} />
              <SummaryItem
                label="Occupancy Rate"
                value={`${occupancy.total ? Math.round((occupancy.terisi / occupancy.total) * 100) : 0}%`}
              />
            </div>
          </Card>

          <Card>
            <h2 className="mb-3 text-sm font-semibold text-[#333]">Tren 12 Bulan Terakhir</h2>
            <Table>
              <Thead>
                <Tr>
                  <Th>Bulan</Th>
                  <Th>Seharusnya</Th>
                  <Th>Diterima</Th>
                  <Th>Kurang</Th>
                  <Th>% Pembayaran</Th>
                </Tr>
              </Thead>
              <Tbody>
                {trend.map((t) => (
                  <Tr key={t.bulan}>
                    <Td>{monthLabel(t.bulan)}</Td>
                    <Td>{formatRupiah(t.seharusnya)}</Td>
                    <Td>{formatRupiah(t.diterima)}</Td>
                    <Td>{formatRupiah(t.kurang)}</Td>
                    <Td>{t.pct}%</Td>
                  </Tr>
                ))}
              </Tbody>
            </Table>
          </Card>

          <Card>
            <h2 className="mb-3 text-sm font-semibold text-[#333]">Penyewa Bermasalah (Tunggakan)</h2>
            {problematic.length === 0 ? (
              <EmptyState message="Tidak ada penyewa bermasalah bulan ini" />
            ) : (
              <ul className="flex flex-col gap-1 text-sm text-gray-700">
                {problematic.map((r) => (
                  <li key={r.penyewaNama + r.kamarNo} className="flex justify-between">
                    <span>{r.penyewaNama} (Kamar {r.kamarNo})</span>
                    <span className="font-medium text-[#e74c3c]">{formatRupiah(r.kurang)}</span>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      )}
    </div>
  );
}

function SummaryItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-xs uppercase text-gray-500">{label}</p>
      <p className="text-lg font-semibold text-[#333]">{value}</p>
    </div>
  );
}
