/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface User {
  user_id: string;
  email: string;
  nama: string;
  role: number;
  warga_id?: string;
  rt: string;
  rw: string;
  status: "active" | "pending" | "inactive";
  last_login?: string;
  created_at: string;
}

export interface RegistrationRequest {
  reg_id: string;
  email: string;
  nama: string;
  rt: string;
  rw: string;
  alamat: string;
  no_hp: string;
  jumlah_anggota_keluarga: number;
  status: "pending" | "approved" | "rejected";
  approved_by?: string;
  created_at: string;
}

export interface Warga {
  warga_id: string;
  nama: string;
  rt: string;
  rw: string;
  alamat: string;
  no_hp: string;
  jumlah_anggota_keluarga: number;
  status_aktif: boolean;
  created_at: string;
  updated_at: string;
}

export interface Pengumuman {
  pengumuman_id: string;
  judul: string;
  isi: string;
  target: string;
  rt: string;
  rw: string;
  dibuat_oleh: string;
  created_at: string;
  expired_at: string;
  status: string;
}

export interface MasterEnum {
  enum_type: string;
  value: string;
  label: string;
  aktif: boolean;
}

export interface IuranSetting {
  setting_id: string;
  jenis_iuran: string;
  rt: string;
  rw: string;
  periode: string;
  nominal: number;
  aktif: boolean;
  keterangan: string;
  created_at: string;
}

export interface LaporanWarga {
  laporan_id: string;
  warga_id: string;
  kategori: string;
  deskripsi: string;
  status: string;
  created_at: string;
  rt: string;
  rw: string;
}

export interface PanicLog {
  panic_id: string;
  warga_id: string;
  nama: string;
  rt: string;
  rw: string;
  jenis_darurat: string;
  deskripsi: string;
  lokasi: string;
  status: string;
  created_at: string;
  handled_by?: string;
}

export interface Administrasi {
  surat_id: string;
  warga_id: string;
  rt: string;
  rw: string;
  status: string; // "Permohonan", "Diproses RT", "Menunggu Pengesahan RW", "Selesai", "Ditolak"
  
  // Form fields
  nama_lengkap: string;
  nik: string;
  tempat_lahir: string;
  tanggal_lahir: string;
  jenis_kelamin: string;
  status_perkawinan: string;
  agama: string;
  pendidikan: string;
  golongan_darah: string;
  pekerjaan: string;
  alamat_asal: string;
  keperluan: string;
  
  file_rt?: string; // Uploaded by RT
  file_rw?: string; // Uploaded by RW (final signed)
  
  catatan?: string;
  created_at: string;
  updated_at: string;
}

export interface AppNotification {
  notif_id: string;
  user_id: string; // Recipient
  title: string;
  message: string;
  type: "info" | "request" | "alert";
  link?: string;
  read: boolean;
  created_at: string;
}

export interface ResetApproval {
  request_id: string;
  rt_id: string;
  approved: boolean;
  timestamp?: string;
}

export interface Umkm {
  umkm_id: string;
  nama_usaha: string;
  pemilik: string;
  warga_id: string;
  rt: string;
  rw: string;
  kategori: string;
  deskripsi: string;
  kontak: string;
  alamat: string;
  status_aktif: boolean;
  created_at: string;
}

export interface YatimDhuafa {
  yatim_id: string;
  nama: string;
  warga_id: string;
  rt: string;
  rw: string;
  kategori: string;
  keterangan: string;
  status_aktif: boolean;
  created_at: string;
}

export interface BukuTamu {
  tamu_id: string;
  nama_tamu: string;
  tujuan_rumah: string;
  rt: string;
  rw: string;
  no_hp: string;
  waktu_masuk: string;
  waktu_keluar?: string;
  keterangan: string;
  created_at: string;
}

export interface TransaksiIuran {
  transaksi_id: string;
  warga_id: string;
  nama_warga: string;
  rt: string;
  rw: string;
  bulan: string; // "Januari", etc.
  tahun: number;
  item_iuran: string; // JSON string of selected items
  total_bayar: number;
  metode_pembayaran: string; // "Transfer", "QR", "Cash"
  status: string; // "Pending", "Lunas"
  bukti_pembayaran?: string;
  diverifikasi_oleh?: string;
  created_at: string;
  updated_at: string;
}

export interface PaymentConfig {
  config_id: string;
  rt: string;
  rw: string;
  bank_nama: string;
  nomor_rekening: string;
  atas_nama: string;
  qr_url?: string;
  keterangan?: string;
  aktif: boolean;
}
