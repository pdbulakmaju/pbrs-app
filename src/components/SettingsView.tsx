/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import { callAPI } from "../services/api";
import { UserRole, REGION_INFO } from "../constants";
import { User } from "../types";
import { 
  Settings, User as UserIcon, Shield, HelpCircle, 
  Trash2, Edit, Save, LogOut, CheckCircle, 
  AlertTriangle, Info, Loader2, Plus, X, Phone, MapPin, 
  Users, Globe, Map
} from "lucide-react";
import { cn } from "../constants";
import { motion, AnimatePresence } from "motion/react";

export const SettingsView: React.FC = () => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState<"profile" | "app" | "admin" | "faq">("profile");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  // Profile data
  const [profileData, setProfileData] = useState({
    nama: user?.nama || "",
    phone: "", // Need to fetch from WARGA sheet linked by warga_id
    alamat: "",
    jumlah_anggota_keluarga: 0,
  });

  // App Config (RW only)
  const [appConfig, setAppConfig] = useState({
    app_name: "PBRS - Bulak Resident System",
    region: "RW 02 Bulak",
    location: "Kelurahan Bulak, Surabaya",
  });

  // RT management (RW only)
  const [rtAccounts, setRtAccounts] = useState<any[]>([]);

  useEffect(() => {
    if (user?.warga_id) fetchProfile();
    if (user?.role === UserRole.RW) fetchRTAccounts();
  }, [user]);

  const fetchProfile = async () => {
    try {
      const res = await callAPI("read", { sheet: "WARGA", filter: { warga_id: user?.warga_id } });
      if (res.length > 0) {
        const w = res[0];
        setProfileData({
          nama: user?.nama || "",
          phone: w.no_hp || "",
          alamat: w.alamat || "",
          jumlah_anggota_keluarga: w.jumlah_anggota_keluarga || 0,
        });
      }
    } catch (e) { console.error(e); }
  };

  const fetchRTAccounts = async () => {
    try {
      const res = await callAPI("read", { sheet: "USERS", filter: { role: UserRole.RT } });
      setRtAccounts(res);
    } catch (e) { console.error(e); }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      // If user is Warga, needs RT approval logic (simulated by sending a request)
      if (user?.role === UserRole.WARGA) {
         await callAPI("create", {
           sheet: "NOTIFIKASI",
           idField: "notif_id",
           data: {
             user_id: `RT_${user.rt}`,
             title: "Permohonan Edit Profil",
             message: `${user.nama} ingin mengubah profilnya. Klik untuk konfirmasi.`,
             type: "request",
             read: false,
             created_at: new Date().toISOString()
           }
         });
         setMessage({ type: "success", text: "Permohonan ubah profil telah dikirim ke Ketua RT untuk disetujui." });
      } else {
        // Direct update for RT/RW in USERS and WARGA if exist
        await callAPI("update", { sheet: "USERS", id: user?.user_id, idField: "user_id", data: { nama: profileData.nama } });
        if (user?.warga_id) {
          await callAPI("update", { 
            sheet: "WARGA", 
            id: user.warga_id, 
            idField: "warga_id", 
            data: { 
              nama: profileData.nama, 
              no_hp: profileData.phone,
              alamat: profileData.alamat,
              jumlah_anggota_keluarga: profileData.jumlah_anggota_keluarga
            } 
          });
        }
        setMessage({ type: "success", text: "Profil berhasil diperbarui." });
      }
    } catch (e) { setMessage({ type: "error", text: String(e) }); } finally { setLoading(false); }
  };

  const handleResetData = async () => {
    if (!window.confirm("PERINGATAN: Ini akan mereset seluruh data iuran dan transaksi. Lanjutkan?")) return;
    setLoading(true);
    try {
      // Send notif to all RTs for approval
      const rts = [1, 2, 3, 4, 5]; // Example RTs 
      for (const rt of rts) {
        await callAPI("create", {
          sheet: "NOTIFIKASI",
          idField: "notif_id",
          data: {
            user_id: `RT_${rt}`,
            title: "Persetujuan Reset Data",
            message: `RW 02 meminta persetujuan untuk melakukan reset seluruh data aplikasi.`,
            type: "request",
            read: false,
            created_at: new Date().toISOString()
          }
        });
      }
      setMessage({ type: "success", text: "Permintaan reset data telah dikirim ke seluruh Ketua RT untuk persetujuan kolektif." });
    } catch (e) { console.error(e); } finally { setLoading(false); }
  };

  return (
    <div className="flex flex-col lg:flex-row gap-8">
      {/* Sidebar Navigation */}
      <div className="w-full lg:w-64 shrink-0 space-y-1">
         <SettingsNavItem active={activeTab === "profile"} onClick={() => setActiveTab("profile")} label="Profil Saya" icon={UserIcon} />
         {user?.role === UserRole.RW && (
           <>
              <SettingsNavItem active={activeTab === "app"} onClick={() => setActiveTab("app")} label="Konfigurasi App" icon={Globe} />
              <SettingsNavItem active={activeTab === "admin"} onClick={() => setActiveTab("admin")} label="Kelola Akun RT" icon={Shield} />
           </>
         )}
         <SettingsNavItem active={activeTab === "faq"} onClick={() => setActiveTab("faq")} label="FAQ & Panduan" icon={HelpCircle} />
         <button 
           onClick={logout}
           className="w-full flex items-center gap-3 px-4 py-3 text-[11px] font-black uppercase text-red-600 hover:bg-red-50 rounded-lg transition-colors mt-8"
         >
           <LogOut className="w-4 h-4" /> Keluar Aplikasi
         </button>
      </div>

      {/* Content Area */}
      <div className="flex-1 min-w-0">
         <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden min-h-[500px]">
            <AnimatePresence mode="wait">
               {activeTab === "profile" && (
                 <motion.div key="profile" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} className="p-8">
                    <div className="mb-8">
                       <h2 className="text-sm font-black text-slate-900 uppercase tracking-widest leading-none mb-2">Profil Pengguna</h2>
                       <p className="text-[10px] text-slate-500 font-bold uppercase tracking-tight italic">Kelola informasi pribadi agar tetap terbaru.</p>
                    </div>

                    {message && (
                      <div className={cn("mb-6 p-4 rounded-xl border flex items-center gap-3", message.type === "success" ? "bg-emerald-50 border-emerald-100 text-emerald-700" : "bg-red-50 border-red-100 text-red-700")}>
                         {message.type === "success" ? <CheckCircle className="w-4 h-4" /> : <AlertTriangle className="w-4 h-4" />}
                         <p className="text-[10px] font-black uppercase">{message.text}</p>
                         <button onClick={() => setMessage(null)} className="ml-auto"><X className="w-4 h-4" /></button>
                      </div>
                    )}

                    <form onSubmit={handleUpdateProfile} className="max-w-md space-y-6">
                       <ProfileInput label="Nama Lengkap" icon={UserIcon} value={profileData.nama} onChange={v => setProfileData({...profileData, nama: v})} />
                       <ProfileInput label="Nomor WhatsApp" icon={Phone} value={profileData.phone} onChange={v => setProfileData({...profileData, phone: v})} placeholder="08..." />
                       <div className="space-y-1.5">
                          <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 px-1">
                             <MapPin className="w-3 h-3" /> Alamat Lengkap
                          </label>
                          <textarea 
                            rows={2} 
                            className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none focus:border-blue-600 transition-colors"
                            value={profileData.alamat}
                            onChange={e => setProfileData({...profileData, alamat: e.target.value})}
                          />
                       </div>
                       <ProfileInput label="Jumlah Anggota Keluarga" icon={Users} type="number" value={profileData.jumlah_anggota_keluarga.toString()} onChange={v => setProfileData({...profileData, jumlah_anggota_keluarga: parseInt(v) || 0})} />
                       
                       <div className="pt-6 flex gap-4">
                          <button 
                            type="submit" 
                            disabled={loading}
                            className="flex-1 py-4 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg shadow-slate-200 flex items-center justify-center gap-2"
                          >
                             {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Simpan Perubahan
                          </button>
                          <button 
                            type="button" 
                            className="px-6 py-4 border border-red-200 text-red-600 rounded-xl text-[10px] font-black uppercase"
                            onClick={() => { if(window.confirm("Hapus akun? Tindakan ini tidak bisa dibatalkan.")) alert("Fitur hapus akun butuh verifikasi admin.")}}
                          >
                             <Trash2 className="w-4 h-4" />
                          </button>
                       </div>
                    </form>
                 </motion.div>
               )}

               {activeTab === "app" && (
                 <motion.div key="app" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} className="p-8">
                    <div className="mb-8">
                       <h2 className="text-sm font-black text-slate-900 uppercase tracking-widest leading-none mb-2">Konfigurasi Aplikasi</h2>
                       <p className="text-[10px] text-slate-500 font-bold uppercase tracking-tight italic text-red-600">Khusus Otoritas RW - RW 02 Bulak</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                       <ProfileInput label="Nama Aplikasi" icon={Globe} value={appConfig.app_name} onChange={v => setAppConfig({...appConfig, app_name: v})} />
                       <ProfileInput label="Identitas Wilayah" icon={Map} value={appConfig.region} onChange={v => setAppConfig({...appConfig, region: v})} />
                       <div className="md:col-span-2">
                          <ProfileInput label="Lokasi Global" icon={MapPin} value={appConfig.location} onChange={v => setAppConfig({...appConfig, location: v})} />
                       </div>
                    </div>

                    <div className="mt-12 p-6 bg-red-50 border border-red-100 rounded-2xl">
                       <div className="flex items-start gap-4 mb-6">
                          <div className="w-10 h-10 bg-red-100 rounded-lg flex items-center justify-center text-red-600 shrink-0">
                             <AlertTriangle className="w-6 h-6" />
                          </div>
                          <div>
                             <h4 className="text-xs font-black uppercase text-red-900">Reset Seluruh Data Aplikasi</h4>
                             <p className="text-[10px] text-red-700 font-bold uppercase mt-1">Tindakan ini akan menghapus seluruh catatan iuran dan transaksi untuk tahun baru.</p>
                          </div>
                       </div>
                       <button 
                         onClick={handleResetData}
                         className="w-full py-4 bg-red-600 text-white rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2"
                       >
                         <Trash2 className="w-4 h-4" /> Ajukan Reset Data Bersama RT
                       </button>
                    </div>
                 </motion.div>
               )}

               {activeTab === "admin" && (
                 <motion.div key="admin" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} className="p-8">
                    <div className="mb-8 flex items-center justify-between">
                       <div>
                          <h2 className="text-sm font-black text-slate-900 uppercase tracking-widest leading-none mb-2">Manajemen Akun RT</h2>
                          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-tight italic">Kelola kredensial dan akses untuk seluruh Ketua RT.</p>
                       </div>
                       <button className="px-4 py-2 bg-slate-900 text-white rounded text-[9px] font-black uppercase flex items-center gap-2">
                          <Plus className="w-3.5 h-3.5" /> Tambah Akun RT
                       </button>
                    </div>

                    <div className="space-y-3">
                       {rtAccounts.map(rt => (
                         <div key={rt.user_id} className="p-4 border border-slate-100 rounded-xl flex items-center justify-between bg-slate-50">
                            <div className="flex items-center gap-3">
                               <div className="w-8 h-8 bg-white border border-slate-200 rounded-lg flex items-center justify-center text-[10px] font-black text-blue-600">
                                  {rt.rt}
                               </div>
                               <div>
                                  <p className="text-[11px] font-black text-slate-900 uppercase">{rt.nama}</p>
                                  <p className="text-[9px] text-slate-400 font-bold uppercase">{rt.email}</p>
                               </div>
                            </div>
                            <div className="flex gap-2">
                               <button className="p-2 text-slate-400 hover:text-blue-600 transition-colors"><Edit className="w-4 h-4" /></button>
                               <button className="p-2 text-slate-400 hover:text-red-600 transition-colors"><Trash2 className="w-4 h-4" /></button>
                            </div>
                         </div>
                       ))}
                    </div>
                 </motion.div>
               )}

               {activeTab === "faq" && (
                 <motion.div key="faq" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} className="p-8">
                    <div className="mb-8">
                       <h2 className="text-sm font-black text-slate-900 uppercase tracking-widest leading-none mb-2">Panduan Pengguna (FAQ)</h2>
                       <p className="text-[10px] text-slate-500 font-bold uppercase tracking-tight italic">Temukan jawaban untuk kendala penggunaan sistem.</p>
                    </div>

                    <div className="space-y-4">
                       <FAQItem question="Bagaimana cara membayar iuran bulanan?" answer="Pilih menu Iuran RT, klik tombol 'Status Saya', cari bulan yang bertanda 'BAYAR', pilih item iuran, tentukan metode pembayaran, dan klik konfirmasi." />
                       <FAQItem question="Kenapa status saya masih PENDING setelah bayar?" answer="Setiap pembayaran digital perlu diverifikasi manual oleh pengurus RT setempat. Biasanya memakan waktu 1-24 jam." />
                       <FAQItem question="Bagaimana cara mengajukan permohonan surat?" answer="Buka menu Administrasi, klik 'Ajukan Surat', isi form dengan lengkap, dan tunggu notifikasi persetujuan di aplikasi." />
                       <FAQItem question="Siapa yang bisa mengakses data saya?" answer="Data warga hanya bisa dilihat oleh warga satu RT (Nama & Alamat saja), pengurus RT wilayah Anda, dan pengurus RW secara global." />
                    </div>
                 </motion.div>
               )}
            </AnimatePresence>
         </div>
      </div>
    </div>
  );
};

const SettingsNavItem: React.FC<{ active: boolean; label: string; icon: any; onClick: () => void }> = ({ active, label, icon: Icon, onClick }) => (
  <button 
    onClick={onClick}
    className={cn(
      "w-full flex items-center gap-3 px-4 py-3.5 text-[11px] font-black uppercase tracking-tight rounded-xl transition-all border",
      active ? "bg-slate-900 text-white border-slate-900 shadow-md translate-x-2" : "text-slate-500 hover:bg-slate-100 border-transparent"
    )}
  >
    <Icon className="w-4 h-4" /> {label}
  </button>
);

const ProfileInput: React.FC<{ label: string; icon: any; value: string; onChange: (v: string) => void; type?: string; placeholder?: string }> = ({ label, icon: Icon, value, onChange, type = "text", placeholder }) => (
  <div className="space-y-1.5 w-full">
    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2 px-1">
      <Icon className="w-3 h-3" /> {label}
    </label>
    <input 
      type={type}
      className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold outline-none focus:border-blue-600 transition-colors"
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
    />
  </div>
);

const FAQItem: React.FC<{ question: string; answer: string }> = ({ question, answer }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-slate-100 rounded-xl overflow-hidden">
       <button onClick={() => setOpen(!open)} className="w-full p-4 flex items-center justify-between bg-slate-50 hover:bg-slate-100 transition-colors text-left">
          <span className="text-[11px] font-black uppercase text-slate-800 leading-tight pr-4">{question}</span>
          <ChevronRight className={cn("w-4 h-4 text-slate-400 transition-transform", open && "rotate-90")} />
       </button>
       {open && (
         <div className="p-4 bg-white border-t border-slate-100 animate-in slide-in-from-top-1 duration-200">
            <p className="text-[10px] font-bold text-slate-500 leading-relaxed uppercase">{answer}</p>
         </div>
       )}
    </div>
  );
};

const ChevronRight = (props: any) => (
  <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg>
);
