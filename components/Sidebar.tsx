'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  DoorOpen,
  Wallet,
  MessageSquare,
  FileBarChart,
  DatabaseBackup,
  Menu,
  X,
  Home,
} from 'lucide-react';

const NAV_ITEMS = [
  { href: '/', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/penyewa', label: 'Penyewa', icon: Users },
  { href: '/kamar', label: 'Kamar', icon: DoorOpen },
  { href: '/pembayaran', label: 'Pembayaran', icon: Wallet },
  { href: '/chat', label: 'Chat', icon: MessageSquare },
  { href: '/laporan', label: 'Laporan', icon: FileBarChart },
  { href: '/backup', label: 'Backup', icon: DatabaseBackup },
];

export function Sidebar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const navContent = (
    <>
      <div className="flex items-center gap-2 px-4 py-5">
        <div className="flex h-9 w-9 items-center justify-center rounded-md bg-gradient-to-br from-[#667eea] to-[#764ba2] text-white">
          <Home size={18} />
        </div>
        <div>
          <p className="text-sm font-semibold text-white">Kost Biru MU 21</p>
          <p className="text-xs text-white/60">Manajemen Kos</p>
        </div>
      </div>
      <nav aria-label="Menu utama" className="flex flex-col gap-1 px-2">
        {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              onClick={() => setOpen(false)}
              aria-current={active ? 'page' : undefined}
              className={`flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                active ? 'bg-white/15 text-white' : 'text-white/70 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon size={18} />
              {label}
            </Link>
          );
        })}
      </nav>
    </>
  );

  return (
    <>
      <button
        aria-label={open ? 'Tutup menu' : 'Buka menu'}
        onClick={() => setOpen((v) => !v)}
        className="fixed left-3 top-3 z-40 rounded-md bg-[#667eea] p-2 text-white shadow-md md:hidden"
      >
        {open ? <X size={20} /> : <Menu size={20} />}
      </button>

      <aside className="hidden w-64 shrink-0 bg-gradient-to-b from-[#667eea] to-[#764ba2] md:block">
        {navContent}
      </aside>

      {open && (
        <div className="fixed inset-0 z-30 flex md:hidden">
          <div className="w-64 bg-gradient-to-b from-[#667eea] to-[#764ba2]">{navContent}</div>
          <div className="flex-1 bg-black/40" onClick={() => setOpen(false)} role="presentation" />
        </div>
      )}
    </>
  );
}
