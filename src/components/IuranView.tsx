/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import { callAPI } from "../services/api";
import { IuranSetting, TransaksiIuran } from "../types";
import { 
  Coins, CheckCircle, XCircle, CreditCard, Wallet, QrCode, 
  Search, Filter, Plus, Save, Trash2, Edit2, AlertCircle, 
  Loader2, ChevronRight, X, Info
} from "lucide-react";
import { cn, UserRole } from "../constants";
import { motion, AnimatePresence } from "motion/react";
import { format } from "date-fns";

const MONTHS = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember"
];

/// --- Settings Sub-component (Moved from SettingsView) ---
const SettingsTab: React.FC<{ rt: string; rw: string }> = ({ rt, rw }) => {
  const [settings, setSettings] = useState<IuranSetting[]>([]);
  const [payConfigs, setPayConfigs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isPayModalOpen, setIsPayModalOpen] = useState(false);
  const [editingSetting, setEditingSetting] = useState<IuranSetting | null>(null);
  
  const [formData, setFormData] = useState<Partial<IuranSetting>>({
    jenis_iuran: "", nominal: 0, aktif: true, keterangan: "",
  });

  const [payFormData, setPayFormData] = useState({
    bank_nama: "", nomor_rekening: "", atas_nama: "", qr_url: "", aktif: true, config_id: ""
  });

  useEffect(() => { 
    fetchSettings();
    fetchPayConfigs();
  }, [rt, rw]);

  const fetchSettings = async () => {
    setLoading(true);
    try {
      const result = await callAPI("read", { sheet: "IURAN_SETTING", filter: { rt, rw } });
      setSettings(result);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  const fetchPayConfigs = async () => {
    try {
      const result = await callAPI("read", { sheet: "PAYMENT_CONFIG", filter: { rt, rw } });
      setPayConfigs(result);
      if (result.length > 0) {
        setPayFormData({ ...result[0] });
      }
    } catch (err) { console.error(err); }
  };

  const handleOpenModal = (setting: IuranSetting | null = null) => {
    setEditingSetting(setting);
    setFormData(setting || { jenis_iuran: "", nominal: 0, aktif: true, keterangan: "" });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (editingSetting) {
        await callAPI("update", { sheet: "IURAN_SETTING", id: editingSetting.setting_id, idField: "setting_id", data: { ...formData, rt, rw } });
      } else {
        await callAPI("create", { sheet: "IURAN_SETTING", idField: "setting_id", data: { ...formData, rt, rw } });
      }
      setIsModalOpen(false);
      fetchSettings();
    } catch (err) { alert(err); } finally { setLoading(false); }
  };

  const handleSavePayConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (payFormData.config_id) {
        await callAPI("update", { sheet: "PAYMENT_CONFIG", id: payFormData.config_id, idField: "config_id", data: { ...payFormData, rt, rw } });
      } else {
        await callAPI("create", { sheet: "PAYMENT_CONFIG", idField: "config_id", data: { ...payFormData, rt, rw } });
      }
      setIsPayModalOpen(false);
      fetchPayConfigs();
    } catch (err) { alert(err); } finally { setLoading(false); }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Hapus item?")) return;
    setLoading(true);
    try {
      await callAPI("delete", { sheet: "IURAN_SETTING", id, idField: "setting_id" });
      fetchSettings();
    } catch (err) { alert(err); } finally { setLoading(false); }
  };

  return (
    <div className="space-y-8">
      {/* SECTION 1: IURAN ITEMS */}
      <div className="space-y-4">
        <div className="flex justify-between items-center bg-slate-100 p-3 rounded-lg border border-slate-200">
          <div>
            <h2 className="text-xs font-black uppercase tracking-widest text-slate-700">Daftar Item Iuran</h2>
            <p className="text-[9px] text-slate-500 font-bold uppercase">Konfigurasi nominal per kategori</p>
          </div>
          <button onClick={() => handleOpenModal()} className="px-3 py-1.5 bg-slate-900 text-white text-[10px] font-black rounded uppercase flex items-center gap-2 transition hover:bg-slate-800"> <Plus className="w-3 h-3" /> Tambah Item </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {settings.map(item => (
            <div key={item.setting_id} className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm group">
              <h3 className="text-[11px] font-black uppercase text-slate-900 mb-1">{item.jenis_iuran}</h3>
              <p className="font-mono text-sm font-black text-blue-600">Rp {item.nominal.toLocaleString()}</p>
              <div className="mt-4 flex justify-end gap-2 border-t border-slate-50 pt-3 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => handleOpenModal(item)} className="p-1.5 text-slate-400 hover:text-blue-600 transition"><Edit2 className="w-3.5 h-3.5" /></button>
                <button onClick={() => handleDelete(item.setting_id)} className="p-1.5 text-slate-400 hover:text-red-600 transition"><Trash2 className="w-3.5 h-3.5" /></button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* SECTION 2: PAYMENT INFO */}
      <div className="space-y-4">
        <div className="flex justify-between items-center bg-slate-100 p-3 rounded-lg border border-slate-200">
          <div>
            <h2 className="text-xs font-black uppercase tracking-widest text-slate-700">Informasi Pembayaran</h2>
            <p className="text-[9px] text-slate-500 font-bold uppercase">Rekening & QR Code RT {rt}</p>
          </div>
          <button onClick={() => setIsPayModalOpen(true)} className="px-3 py-1.5 bg-blue-600 text-white text-[10px] font-black rounded uppercase flex items-center gap-2 transition hover:bg-blue-700"> <Edit2 className="w-3 h-3" /> Update Info </button>
        </div>

        {payConfigs.length > 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
            <div className="space-y-3">
              <div>
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Bank Penerima</p>
                <p className="text-sm font-black text-slate-800 uppercase">{payConfigs[0].bank_nama}</p>
              </div>
              <div>
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Nomor Rekening</p>
                <p className="text-lg font-mono font-black text-blue-600 tracking-tighter">{payConfigs[0].nomor_rekening}</p>
              </div>
              <div>
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Atas Nama</p>
                <p className="text-xs font-bold text-slate-700">{payConfigs[0].atas_nama}</p>
              </div>
            </div>
            <div className="flex flex-col items-center justify-center p-4 bg-slate-50 rounded-lg border border-slate-100 aspect-square max-w-[200px] mx-auto">
               {payConfigs[0].qr_url ? (
                 <img src={payConfigs[0].qr_url} alt="QR Payment" className="w-full h-full object-contain mix-blend-multiply" />
               ) : (
                 <div className="text-center">
                    <QrCode className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                    <p className="text-[8px] font-black text-slate-400 uppercase">QR Belum Diupload</p>
                 </div>
               )}
            </div>
          </div>
        ) : (
          <div className="p-8 text-center bg-white border border-dashed border-slate-300 rounded-xl">
             <CreditCard className="w-8 h-8 text-slate-300 mx-auto mb-2" />
             <p className="text-[10px] font-black text-slate-400 uppercase">Belum ada info pembayaran yang diset</p>
          </div>
        )}
      </div>

      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[100] flex flex-col items-center justify-start sm:justify-center p-4 overflow-y-auto bg-slate-900/40 backdrop-blur-sm">
             <div className="absolute inset-0 z-[-1]" onClick={() => setIsModalOpen(false)} />
             <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="relative bg-white rounded-xl shadow-2xl w-full max-w-sm my-8 flex flex-col max-h-[90vh]">
                <div className="bg-slate-900 px-4 py-3 text-white flex justify-between items-center shrink-0 rounded-t-xl">
                  <h3 className="text-[10px] font-black uppercase tracking-widest">{editingSetting ? 'Update Item' : 'Tambah Item'}</h3>
                  <button onClick={() => setIsModalOpen(false)}><X className="w-4 h-4" /></button>
                </div>
                <form onSubmit={handleSave} className="p-5 space-y-4 overflow-y-auto flex-1">
                   <div>
                     <label className="text-[9px] font-black uppercase text-slate-500 mb-1 block">Nama Item</label>
                     <input type="text" required className="w-full px-3 py-2 text-xs border border-slate-200 rounded outline-none" value={formData.jenis_iuran} onChange={e => setFormData({...formData, jenis_iuran: e.target.value})} />
                   </div>
                   <div>
                     <label className="text-[9px] font-black uppercase text-slate-500 mb-1 block">Nominal (Rp)</label>
                     <input type="number" required className="w-full px-3 py-2 text-xs border border-slate-200 rounded outline-none font-mono" value={formData.nominal} onChange={e => setFormData({...formData, nominal: Number(e.target.value)})} />
                   </div>
                   <div className="flex gap-2 pt-2">
                     <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-2 text-[10px] font-black uppercase border border-slate-200 text-slate-500 rounded">Batal</button>
                     <button type="submit" className="flex-1 py-2 text-[10px] font-black uppercase bg-blue-600 text-white rounded">Simpan</button>
                   </div>
                </form>
             </motion.div>
          </div>
        )}

        {isPayModalOpen && (
          <div className="fixed inset-0 z-[100] flex flex-col items-center justify-start sm:justify-center p-4 overflow-y-auto bg-slate-900/40 backdrop-blur-sm">
             <div className="absolute inset-0 z-[-1]" onClick={() => setIsPayModalOpen(false)} />
             <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="relative bg-white rounded-xl shadow-2xl w-full max-w-sm my-8 flex flex-col max-h-[90vh]">
                <div className="bg-blue-600 px-4 py-3 text-white flex justify-between items-center shrink-0 rounded-t-xl">
                  <h3 className="text-[10px] font-black uppercase tracking-widest font-sans">Update Info Pembayaran</h3>
                  <button onClick={() => setIsPayModalOpen(false)}><X className="w-4 h-4" /></button>
                </div>
                <form onSubmit={handleSavePayConfig} className="p-5 space-y-4 overflow-y-auto flex-1">
                   <div className="grid grid-cols-2 gap-3">
                     <div className="col-span-2">
                        <label className="text-[9px] font-black uppercase text-slate-500 mb-1 block">Nama Bank</label>
                        <input type="text" required placeholder="Contoh: Bank Mandiri" className="w-full px-3 py-2 text-xs border border-slate-200 rounded" value={payFormData.bank_nama} onChange={e => setPayFormData({...payFormData, bank_nama: e.target.value})} />
                     </div>
                     <div className="col-span-2">
                        <label className="text-[9px] font-black uppercase text-slate-500 mb-1 block">Nomor Rekening</label>
                        <input type="text" required className="w-full px-3 py-2 text-xs border border-slate-200 rounded font-mono" value={payFormData.nomor_rekening} onChange={e => setPayFormData({...payFormData, nomor_rekening: e.target.value})} />
                     </div>
                     <div className="col-span-2">
                        <label className="text-[9px] font-black uppercase text-slate-500 mb-1 block">Atas Nama</label>
                        <input type="text" required className="w-full px-3 py-2 text-xs border border-slate-200 rounded font-bold uppercase" value={payFormData.atas_nama} onChange={e => setPayFormData({...payFormData, atas_nama: e.target.value})} />
                     </div>
                     <div className="col-span-2">
                        <label className="text-[9px] font-black uppercase text-slate-500 mb-1 block">URL QR Code (Image URL)</label>
                        <input type="text" placeholder="https://..." className="w-full px-3 py-2 text-xs border border-slate-200 rounded" value={payFormData.qr_url} onChange={e => setPayFormData({...payFormData, qr_url: e.target.value})} />
                        <p className="text-[8px] text-slate-400 mt-1">*Masukkan URL gambar QR Code jika ada</p>
                     </div>
                   </div>
                   <div className="flex gap-2 pt-2">
                     <button type="button" onClick={() => setIsPayModalOpen(false)} className="flex-1 py-2 text-[10px] font-black uppercase border border-slate-200 text-slate-500 rounded">Batal</button>
                     <button type="submit" className="flex-1 py-2 text-[10px] font-black uppercase bg-blue-600 text-white rounded">Simpan Info</button>
                   </div>
                </form>
             </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export const IuranView: React.FC = () => {
  const { user } = useAuth();
  const [activeView, setActiveView] = useState<"status" | "settings" | "verification" | "history">("status");
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [transactions, setTransactions] = useState<TransaksiIuran[]>([]);
  const [paymentModal, setPaymentModal] = useState<{ isOpen: boolean; month: string | null; step: 1 | 2 | 3 }>({ isOpen: false, month: null, step: 1 });
  const [settings, setSettings] = useState<IuranSetting[]>([]);
  const [payConfig, setPayConfig] = useState<any | null>(null);
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [paymentMethod, setPaymentMethod] = useState<string>("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchTransactions();
    fetchDuesSettings();
    fetchPayConfig();
  }, [user, selectedYear]);

  const fetchTransactions = async () => {
    try {
      const result = await callAPI("read", { sheet: "TRANSAKSI_IURAN", filter: { warga_id: user?.warga_id, tahun: selectedYear } });
      setTransactions(result);
    } catch (e) { console.error(e); }
  };

  const fetchDuesSettings = async () => {
    try {
      const result = await callAPI("read", { sheet: "IURAN_SETTING", filter: { rt: user?.rt, rw: user?.rw, aktif: true } });
      setSettings(result);
    } catch (e) { console.error(e); }
  };

  const fetchPayConfig = async () => {
    try {
      const result = await callAPI("read", { sheet: "PAYMENT_CONFIG", filter: { rt: user?.rt, rw: user?.rw } });
      if (result.length > 0) setPayConfig(result[0]);
    } catch (e) { console.error(e); }
  };

  const handleOpenPayment = (month: string) => {
    setPaymentModal({ isOpen: true, month, step: 1 });
    // Default select all settings
    setSelectedItems(settings.map(s => s.setting_id));
  };

  const handleProcessPayment = async () => {
    setLoading(true);
    try {
      const selectedSettings = settings.filter(s => selectedItems.includes(s.setting_id));
      const total = selectedSettings.reduce((acc, s) => acc + s.nominal, 0);
      
      const payload = {
        warga_id: user?.warga_id,
        nama_warga: user?.nama,
        rt: user?.rt,
        rw: user?.rw,
        bulan: paymentModal.month,
        tahun: selectedYear,
        item_iuran: JSON.stringify(selectedSettings),
        total_bayar: total,
        metode_pembayaran: paymentMethod,
        status: "Pending",
        created_at: new Date().toISOString()
      };

      await callAPI("create", { sheet: "TRANSAKSI_IURAN", idField: "transaksi_id", data: payload });
      setPaymentModal({ ...paymentModal, step: 3 });
      fetchTransactions();
    } catch (e) {
      alert("Gagal memproses pembayaran");
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (tx: TransaksiIuran) => {
    if (!window.confirm("Verifikasi pembayaran ini?")) return;
    try {
      await callAPI("update", { 
        sheet: "TRANSAKSI_IURAN", 
        id: tx.transaksi_id, 
        idField: "transaksi_id", 
        data: { status: "Lunas", diverifikasi_oleh: user?.nama, updated_at: new Date().toISOString() } 
      });
      fetchTransactions();
    } catch (e) { alert(e); }
  };

  const renderStatus = () => (
    <div className="space-y-4">
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-sm font-black text-slate-900 uppercase tracking-wider">Mata Rantai Iuran {selectedYear}</h2>
            <p className="text-[10px] text-slate-500 font-bold uppercase mt-0.5 tracking-tight">Status pembayaran mandiri bulan berjalan</p>
          </div>
          <select 
            className="px-3 py-1.5 text-xs font-bold border border-slate-200 rounded-md bg-white outline-none"
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
          >
            <option value={2025}>2025</option>
            <option value={2026}>2026</option>
          </select>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-2">
          {MONTHS.map((month) => {
            const tx = transactions.find(t => t.bulan === month);
            const isLunas = tx?.status === "Lunas";
            const isPending = tx?.status === "Pending";
            
            return (
              <motion.button
                key={month}
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => !isLunas && !isPending && handleOpenPayment(month)}
                className={cn(
                  "p-3 rounded-lg border transition-all flex flex-col items-center gap-1.5",
                  isLunas ? "bg-slate-50 border-slate-200" : isPending ? "bg-orange-50 border-orange-200" : "bg-white border-slate-100"
                )}
              >
                <div className={cn(
                  "w-8 h-8 rounded flex items-center justify-center",
                  isLunas ? "bg-emerald-50 text-emerald-600 border border-emerald-100" : 
                  isPending ? "bg-orange-100 text-orange-600" : "bg-slate-50 text-slate-400"
                )}>
                  {isLunas ? <CheckCircle className="w-4 h-4" /> : isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wallet className="w-4 h-4" />}
                </div>
                <span className="font-bold text-[11px] text-slate-700">{month}</span>
                <span className={cn(
                  "text-[8px] font-black uppercase px-2 py-0.5 rounded",
                  isLunas ? "bg-emerald-100 text-emerald-700" : 
                  isPending ? "bg-orange-100 text-orange-700" : "bg-slate-100 text-slate-500"
                )}>
                  {isLunas ? "LUNAS" : isPending ? "PENDING" : "BAYAR"}
                </span>
              </motion.button>
            );
          })}
        </div>
      </div>

      <div className="bg-slate-900 p-6 rounded-xl text-white shadow-sm border border-slate-800">
        <h3 className="text-[10px] font-black uppercase tracking-widest mb-4 text-slate-400">Metode Resmi Pembayaran</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-slate-800/50 p-3 rounded-lg border border-slate-700">
             <QrCode className="w-6 h-6 mb-2 text-blue-400" />
             <p className="text-[11px] font-black uppercase">QRIS RW 02</p>
             <p className="text-[9px] text-slate-400 uppercase tracking-tighter mt-1">Gojek, OVO, LinkAja, Shopee</p>
          </div>
          <div className="bg-slate-800/50 p-3 rounded-lg border border-slate-700">
             <CreditCard className="w-6 h-6 mb-2 text-blue-400" />
             <p className="text-[11px] font-black uppercase">Antar Bank</p>
             <p className="text-[9px] text-slate-400 uppercase tracking-tighter mt-1">Virtual Account Multi-Bank</p>
          </div>
          <div className="bg-slate-800/50 p-3 rounded-lg border border-slate-700">
             <Wallet className="w-6 h-6 mb-2 text-blue-400" />
             <p className="text-[11px] font-black uppercase">Pintu ke Pintu</p>
             <p className="text-[9px] text-slate-400 uppercase tracking-tighter mt-1">Kolektif oleh Bendahara RT</p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-4">
      {/* View Header Tabs */}
      <div className="flex items-center gap-1 p-1 bg-slate-200/50 rounded-md w-fit overflow-x-auto max-w-full">
        <button onClick={() => setActiveView("status")} className={cn("whitespace-nowrap px-4 py-1.5 rounded text-[10px] font-black uppercase tracking-tighter transition", activeView === "status" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500")}> Status Saya </button>
        {user?.role! >= 2 && (
          <button onClick={() => setActiveView("verification")} className={cn("whitespace-nowrap px-4 py-1.5 rounded text-[10px] font-black uppercase tracking-tighter transition", activeView === "verification" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500")}> Verifikasi </button>
        )}
        {user?.role! >= 2 && (
          <button onClick={() => setActiveView("settings")} className={cn("whitespace-nowrap px-4 py-1.5 rounded text-[10px] font-black uppercase tracking-tighter transition", activeView === "settings" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500")}> Config </button>
        )}
        <button onClick={() => setActiveView("history")} className={cn("whitespace-nowrap px-4 py-1.5 rounded text-[10px] font-black uppercase tracking-tighter transition", activeView === "history" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500")}> Riwayat </button>
      </div>

      {activeView === "status" && renderStatus()}
      {activeView === "settings" && <SettingsTab rt={user!.rt} rw={user!.rw} />}
      {activeView === "verification" && (
         <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="px-4 py-3 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
              <h3 className="text-[10px] font-black uppercase text-slate-700">Menunggu Verifikasi RT {user?.rt}</h3>
            </div>
            <div className="overflow-x-auto">
               <table className="w-full text-left">
                  <thead className="bg-slate-50 text-[10px] font-bold text-slate-500 uppercase border-b border-slate-100">
                    <tr>
                      <th className="px-4 py-2">Warga</th>
                      <th className="px-4 py-2">Bulan</th>
                      <th className="px-4 py-2">Total</th>
                      <th className="px-4 py-2">Metode</th>
                      <th className="px-4 py-2 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {transactions.filter(t => t.status === "Pending" && (user?.role === UserRole.RW || t.rt === user?.rt)).map(tx => (
                      <tr key={tx.transaksi_id} className="text-[11px]">
                        <td className="px-4 py-2 font-bold">{tx.nama_warga}</td>
                        <td className="px-4 py-2">{tx.bulan} {tx.tahun}</td>
                        <td className="px-4 py-2 font-mono">Rp {tx.total_bayar.toLocaleString()}</td>
                        <td className="px-4 py-2 uppercase font-black text-[9px] text-blue-600">{tx.metode_pembayaran}</td>
                        <td className="px-4 py-2 text-right">
                          <button onClick={() => handleVerify(tx)} className="bg-emerald-600 text-white px-2 py-1 rounded text-[9px] font-black uppercase">Verify</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
               </table>
            </div>
         </div>
      )}
      {activeView === "history" && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm text-center">
           <Info className="w-8 h-8 text-slate-300 mx-auto mb-2" />
           <p className="text-[10px] font-black uppercase text-slate-400 italic">Riwayat pembayaran anda tahun {selectedYear} akan muncul di sini.</p>
        </div>
      )}

      {/* Payment Modal Refactored */}
      <AnimatePresence>
        {paymentModal.isOpen && (
          <div className="fixed inset-0 z-[100] flex flex-col items-center justify-start sm:justify-center p-4 overflow-y-auto bg-slate-900/40 backdrop-blur-sm shadow-2xl">
             <div className="absolute inset-0 z-[-1]" onClick={() => setPaymentModal({ ...paymentModal, isOpen: false })} />
             <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }} className="relative bg-white rounded-xl shadow-2xl w-full max-w-sm my-8 flex flex-col max-h-[90vh]">
                <div className="bg-slate-900 px-4 py-3 text-white flex justify-between items-center shrink-0 rounded-t-xl">
                  <h3 className="text-[10px] font-black uppercase tracking-widest leading-none">Pembayaran Iuran: {paymentModal.month}</h3>
                  <button onClick={() => setPaymentModal({ ...paymentModal, isOpen: false })}><X className="w-4 h-4" /></button>
                </div>
                
                <div className="p-5 overflow-y-auto flex-1">
                  {paymentModal.step === 1 && (
                    <div className="space-y-4">
                      <p className="text-[10px] font-bold text-slate-500 uppercase">Pilih Item Iuran</p>
                      <div className="space-y-2 max-h-48 overflow-y-auto">
                        {settings.map(s => {
                          const isPokok = s.jenis_iuran.toLowerCase().includes("pokok");
                          return (
                            <label key={s.setting_id} className={cn("flex items-center justify-between p-3 rounded-lg border transition-all cursor-pointer", isPokok ? "bg-slate-50 border-slate-200" : "border-slate-100 hover:bg-slate-50")}>
                              <div className="flex items-center gap-3">
                                <input 
                                  type="checkbox" 
                                  disabled={isPokok}
                                  checked={isPokok || selectedItems.includes(s.setting_id)} 
                                  onChange={e => {
                                    if (e.target.checked) setSelectedItems([...selectedItems, s.setting_id]);
                                    else setSelectedItems(selectedItems.filter(id => id !== s.setting_id));
                                  }}
                                />
                                <span className={cn("text-[11px] font-bold", isPokok ? "text-slate-900" : "text-slate-700")}>
                                  {s.jenis_iuran} {isPokok && <span className="text-[8px] bg-slate-900 text-white px-1 rounded ml-1">WAJIB</span>}
                                </span>
                              </div>
                              <span className="text-[11px] font-mono font-black text-slate-900">Rp {s.nominal.toLocaleString()}</span>
                            </label>
                          );
                        })}
                      </div>
                      <div className="bg-slate-50 p-4 rounded-lg flex justify-between items-center border border-slate-100">
                        <span className="text-[10px] font-black uppercase text-slate-500">Total Tagihan</span>
                        <span className="text-sm font-black font-mono text-blue-600">
                          Rp {settings.filter(s => s.jenis_iuran.toLowerCase().includes("pokok") || selectedItems.includes(s.setting_id)).reduce((a,b) => a+b.nominal, 0).toLocaleString()}
                        </span>
                      </div>
                      <button 
                        disabled={selectedItems.length === 0}
                        onClick={() => setPaymentModal({...paymentModal, step: 2})} 
                        className="w-full py-3 bg-slate-900 text-white text-[11px] font-black uppercase rounded shadow-sm hover:bg-slate-800 transition"
                      >
                        Lanjut Pilih Metode
                      </button>
                    </div>
                  )}

                  {paymentModal.step === 2 && (
                    <div className="space-y-4">
                      <p className="text-[10px] font-bold text-slate-500 uppercase text-center">Pilih Metode Pembayaran</p>
                      <div className="grid grid-cols-1 gap-2">
                        {['Bank Transfer', 'QRIS', 'Tunai/Cash'].map(m => (
                          <button 
                            key={m} 
                            onClick={() => setPaymentMethod(m)}
                            className={cn("w-full px-4 py-3 text-left border rounded-lg transition-all", paymentMethod === m ? "bg-slate-900 border-slate-900 text-white shadow-md" : "bg-slate-50 border-slate-100 text-slate-700 hover:bg-slate-100")}
                          >
                            <span className="text-[10px] font-black uppercase tracking-tight">{m}</span>
                          </button>
                        ))}
                      </div>

                      {paymentMethod && (
                        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="p-4 bg-blue-50 border border-blue-100 rounded-lg space-y-3">
                           {paymentMethod === 'Bank Transfer' && payConfig && (
                             <div className="space-y-2">
                               <p className="text-[9px] font-bold text-blue-800 uppercase">Silakan Transfer Ke:</p>
                               <div className="bg-white p-3 rounded border border-blue-100">
                                  <p className="text-[10px] font-black text-slate-900 uppercase">{payConfig.bank_nama}</p>
                                  <p className="text-sm font-mono font-black text-blue-600">{payConfig.nomor_rekening}</p>
                                  <p className="text-[9px] font-bold text-slate-500 uppercase">A.N. {payConfig.atas_nama}</p>
                               </div>
                             </div>
                           )}
                           {paymentMethod === 'QRIS' && payConfig && (
                             <div className="space-y-2 text-center">
                               <p className="text-[9px] font-bold text-blue-800 uppercase">Scan QR Code Berikut:</p>
                               <div className="bg-white p-2 rounded border border-blue-100 inline-block">
                                  {payConfig.qr_url ? (
                                    <img src={payConfig.qr_url} alt="QR" className="w-32 h-32 object-contain" />
                                  ) : (
                                    <div className="w-32 h-32 flex items-center justify-center text-slate-300">
                                      <QrCode className="w-8 h-8" />
                                    </div>
                                  )}
                               </div>
                             </div>
                           )}
                           {paymentMethod === 'Tunai/Cash' && (
                             <p className="text-[10px] font-medium text-blue-800 leading-relaxed uppercase">
                               Silakan hubungi Bendahara RT atau Petugas terkait untuk pembayaran tunai secara langsung.
                             </p>
                           )}
                        </motion.div>
                      )}

                      <button 
                        disabled={!paymentMethod || loading}
                        onClick={handleProcessPayment} 
                        className="w-full py-3 bg-blue-600 text-white text-[11px] font-black uppercase rounded shadow-sm hover:bg-blue-700 transition flex items-center justify-center gap-2"
                      >
                        {loading && <Loader2 className="w-3 h-3 animate-spin" />}
                        Konfirmasi & Kirim Bukti
                      </button>
                    </div>
                  )}

                  {paymentModal.step === 3 && (
                    <div className="py-8 text-center space-y-4">
                       <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4 scale-animation">
                          <CheckCircle className="w-8 h-8" />
                       </div>
                       <h4 className="text-sm font-black uppercase text-slate-900 leading-tight">Yess! Pembayaran Terkirim</h4>
                       <p className="text-[10px] text-slate-500 font-medium px-6 leading-relaxed uppercase">
                         Mohon tunggu verifikasi dari RT/RW setempat. Status Anda akan otomatis berubah menjadi LUNAS setelah validasi.
                       </p>
                       <button 
                          onClick={() => setPaymentModal({ isOpen: false, month: null, step: 1 })}
                          className="w-full py-3 bg-slate-900 text-white text-[11px] font-black uppercase rounded"
                        >
                          Mengerti
                       </button>
                    </div>
                  )}
                </div>
             </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
