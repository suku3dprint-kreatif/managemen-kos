'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { useAppData } from '@/context/AppContext';
import { MetricCard, Card } from '@/components/shared/Card';
import { Badge } from '@/components/shared/Badge';
import { Table, Thead, Tbody, Tr, Th, Td, EmptyState } from '@/components/shared/Table';
import { formatRupiah, formatDateDisplay, currentYearMonth, monthLabel } from '@/lib/formatters';
import {
  getOccupancy,
  getPendapatanBulanIni,
  getPembayaranHariIni,
  getTunggakan,
  seharusnyaDiterima,
} from '@/lib/calculations';

export default function DashboardPage() {
  const { data } = useAppData();
  const { penyewa, kamar, pembayaran } = data;
  const bulanIni = currentYearMonth();

  const penyewaAktif = useMemo(() => penyewa.filter((p) => p.status === 'aktif'), [penyewa]);
  const occupancy = useMemo(() => getOccupancy(kamar), [kamar]);
  const pendapatan = useMemo(() => getPendapatanBulanIni(pembayaran, bulanIni), [pembayaran, bulanIni]);
  const bayarHariIni = useMemo(() => getPembayaranHariIni(pembayaran), [pembayaran]);
  const tunggakan = useMemo(() => getTunggakan(pembayaran, bulanIni), [pembayaran, bulanIni]);
  const seharusnya = useMemo(() => seharusnyaDiterima(penyewa, kamar, bulanIni), [penyewa, kamar, bulanIni]);

  const trend = useMemo(() => {
    const now = new Date();
    const months: string[] = [];
    for (let i = 2; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      months.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
    }
    return months.map((m) => ({
      bulan: m,
      total: getPendapatanBulanIni(pembayaran, m),
    }));
  }, [pembayaran]);
  const maxTrend = Math.max(1, ...trend.map((t) => t.total));

  function statusPembayaranBulanIni(penyewaId: string) {
    const p = pembayaran.find((pm) => pm.penyewaId === penyewaId && pm.bulan === bulanIni);
    if (!p) return { label: 'Belum', tone: 'warning' as const };
    if (p.status === 'lunas') return { label: 'Lunas', tone: 'success' as const };
    if (p.status === 'terlambat') return { label: 'Terlambat', tone: 'danger' as const };
    return { label: 'Belum', tone: 'warning' as const };
  }

  const tunggakanList = pembayaran
    .filter((p) => p.bulan === bulanIni && p.status === 'belum')
    .map((p) => ({ p, penyewaNama: penyewa.find((pw) => pw.id === p.penyewaId)?.nama ?? '-' }));

  const occPct = occupancy.total ? Math.round((occupancy.terisi / occupancy.total) * 100) : 0;

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold text-[#333]">Dashboard</h1>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <MetricCard label="Penyewa Aktif" value={String(penyewaAktif.length)} accent="primary" />
        <MetricCard
          label="Kamar Terisi"
          value={`${occupancy.terisi} / ${occupancy.total}`}
          sub={`${occupancy.kosong} kosong`}
          accent="success"
        />
        <MetricCard label="Pendapatan Bulan Ini" value={formatRupiah(pendapatan)} accent="success" />
        <MetricCard label="Pembayaran Hari Ini" value={formatRupiah(bayarHariIni)} accent="primary" />
        <MetricCard
          label="Tunggakan"
          value={formatRupiah(tunggakan.total)}
          sub={`${tunggakan.count} penyewa`}
          accent="danger"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card>
          <h2 className="mb-3 text-sm font-semibold text-[#333]">Okupansi Kamar</h2>
          <div className="flex items-center gap-4">
            <div
              className="h-24 w-24 shrink-0 rounded-full"
              style={{
                background: `conic-gradient(#27ae60 0% ${occPct}%, #e5e7eb ${occPct}% 100%)`,
              }}
              role="img"
              aria-label={`${occPct}% kamar terisi`}
            />
            <div className="text-sm text-gray-600">
              <p>Terisi: {occupancy.terisi}</p>
              <p>Kosong: {occupancy.kosong}</p>
              <p>Maintenance: {occupancy.maintenance}</p>
              <p className="mt-1 font-medium text-[#333]">{occPct}% terisi</p>
            </div>
          </div>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-gray-200">
            <div className="h-full bg-[#27ae60]" style={{ width: `${occPct}%` }} />
          </div>
        </Card>

        <Card>
          <h2 className="mb-3 text-sm font-semibold text-[#333]">Tren Pendapatan (3 Bulan)</h2>
          <div className="flex h-32 items-end gap-4">
            {trend.map((t) => (
              <div key={t.bulan} className="flex flex-1 flex-col items-center gap-1">
                <div
                  className="w-full rounded-t bg-[#667eea]"
                  style={{ height: `${Math.max(4, (t.total / maxTrend) * 100)}%` }}
                  title={formatRupiah(t.total)}
                />
                <span className="text-[10px] text-gray-500">{monthLabel(t.bulan)}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-sm font-semibold text-[#333]">Daftar Penyewa Aktif</h2>
          <Link href="/penyewa" className="text-xs font-medium text-[#667eea] hover:underline">
            Kelola Penyewa
          </Link>
        </div>
        {penyewaAktif.length === 0 ? (
          <EmptyState message="Belum ada penyewa aktif" />
        ) : (
          <Table>
            <Thead>
              <Tr>
                <Th>Nama</Th>
                <Th>Kamar</Th>
                <Th>Durasi</Th>
                <Th>Tgl Masuk</Th>
                <Th>Status Bayar</Th>
                <Th>Aksi</Th>
              </Tr>
            </Thead>
            <Tbody>
              {penyewaAktif.map((p) => {
                const s = statusPembayaranBulanIni(p.id);
                return (
                  <Tr key={p.id}>
                    <Td>{p.nama}</Td>
                    <Td>{p.kamarNo}</Td>
                    <Td>{p.durasiKontrak} bulan</Td>
                    <Td>{formatDateDisplay(p.tanggalMasuk)}</Td>
                    <Td>
                      <Badge tone={s.tone}>{s.label}</Badge>
                    </Td>
                    <Td>
                      <Link href="/penyewa" className="text-xs font-medium text-[#667eea] hover:underline">
                        Detail
                      </Link>
                    </Td>
                  </Tr>
                );
              })}
            </Tbody>
          </Table>
        )}
      </Card>

      <Card>
        <h2 className="mb-3 text-sm font-semibold text-[#333]">
          Rincian Tunggakan Bulan {monthLabel(bulanIni)}
        </h2>
        {tunggakanList.length === 0 ? (
          <EmptyState message="Tidak ada tunggakan bulan ini" />
        ) : (
          <Table>
            <Thead>
              <Tr>
                <Th>Penyewa</Th>
                <Th>Nominal</Th>
                <Th>Target Bayar</Th>
              </Tr>
            </Thead>
            <Tbody>
              {tunggakanList.map(({ p, penyewaNama }) => (
                <Tr key={p.id}>
                  <Td>{penyewaNama}</Td>
                  <Td>{formatRupiah(p.total)}</Td>
                  <Td>{formatDateDisplay(p.tanggalTarget)}</Td>
                </Tr>
              ))}
            </Tbody>
          </Table>
        )}
        <p className="mt-3 text-xs text-gray-500">
          Total seharusnya diterima bulan ini: {formatRupiah(seharusnya)}
        </p>
      </Card>
    </div>
  );
}
