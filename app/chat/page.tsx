'use client';

import React, { useMemo, useState } from 'react';
import { Megaphone, Send, Trash2, User } from 'lucide-react';
import { useAppData } from '@/context/AppContext';
import { Card } from '@/components/shared/Card';
import { Badge } from '@/components/shared/Badge';
import { EmptyState } from '@/components/shared/Table';

const BROADCAST_KEY = '__broadcast__';

function formatTime(iso: string) {
  const d = new Date(iso);
  return d.toLocaleString('id-ID', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
}

export default function ChatPage() {
  const { data, addMessage, deleteMessage } = useAppData();
  const { penyewa, messages } = data;
  const penyewaAktif = penyewa.filter((p) => p.status === 'aktif');
  const [selected, setSelected] = useState<string>(BROADCAST_KEY);
  const [draft, setDraft] = useState('');

  const isBroadcast = selected === BROADCAST_KEY;

  const thread = useMemo(() => {
    if (isBroadcast) return messages.filter((m) => m.type === 'broadcast');
    return messages.filter((m) => m.type === 'private' && m.penyewaId === selected);
  }, [messages, selected, isBroadcast]);

  const selectedPenyewa = penyewaAktif.find((p) => p.id === selected);

  function handleSend() {
    if (!draft.trim()) return;
    if (isBroadcast) {
      addMessage({ type: 'broadcast', penyewaId: null, penyewaNama: 'Semua Penyewa', senderType: 'owner', message: draft.trim() });
    } else if (selectedPenyewa) {
      addMessage({
        type: 'private',
        penyewaId: selectedPenyewa.id,
        penyewaNama: selectedPenyewa.nama,
        senderType: 'owner',
        message: draft.trim(),
      });
    }
    setDraft('');
  }

  return (
    <div className="flex h-[calc(100vh-140px)] flex-col gap-4">
      <h1 className="text-2xl font-semibold text-[#333]">Chat & Komunikasi</h1>
      <div className="flex min-h-0 flex-1 gap-4">
        <Card className="w-56 shrink-0 overflow-y-auto p-0">
          <button
            onClick={() => setSelected(BROADCAST_KEY)}
            className={`flex w-full items-center gap-2 border-b border-gray-100 px-4 py-3 text-left text-sm font-medium ${
              isBroadcast ? 'bg-[#667eea]/10 text-[#667eea]' : 'text-gray-700 hover:bg-gray-50'
            }`}
          >
            <Megaphone size={16} /> Broadcast
          </button>
          {penyewaAktif.map((p) => (
            <button
              key={p.id}
              onClick={() => setSelected(p.id)}
              className={`flex w-full items-center gap-2 border-b border-gray-100 px-4 py-3 text-left text-sm ${
                selected === p.id ? 'bg-[#667eea]/10 text-[#667eea] font-medium' : 'text-gray-700 hover:bg-gray-50'
              }`}
            >
              <User size={16} /> {p.nama}
            </button>
          ))}
        </Card>

        <Card className="flex flex-1 flex-col p-0">
          <div className="border-b border-gray-100 px-4 py-3 text-sm font-semibold text-[#333]">
            {isBroadcast ? 'Broadcast ke Semua Penyewa' : selectedPenyewa?.nama}
          </div>
          <div className="flex-1 overflow-y-auto px-4 py-3">
            {thread.length === 0 ? (
              <EmptyState message="Belum ada pesan" />
            ) : (
              <div className="flex flex-col gap-3">
                {thread.map((m) => (
                  <div key={m.id} className="group flex justify-end">
                    <div
                      className={`relative max-w-[75%] rounded-lg px-3 py-2 text-sm ${
                        m.type === 'broadcast' ? 'bg-[#f39c12] text-white' : 'bg-[#667eea] text-white'
                      }`}
                    >
                      {m.type === 'broadcast' && (
                        <Badge tone="warning">Broadcast</Badge>
                      )}
                      <p className="mt-1 whitespace-pre-wrap">{m.message}</p>
                      <p className="mt-1 text-[10px] opacity-80">{formatTime(m.timestamp)}</p>
                      <button
                        aria-label="Hapus pesan"
                        onClick={() => deleteMessage(m.id)}
                        className="absolute -left-6 top-1/2 hidden -translate-y-1/2 rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-red-500 group-hover:block"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="flex gap-2 border-t border-gray-100 p-3">
            <input
              aria-label="Tulis pesan"
              className="flex-1 rounded-[5px] border border-gray-300 px-3 py-2 text-sm focus:border-[#667eea] focus:outline-none focus:ring-1 focus:ring-[#667eea]"
              placeholder={isBroadcast ? 'Tulis pengumuman...' : 'Tulis pesan...'}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleSend();
              }}
            />
            <button
              onClick={handleSend}
              aria-label="Kirim pesan"
              className="rounded-md bg-[#667eea] px-4 py-2 text-white hover:bg-[#5a6fd8]"
            >
              <Send size={16} />
            </button>
          </div>
        </Card>
      </div>
    </div>
  );
}
