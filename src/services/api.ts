/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Warga, User, MasterEnum, Pengumuman, IuranSetting, LaporanWarga, PanicLog, Administrasi, Umkm, YatimDhuafa, BukuTamu } from "../types";
import { REGION_INFO, UserRole } from "../constants";

// Mock Database Keys in LocalStorage
const DB_PREFIX = "PBRS_DB_";

const INITIAL_ENUMS: MasterEnum[] = [
  { enum_type: "status_verifikasi", value: "pending", label: "Pending", aktif: true },
  { enum_type: "status_verifikasi", value: "valid", label: "Valid", aktif: true },
  { enum_type: "status_verifikasi", value: "ditolak", label: "Ditolak", aktif: true },
  { enum_type: "status_laporan", value: "baru", label: "Baru", aktif: true },
  { enum_type: "status_laporan", value: "diproses", label: "Diproses", aktif: true },
  { enum_type: "status_laporan", value: "selesai", label: "Selesai", aktif: true },
  { enum_type: "metode_bayar", value: "cash", label: "Cash", aktif: true },
  { enum_type: "metode_bayar", value: "transfer", label: "Transfer", aktif: true },
  { enum_type: "metode_bayar", value: "qr", label: "QR", aktif: true },
  { enum_type: "status_umum", value: "aktif", label: "Aktif", aktif: true },
  { enum_type: "status_umum", value: "nonaktif", label: "Nonaktif", aktif: true },
  { enum_type: "status_tagihan", value: "lunas", label: "Lunas", aktif: true },
  { enum_type: "status_tagihan", value: "kurang", label: "Kurang", aktif: true },
  { enum_type: "status_tagihan", value: "tunggak", label: "Tunggak", aktif: true },
  { enum_type: "status_pengumuman", value: "aktif", label: "Aktif", aktif: true },
  { enum_type: "status_pengumuman", value: "expired", label: "Expired", aktif: true },
  { enum_type: "target_pengumuman", value: "warga", label: "Warga", aktif: true },
  { enum_type: "target_pengumuman", value: "rt", label: "RT", aktif: true },
  { enum_type: "target_pengumuman", value: "semua", label: "Semua", aktif: true },
  { enum_type: "tipe_notifikasi", value: "laporan", label: "Laporan", aktif: true },
  { enum_type: "tipe_notifikasi", value: "iuran", label: "Iuran", aktif: true },
  { enum_type: "tipe_notifikasi", value: "panic", label: "Panic", aktif: true },
  { enum_type: "tipe_notifikasi", value: "pengumuman", label: "Pengumuman", aktif: true },
  { enum_type: "tipe_notifikasi", value: "administrasi", label: "Administrasi", aktif: true },
  { enum_type: "tipe_notifikasi", value: "pendaftaran", label: "Pendaftaran Warga", aktif: true },
  { enum_type: "tipe_notifikasi", value: "sistem", label: "Sistem", aktif: true },
  { enum_type: "jenis_iuran", value: "pokok", label: "Pokok", aktif: true },
  { enum_type: "jenis_iuran", value: "yatim_dhuafa", label: "Yatim & Dhuafa", aktif: true },
  { enum_type: "jenis_iuran", value: "keamanan", label: "Keamanan", aktif: true },
  { enum_type: "jenis_iuran", value: "sampah", label: "Sampah", aktif: true },
  { enum_type: "jenis_iuran", value: "kematian", label: "Dana Kematian", aktif: true },
  { enum_type: "jenis_darurat", value: "kebakaran", label: "Kebakaran", aktif: true },
  { enum_type: "jenis_darurat", value: "pencurian", label: "Pencurian", aktif: true },
  { enum_type: "jenis_darurat", value: "sakit", label: "Sakit Parah", aktif: true },
  { enum_type: "jenis_darurat", value: "kecelakaan", label: "Kecelakaan", aktif: true },
  { enum_type: "jenis_darurat", value: "keributan", label: "Keributan", aktif: true },
  { enum_type: "jenis_darurat", value: "kematian", label: "Kematian", aktif: true },
  { enum_type: "status_panic", value: "aktif", label: "Aktif", aktif: true },
  { enum_type: "status_panic", value: "ditangani", label: "Ditangani", aktif: true },
  { enum_type: "status_panic", value: "selesai", label: "Selesai", aktif: true },
  { enum_type: "status_administrasi", value: "pending", label: "Pending", aktif: true },
  { enum_type: "status_administrasi", value: "diproses", label: "Diproses", aktif: true },
  { enum_type: "status_administrasi", value: "selesai", label: "Selesai", aktif: true },
  { enum_type: "status_administrasi", value: "ditolak", label: "Ditolak", aktif: true },
  { enum_type: "tipe_laporan", value: "masuk", label: "Pemasukan", aktif: true },
  { enum_type: "tipe_laporan", value: "keluar", label: "Pengeluaran", aktif: true },
  { enum_type: "status_kontrakan", value: "kosong", label: "Kosong", aktif: true },
  { enum_type: "status_kontrakan", value: "terisi", label: "Terisi", aktif: true },
  { enum_type: "status_kontrakan", value: "penuh", label: "Penuh", aktif: true },
  { enum_type: "status_kontrakan", value: "renovasi", label: "Renovasi", aktif: true },
  { enum_type: "status_penghuni", value: "aktif", label: "Aktif", aktif: true },
  { enum_type: "status_penghuni", value: "keluar", label: "Keluarga", aktif: true },
  { enum_type: "status_penghuni", value: "pindah", label: "Pindah", aktif: true },
  { enum_type: "rt_list", value: "RT 01", label: "RT 01", aktif: true },
  { enum_type: "rt_list", value: "RT 02", label: "RT 02", aktif: true },
  { enum_type: "rt_list", value: "RT 03", label: "RT 03", aktif: true },
  { enum_type: "rt_list", value: "RT 04", label: "RT 04", aktif: true },
];

function getFromDB<T>(sheet: string): T[] {
  const data = localStorage.getItem(DB_PREFIX + sheet);
  return data ? JSON.parse(data) : [];
}

function saveToDB<T>(sheet: string, data: T[]) {
  localStorage.setItem(DB_PREFIX + sheet, JSON.stringify(data));
}

// Ensure initial data
if (getFromDB("MASTER_ENUM").length === 0) {
  saveToDB("MASTER_ENUM", INITIAL_ENUMS);
}

// Initial Users (RW and RTs)
if (getFromDB("USERS").length === 0) {
  const rwEmail = "pd.bulakmaju@gmail.com";
  const initialUsers: User[] = [
    {
      user_id: "u_rw",
      email: rwEmail,
      nama: "Admin RW 02",
      role: UserRole.RW,
      rt: "ALL",
      rw: REGION_INFO.RW,
      status: "active" as const,
      created_at: new Date().toISOString(),
    },
    ...REGION_INFO.RT_LIST.map((rt, index) => ({
      user_id: `u_rt_${index}`,
      email: `rt${index + 1}@pbrs.com`,
      nama: `Ketua ${rt}`,
      role: UserRole.RT,
      rt,
      rw: REGION_INFO.RW,
      status: "active" as const,
      created_at: new Date().toISOString(),
    })),
  ];
  saveToDB("USERS", initialUsers);
}

export type Action = "create" | "read" | "update" | "delete" | "login" | "batch_read";

export interface APIRayload {
  sheet: string;
  data?: any;
  filter?: any;
  id?: string;
  idField?: string;
}

export const callAPI = async (action: Action, payload: APIRayload): Promise<any> => {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 300));

  const { sheet, data, filter, id, idField = "id" } = payload;
  const dbData = getFromDB<any>(sheet);

  switch (action) {
    case "login": {
      const email = payload.data.email;
      const user = dbData.find((u: User) => u.email === email);
      
      const forceCreate = payload.data.forceCreate; // Special flag for admin approving registration

      if (user) {
        if (user.status === "pending") throw new Error("pending: Akun Anda sedang dalam proses verifikasi RT.");
        if (user.status === "inactive") throw new Error("Akun Anda dinonaktifkan. Silakan hubungi pengurus.");
        return user;
      } else if (forceCreate) {
        // Just return a skeleton to be updated
        return { user_id: "u_" + Math.random().toString(36).substr(2, 9), email };
      } else {
        throw new Error("not found: Email belum terdaftar.");
      }
    }

    case "read": {
      let filtered = [...dbData];
      if (filter) {
        filtered = filtered.filter(item => {
          return Object.entries(filter).every(([key, value]) => item[key] === value);
        });
      }
      return filtered;
    }

    case "create": {
      const newId = (sheet.toLowerCase().substring(0, 3)) + "_" + Math.random().toString(36).substr(2, 9);
      const newItem = {
        ...data,
        [idField]: data[idField] || newId,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      saveToDB(sheet, [...dbData, newItem]);
      return newItem;
    }

    case "update": {
      const index = dbData.findIndex(item => item[idField] === id);
      if (index === -1) throw new Error("Item not found");
      const updatedItem = {
        ...dbData[index],
        ...data,
        updated_at: new Date().toISOString(),
      };
      const newData = [...dbData];
      newData[index] = updatedItem;
      saveToDB(sheet, newData);
      return updatedItem;
    }

    case "delete": {
      const newData = dbData.filter(item => item[idField] !== id);
      saveToDB(sheet, newData);
      return { success: true };
    }

    default:
      throw new Error("Unknown action");
  }
};
