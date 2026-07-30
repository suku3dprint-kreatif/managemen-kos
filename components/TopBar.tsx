'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import { User } from 'lucide-react';

const LABELS: Record<string, string> = {
  '/': 'Dashboard',
  '/penyewa': 'Penyewa',
  '/kamar': 'Kamar',
  '/pembayaran': 'Pembayaran',
  '/chat': 'Chat',
  '/laporan': 'Laporan',
  '/backup': 'Backup',
};

export function TopBar() {
  const pathname = usePathname();
  const label = LABELS[pathname] ?? 'Kost Biru MU 21';

  return (
    <header className="flex items-center justify-between border-b border-gray-200 bg-white px-4 py-3 pl-16 md:pl-6">
      <nav aria-label="Breadcrumb" className="text-sm text-gray-500">
        <span className="text-gray-400">Kost Biru MU 21</span>
        <span className="mx-2">/</span>
        <span className="font-medium text-[#333]">{label}</span>
      </nav>
      <div className="flex items-center gap-2 text-sm text-gray-600">
        <User size={16} />
        Owner
      </div>
    </header>
  );
}
