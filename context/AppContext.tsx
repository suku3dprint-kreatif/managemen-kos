'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type {
  AppData,
  Kamar,
  Message,
  Pembayaran,
  Penyewa,
} from '@/types';
import { loadAppData, saveAppData } from '@/lib/storage';
import { calcStatusPembayaran, calcTanggalBerakhir } from '@/lib/calculations';

export interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

interface AppContextValue {
  data: AppData;
  loaded: boolean;
  toasts: Toast[];
  showToast: (message: string, type?: Toast['type']) => void;
  dismissToast: (id: string) => void;
  replaceData: (next: AppData) => void;

  addPenyewa: (p: Omit<Penyewa, 'id' | 'createdAt' | 'updatedAt' | 'tanggalBerakhir'>) => void;
  updatePenyewa: (id: string, p: Partial<Penyewa>) => void;
  deletePenyewa: (id: string) => void;

  updateKamar: (nomorKamar: string, patch: Partial<Kamar>) => void;
  bulkUpdateKamarHarga: (nomorKamarList: string[], hargaBulanan: number, harga3Bulan: number) => void;

  addPembayaran: (p: Omit<Pembayaran, 'id' | 'createdAt' | 'updatedAt' | 'status'>) => void;
  updatePembayaran: (id: string, p: Partial<Pembayaran>) => void;
  deletePembayaran: (id: string) => void;

  addMessage: (m: Omit<Message, 'id' | 'timestamp' | 'read'>) => void;
  deleteMessage: (id: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<AppData | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage is only readable client-side after mount
    setData(loadAppData());
  }, []);

  useEffect(() => {
    if (data) saveAppData(data);
  }, [data]);

  const showToast = useCallback((message: string, type: Toast['type'] = 'success') => {
    const id = `T-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const replaceData = useCallback((next: AppData) => {
    setData(next);
  }, []);

  const addPenyewa: AppContextValue['addPenyewa'] = useCallback((p) => {
    setData((prev) => {
      if (!prev) return prev;
      const now = new Date().toISOString();
      const id = `P-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const tanggalBerakhir = calcTanggalBerakhir(p.tanggalMasuk, p.durasiKontrak);
      const newPenyewa: Penyewa = { ...p, id, tanggalBerakhir, createdAt: now, updatedAt: now };
      const kamar = prev.kamar.map((k) =>
        k.nomorKamar === p.kamarNo && p.status === 'aktif'
          ? { ...k, status: 'terisi' as const, penyewaId: id, updatedAt: now }
          : k
      );
      return { ...prev, penyewa: [...prev.penyewa, newPenyewa], kamar };
    });
  }, []);

  const updatePenyewa: AppContextValue['updatePenyewa'] = useCallback((id, patch) => {
    setData((prev) => {
      if (!prev) return prev;
      const now = new Date().toISOString();
      const existing = prev.penyewa.find((p) => p.id === id);
      if (!existing) return prev;
      const merged: Penyewa = { ...existing, ...patch, updatedAt: now };
      if (patch.tanggalMasuk || patch.durasiKontrak) {
        merged.tanggalBerakhir = calcTanggalBerakhir(merged.tanggalMasuk, merged.durasiKontrak);
      }
      const penyewa = prev.penyewa.map((p) => (p.id === id ? merged : p));

      let kamar = prev.kamar;
      const oldKamarNo = existing.kamarNo;
      const newKamarNo = merged.kamarNo;
      if (oldKamarNo !== newKamarNo || existing.status !== merged.status) {
        kamar = kamar.map((k) => {
          if (k.nomorKamar === oldKamarNo && k.penyewaId === id) {
            return { ...k, status: 'kosong' as const, penyewaId: null, updatedAt: now };
          }
          if (k.nomorKamar === newKamarNo && merged.status === 'aktif') {
            return { ...k, status: 'terisi' as const, penyewaId: id, updatedAt: now };
          }
          return k;
        });
      }
      return { ...prev, penyewa, kamar };
    });
  }, []);

  const deletePenyewa: AppContextValue['deletePenyewa'] = useCallback((id) => {
    setData((prev) => {
      if (!prev) return prev;
      const now = new Date().toISOString();
      const kamar = prev.kamar.map((k) =>
        k.penyewaId === id ? { ...k, status: 'kosong' as const, penyewaId: null, updatedAt: now } : k
      );
      return {
        ...prev,
        penyewa: prev.penyewa.filter((p) => p.id !== id),
        kamar,
      };
    });
  }, []);

  const updateKamar: AppContextValue['updateKamar'] = useCallback((nomorKamar, patch) => {
    setData((prev) => {
      if (!prev) return prev;
      const now = new Date().toISOString();
      return {
        ...prev,
        kamar: prev.kamar.map((k) =>
          k.nomorKamar === nomorKamar ? { ...k, ...patch, updatedAt: now } : k
        ),
      };
    });
  }, []);

  const bulkUpdateKamarHarga: AppContextValue['bulkUpdateKamarHarga'] = useCallback(
    (nomorKamarList, hargaBulanan, harga3Bulan) => {
      setData((prev) => {
        if (!prev) return prev;
        const now = new Date().toISOString();
        return {
          ...prev,
          kamar: prev.kamar.map((k) =>
            nomorKamarList.includes(k.nomorKamar)
              ? { ...k, hargaBulanan, harga3Bulan, updatedAt: now }
              : k
          ),
        };
      });
    },
    []
  );

  const addPembayaran: AppContextValue['addPembayaran'] = useCallback((p) => {
    setData((prev) => {
      if (!prev) return prev;
      const now = new Date().toISOString();
      const id = `PAY-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const status = calcStatusPembayaran(p.tanggalTarget, p.tanggalPembayaran);
      const newItem: Pembayaran = { ...p, id, status, createdAt: now, updatedAt: now };
      return { ...prev, pembayaran: [...prev.pembayaran, newItem] };
    });
  }, []);

  const updatePembayaran: AppContextValue['updatePembayaran'] = useCallback((id, patch) => {
    setData((prev) => {
      if (!prev) return prev;
      const now = new Date().toISOString();
      return {
        ...prev,
        pembayaran: prev.pembayaran.map((p) => {
          if (p.id !== id) return p;
          const merged = { ...p, ...patch, updatedAt: now };
          merged.status = calcStatusPembayaran(merged.tanggalTarget, merged.tanggalPembayaran);
          return merged;
        }),
      };
    });
  }, []);

  const deletePembayaran: AppContextValue['deletePembayaran'] = useCallback((id) => {
    setData((prev) => {
      if (!prev) return prev;
      return { ...prev, pembayaran: prev.pembayaran.filter((p) => p.id !== id) };
    });
  }, []);

  const addMessage: AppContextValue['addMessage'] = useCallback((m) => {
    setData((prev) => {
      if (!prev) return prev;
      const id = `MSG-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const newMsg: Message = { ...m, id, timestamp: new Date().toISOString(), read: false };
      return { ...prev, messages: [...prev.messages, newMsg] };
    });
  }, []);

  const deleteMessage: AppContextValue['deleteMessage'] = useCallback((id) => {
    setData((prev) => {
      if (!prev) return prev;
      return { ...prev, messages: prev.messages.filter((m) => m.id !== id) };
    });
  }, []);

  const value = useMemo<AppContextValue | null>(() => {
    if (!data) return null;
    return {
      data,
      loaded: true,
      toasts,
      showToast,
      dismissToast,
      replaceData,
      addPenyewa,
      updatePenyewa,
      deletePenyewa,
      updateKamar,
      bulkUpdateKamarHarga,
      addPembayaran,
      updatePembayaran,
      deletePembayaran,
      addMessage,
      deleteMessage,
    };
  }, [
    data,
    toasts,
    showToast,
    dismissToast,
    replaceData,
    addPenyewa,
    updatePenyewa,
    deletePenyewa,
    updateKamar,
    bulkUpdateKamarHarga,
    addPembayaran,
    updatePembayaran,
    deletePembayaran,
    addMessage,
    deleteMessage,
  ]);

  if (!value) {
    return (
      <div className="flex h-screen items-center justify-center text-gray-500">
        Memuat data...
      </div>
    );
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppData(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useAppData must be used within AppProvider');
  return ctx;
}
