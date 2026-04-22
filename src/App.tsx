/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import { callAPI } from "./services/api";
import { Layout } from "./components/Layout";
import { GenericCrudView } from "./components/GenericCrud";
import { IuranView } from "./components/IuranView";
import { FinanceView } from "./components/FinanceView";
import { AdministrasiView } from "./components/AdministrasiView";
import { WargaRegistrationView } from "./components/WargaRegistrationView";
import { SettingsView } from "./components/SettingsView";
import { UserRole, REGION_INFO, cn } from "./constants";
import { 
  AlertCircle, 
  Users, 
  TrendingUp, 
  TrendingDown, 
  Clock, 
  Bell,
  Activity,
  X,
  ShieldIcon,
  Loader2,
  Save,
  CheckCircle
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

const PanicModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();

  const handlePanic = async (type: string) => {
    setLoading(true);
    // Simulate panic call
    await new Promise(r => setTimeout(r, 1000));
    alert(`DARURAT! Sinyal ${type} telah dikirim ke pengurus RT ${user?.rt} dan RW ${user?.rw}.`);
    setLoading(false);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-0 bg-red-600/90 backdrop-blur-md" />
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="relative bg-white rounded-[40px] shadow-2xl w-full max-w-lg p-10 text-center"
      >
        <div className="mb-6">
           <div className="inline-flex items-center justify-center w-20 h-20 bg-red-100 text-red-600 rounded-3xl mb-4 animate-pulse">
              <ShieldIcon className="w-12 h-12" />
           </div>
           <h2 className="text-3xl font-black text-gray-900">BUTUH BANTUAN?</h2>
           <p className="text-gray-500 mt-2 font-medium">Pilih jenis darurat untuk mengirim sinyal sekarang.</p>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-8">
           {[
             { id: 'kebakaran', label: 'Kebakaran', icon: '🔥' },
             { id: 'pencurian', label: 'Pencurian', icon: '👤' },
             { id: 'kecelakaan', label: 'Kecelakaan', icon: '🚑' },
             { id: 'keributan', label: 'Keributan', icon: '📢' },
           ].map(item => (
             <button
               key={item.id}
               onClick={() => handlePanic(item.label)}
               className="p-6 bg-gray-50 hover:bg-red-50 hover:text-red-600 border border-gray-100 rounded-3xl transition group"
             >
                <span className="text-3xl block mb-2">{item.icon}</span>
                <span className="font-bold text-sm">{item.label}</span>
             </button>
           ))}
        </div>

        <button 
          onClick={onClose}
          className="w-full py-4 text-gray-400 font-bold hover:text-gray-600 transition"
        >
          Batalkan
        </button>
      </motion.div>
    </div>
  );
};

const LoginView: React.FC = () => {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { login } = useAuth();
  
  const [isRegistering, setIsRegistering] = useState(false);
  const [regData, setRegData] = useState({
    nama: "",
    rt: "",
    rw: REGION_INFO.RW || "02",
    alamat: "",
    no_hp: "",
    jumlah_anggota_keluarga: 1
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await login(email);
    } catch (err: any) {
      if (err.message.includes("not found")) {
        setError("Email belum terdaftar. Silakan daftar akun baru.");
      } else if (err.message.includes("pending")) {
        setError("Akun Anda sedang dalam proses verifikasi RT.");
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      // 1. Create Registration Entry
      await callAPI("create", {
        sheet: "REGISTRASI",
        idField: "reg_id",
        data: {
          ...regData,
          email,
          status: "pending",
          created_at: new Date().toISOString()
        }
      });

      // 2. Notify RT & RW
      const notifData = {
        title: "Pendaftaran Akun Baru",
        message: `Warga baru atas nama ${regData.nama} (${regData.rt}) butuh persetujuan.`,
        type: "request",
        read: false,
        created_at: new Date().toISOString()
      };

      // Notify targeted RT
      await callAPI("create", {
        sheet: "NOTIFIKASI",
        idField: "notif_id",
        data: { ...notifData, user_id: `RT_${regData.rt}` }
      });

      // Also notify RW
      await callAPI("create", {
        sheet: "NOTIFIKASI",
        idField: "notif_id",
        data: { ...notifData, user_id: "RW" }
      });

      setError("SUCCESS: Pendaftaran terkirim! Silakan tunggu persetujuan RT setempat.");
      setIsRegistering(false);
    } catch (e) { alert(e); } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <motion.div 
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-sm bg-white rounded-xl shadow-lg border border-slate-200 p-8"
      >
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 bg-slate-900 rounded-lg text-white mb-3">
            <Activity className="w-7 h-7" />
          </div>
          <h1 className="text-lg font-black text-slate-900 tracking-tight uppercase">Bulak Resident System</h1>
          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">Sistem Sensus Mandiri RW 02</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-[10px] font-black text-slate-500 uppercase tracking-wider mb-1.5">Email Terdaftar</label>
            <input
              type="email"
              required
              placeholder="user@pbrs.com"
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:border-blue-600 focus:ring-0 focus:outline-none transition-colors"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          {error && (
            <div className={cn(
              "p-3 text-[11px] font-bold rounded-lg flex items-center gap-2 border",
              error.startsWith("SUCCESS:") 
                ? "bg-emerald-50 text-emerald-600 border-emerald-100" 
                : "bg-red-50 text-red-600 border-red-100"
            )}>
              {error.startsWith("SUCCESS:") ? <CheckCircle className="w-3.5 h-3.5" /> : <AlertCircle className="w-3.5 h-3.5" />}
              <div className="flex-1">
                {error.replace("SUCCESS: ", "")}
                {error.includes("belum terdaftar") && (
                  <button 
                    type="button" 
                    onClick={() => setIsRegistering(true)}
                    className="block mt-1 text-blue-600 underline font-black uppercase"
                  >
                    Daftar Sekarang
                  </button>
                )}
              </div>
            </div>
          )}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-slate-900 text-white rounded-lg text-[11px] font-black uppercase tracking-widest shadow-sm hover:bg-slate-800 transition-all flex items-center justify-center gap-2"
          >
            {loading ? "Authenticating..." : "Access System"}
          </button>
        </form>

        <div className="mt-8 text-center border-t border-slate-100 pt-6">
          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-tighter mb-4">PBRS v1.0.4 • Powered by callAPI</p>
          <button 
            onClick={() => setIsRegistering(true)}
            className="text-[10px] font-black text-blue-600 uppercase tracking-widest hover:underline"
          >
            Belum punya akun? Daftar Warga Baru
          </button>
        </div>
      </motion.div>

      <AnimatePresence>
        {isRegistering && (
          <div className="fixed inset-0 z-[100] flex flex-col items-center justify-start sm:justify-center p-4 overflow-y-auto bg-slate-900/40 backdrop-blur-sm">
             <div className="absolute inset-0 z-[-1]" onClick={() => setIsRegistering(false)} />
             <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }} className="relative bg-white rounded-xl shadow-2xl w-full max-w-md my-8 flex flex-col max-h-[95vh]">
                <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50 rounded-t-xl shrink-0">
                   <div>
                     <h3 className="text-xs font-black uppercase text-slate-900 leading-none">Pendaftaran Warga Baru</h3>
                     <p className="text-[9px] text-slate-500 font-bold uppercase mt-1">Lengkapi data untuk akses sistem</p>
                   </div>
                   <button onClick={() => setIsRegistering(false)} className="p-1.5 hover:bg-white rounded transition text-slate-400">
                     <X className="w-4 h-4" />
                   </button>
                </div>
                
                <form onSubmit={handleRegister} className="p-6 overflow-y-auto flex-1 space-y-4">
                   <div className="p-3 bg-blue-50 border border-blue-100 rounded-lg text-[10px] font-bold text-blue-700 leading-relaxed uppercase">
                      Email Anda: {email || "Lengkapi email di form login dahulu"}
                   </div>
                   
                   <div>
                      <label className="text-[9px] font-black uppercase text-slate-500 mb-1 block">Nama Lengkap</label>
                      <input type="text" required className="w-full px-3 py-2 text-xs border border-slate-200 rounded outline-none" value={regData.nama} onChange={e => setRegData({...regData, nama: e.target.value})} />
                   </div>
                   
                   <div className="grid grid-cols-2 gap-3">
                      <div>
                         <label className="text-[9px] font-black uppercase text-slate-500 mb-1 block">RT</label>
                         <select required className="w-full px-3 py-2 text-xs border border-slate-200 rounded outline-none" value={regData.rt} onChange={e => setRegData({...regData, rt: e.target.value})}>
                            <option value="">Pilih RT</option>
                            {REGION_INFO.RT_LIST.map(v => <option key={v} value={v}>{v}</option>)}
                         </select>
                      </div>
                      <div>
                         <label className="text-[9px] font-black uppercase text-slate-500 mb-1 block">RW</label>
                         <input type="text" readOnly className="w-full px-3 py-2 text-xs border border-slate-200 rounded bg-slate-50 text-slate-400" value={regData.rw} />
                      </div>
                   </div>

                   <div>
                      <label className="text-[9px] font-black uppercase text-slate-500 mb-1 block">Alamat Lengkap</label>
                      <textarea required rows={2} className="w-full px-3 py-2 text-xs border border-slate-200 rounded outline-none" value={regData.alamat} onChange={e => setRegData({...regData, alamat: e.target.value})} />
                   </div>

                   <div className="grid grid-cols-2 gap-3">
                      <div>
                         <label className="text-[9px] font-black uppercase text-slate-500 mb-1 block">No. HP/WhatsApp</label>
                         <input type="tel" required placeholder="08..." className="w-full px-3 py-2 text-xs border border-slate-200 rounded outline-none" value={regData.no_hp} onChange={e => setRegData({...regData, no_hp: e.target.value})} />
                      </div>
                      <div>
                         <label className="text-[9px] font-black uppercase text-slate-500 mb-1 block">Anggota Keluarga</label>
                         <input type="number" required className="w-full px-3 py-2 text-xs border border-slate-200 rounded outline-none" value={regData.jumlah_anggota_keluarga} onChange={e => setRegData({...regData, jumlah_anggota_keluarga: parseInt(e.target.value) || 1})} />
                      </div>
                   </div>

                   <div className="pt-4">
                      <button 
                        type="submit" 
                        disabled={loading || !email}
                        className="w-full py-4 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2"
                      >
                         {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Ajukan Pendaftaran
                      </button>
                      <p className="text-[8px] text-slate-400 text-center mt-3 font-bold uppercase italic">*Pendaftaran akan dikirim ke RT {regData.rt || "terkait"} untuk diverifikasi.</p>
                   </div>
                </form>
             </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  
  const stats = [
    { label: "Warga Aktif", value: "245", icon: Users, color: "blue" },
    { label: "Iuran Terkumpul", value: "85%", icon:TrendingUp, color: "emerald" },
    { label: "Laporan Baru", value: "3", icon: AlertCircle, color: "orange" },
    { label: "Pengumuman", value: "2", icon: Bell, color: "purple" },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
           <h1 className="text-3xl font-black text-gray-900 leading-tight">Halo, {user?.nama}! 👋</h1>
           <p className="text-gray-500 font-medium">Selamat datang di sistem manajemen RW {user?.rw}.</p>
        </div>
        <button className="px-6 py-3 bg-red-600 text-white rounded-2xl font-bold flex items-center gap-2 shadow-lg shadow-red-100 hover:bg-red-700 transition active:scale-95">
          <AlertCircle className="w-5 h-5" />
          PANIC BUTTON
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="p-6 bg-white rounded-3xl border border-gray-100 shadow-sm hover:shadow-md transition"
          >
            <div className={`w-12 h-12 bg-${stat.color}-50 text-${stat.color}-600 rounded-2xl flex items-center justify-center mb-4`}>
              <stat.icon className="w-6 h-6" />
            </div>
            <p className="text-sm font-bold text-gray-400 uppercase tracking-wider">{stat.label}</p>
            <h3 className="text-3xl font-black text-gray-900 mt-1">{stat.value}</h3>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:scale-110 transition duration-500">
            <TrendingUp className="w-32 h-32 text-blue-600" />
          </div>
          <h2 className="text-xl font-black text-gray-900 mb-6">Arus Kas Terkini</h2>
          <div className="space-y-4">
             <div className="flex items-center justify-between p-4 bg-emerald-50 rounded-2xl border border-emerald-100">
                <div className="flex items-center gap-3">
                  <TrendingUp className="w-5 h-5 text-emerald-600" />
                  <span className="font-bold text-emerald-900">Total Pemasukan</span>
                </div>
                <span className="font-black text-emerald-700">Rp 4.520.000</span>
             </div>
             <div className="flex items-center justify-between p-4 bg-orange-50 rounded-2xl border border-orange-100">
                <div className="flex items-center gap-3">
                  <TrendingDown className="w-5 h-5 text-orange-600" />
                  <span className="font-bold text-orange-900">Total Pengeluaran</span>
                </div>
                <span className="font-black text-orange-700">Rp 1.250.000</span>
             </div>
          </div>
        </div>

        <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
           <h2 className="text-xl font-black text-gray-900 mb-6">Pengumuman Terakhir</h2>
           <div className="space-y-4">
             {[1, 2].map(i => (
               <div key={i} className="flex gap-4 group cursor-pointer">
                  <div className="w-12 h-12 bg-gray-50 flex-shrink-0 rounded-2xl flex items-center justify-center text-gray-400 group-hover:bg-blue-50 group-hover:text-blue-600 transition">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900 group-hover:text-blue-600 transition">Rapat Koordinasi RT 01-04</h4>
                    <p className="text-sm text-gray-500 line-clamp-1">Kegiatan rutin untuk membahas iuran sampah dan keamanan...</p>
                    <p className="text-[10px] font-bold text-blue-600 uppercase mt-1">22 April 2026</p>
                  </div>
               </div>
             ))}
           </div>
        </div>
      </div>
    </div>
  );
};

const MainApp: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [isPanicOpen, setIsPanicOpen] = useState(false);

  if (!user) return <LoginView />;

  const renderContent = () => {
    switch (activeTab) {
      case "dashboard":
        return (
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h1 className="text-xl font-black text-slate-900 leading-tight">Beranda Dashboard</h1>
                <p className="text-[11px] text-slate-500 font-medium">Monitoring aktivitas warga RW {user?.rw}.</p>
              </div>
              <button 
                onClick={() => setIsPanicOpen(true)}
                className="px-4 py-2 bg-red-600 text-white rounded-md text-[10px] font-black uppercase flex items-center gap-2 shadow-sm hover:bg-red-700 transition active:scale-95"
              >
                <AlertCircle className="w-3.5 h-3.5" />
                Panic Button
              </button>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: "Total Warga RW 02", value: "1.240", sub: "4 RT Active", color: "blue" },
                { label: "Saldo Kas Berjalan", value: "Rp 12.450k", sub: "Update 2m ago", color: "emerald", mono: true },
                { label: "Laporan Aktif", value: "12", sub: "3 Urgent", color: "orange" },
                { label: "Sensus Administrasi", value: "08", sub: "Pending RW", color: "purple" },
              ].map((stat, i) => (
                <div key={i} className="p-4 bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-tight mb-2">{stat.label}</p>
                  <div className="flex items-end justify-between">
                    <h3 className={cn("text-2xl font-black text-slate-900", stat.mono && "font-mono italic text-emerald-600")}>{stat.value}</h3>
                    <span className={cn("text-[9px] font-bold px-2 py-0.5 rounded", 
                      stat.color === 'blue' ? 'bg-blue-50 text-blue-700' :
                      stat.color === 'emerald' ? 'text-slate-400' :
                      stat.color === 'orange' ? 'text-slate-500' :
                      'text-blue-400'
                    )}>{stat.sub}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-12 gap-6">
              <div className="col-span-12 lg:col-span-8 bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col">
                <div className="px-4 py-3 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
                  <h3 className="text-xs font-black uppercase text-slate-700">Monitor Arus Kas (Global)</h3>
                </div>
                <div className="p-6">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-emerald-50 rounded-lg border border-emerald-100">
                      <div className="flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-emerald-600" />
                        <span className="text-xs font-bold text-emerald-900">Total Pemasukan</span>
                      </div>
                      <span className="font-mono font-black text-emerald-700 text-sm">Rp 4.520.000</span>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg border border-orange-100">
                      <div className="flex items-center gap-2">
                        <TrendingDown className="w-4 h-4 text-orange-600" />
                        <span className="text-xs font-bold text-orange-900">Total Pengeluaran</span>
                      </div>
                      <span className="font-mono font-black text-orange-700 text-sm">Rp 1.250.000</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="col-span-12 lg:col-span-4 space-y-4">
                <div className="bg-white border border-slate-200 rounded-xl shadow-sm p-4">
                   <div className="flex justify-between items-center mb-3">
                     <h3 className="text-xs font-black uppercase text-slate-700">Pengumuman Terbaru</h3>
                     <span className="text-[9px] text-blue-600 font-bold uppercase tracking-tighter cursor-pointer">Lihat Semua</span>
                   </div>
                   <div className="space-y-2">
                     <div className="p-2.5 bg-blue-50 border-l-4 border-blue-600 rounded">
                       <p className="text-[11px] font-bold leading-tight">📢 Rapat Rutin Bulanan RW 02</p>
                       <p className="text-[9px] text-slate-500 mt-1">Minggu, 24 Nov • 19:30 • Aula Warga</p>
                     </div>
                     <div className="p-2.5 bg-slate-50 border-l-4 border-slate-300 rounded">
                       <p className="text-[11px] font-bold leading-tight">⚠️ Pembersihan Selokan RT 03</p>
                       <p className="text-[9px] text-slate-500 mt-1">Sabtu, 23 Nov • 08:00 • Kerja Bakti</p>
                     </div>
                   </div>
                </div>
              </div>
            </div>
          </div>
        );
      case "warga":
        return (
          <div className="space-y-6">
            {user.role >= UserRole.RT && (
              <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
                 <WargaRegistrationView />
              </div>
            )}
            <GenericCrudView
              sheet="WARGA"
              idField="warga_id"
              title="Database Warga"
              canCreate={user.role >= UserRole.RT}
              canUpdate={user.role >= UserRole.RT}
              canDelete={user.role >= UserRole.RW}
              fields={[
                { key: "nama", label: "Nama Lengkap", required: true },
                { key: "rt", label: "RT", required: true, type: "select", enumType: "rt_list" },
                { key: "no_hp", label: "Nomor HP", required: true },
                { key: "alamat", label: "Alamat", required: true, type: "textarea" },
                { key: "jumlah_anggota_keluarga", label: "Anggota Keluarga", type: "number" },
                { key: "status_aktif", label: "Status", type: "select", enumType: "status_umum" },
              ]}
            />
          </div>
        );
      case "iuran":
        return <IuranView />;
      case "laporan_keu":
        return <FinanceView />;
      case "pengumuman":
        return (
          <GenericCrudView
            sheet="PENGUMUMAN"
            idField="pengumuman_id"
            title="Pengumuman"
            canCreate={user.role >= UserRole.RT}
            fields={[
              { key: "judul", label: "Judul", required: true },
              { key: "isi", label: "Isi Pengumuman", required: true, type: "textarea" },
              { key: "target", label: "Target", required: true, type: "select", enumType: "target_pengumuman" },
              { key: "status", label: "Status", type: "select", enumType: "status_pengumuman" },
              { key: "expired_at", label: "Tanggal Berakhir", type: "date" },
            ]}
          />
        );
      case "lapor":
        return (
          <GenericCrudView
            sheet="LAPORAN_WARGA"
            idField="laporan_id"
            title="Laporan Warga"
            canCreate={true}
            canUpdate={user.role >= UserRole.RT}
            fields={[
              { key: "kategori", label: "Kategori Kejadian", required: true, type: "select", enumType: "jenis_darurat" },
              { key: "deskripsi", label: "Deskripsi", required: true, type: "textarea" },
              { key: "status", label: "Status Penanganan", type: "select", enumType: "status_laporan", readOnly: user.role === UserRole.WARGA },
            ]}
          />
        );
      case "administrasi":
        return <AdministrasiView />;
      case "settings":
        return <SettingsView />;
      case "umkm":
        return (
          <GenericCrudView
            sheet="UMKM"
            idField="umkm_id"
            title="Data UMKM Warga"
            fields={[
              { key: "nama_usaha", label: "Nama Usaha", required: true },
              { key: "pemilik", label: "Pemilik", required: true },
              { key: "kategori", label: "Kategori", type: "text" },
              { key: "kontak", label: "WhatsApp", required: true },
              { key: "alamat", label: "Lokasi", required: true, type: "textarea" },
              { key: "status_aktif", label: "Status", type: "select", enumType: "status_umum" },
            ]}
          />
        );
      case "sosial":
        return (
          <GenericCrudView
            sheet="YATIM_DHUAFA"
            idField="yatim_id"
            title="Data Sosial (Yatim/Dhuafa)"
            canCreate={user.role >= UserRole.RT}
            fields={[
              { key: "nama", label: "Nama (Akan Disensor di Warga)", required: true },
              { key: "kategori", label: "Kategori", required: true, type: "select", enumType: "jenis_iuran" }, // Reusing enum for simplicity
              { key: "keterangan", label: "Keterangan", type: "textarea" },
              { key: "status_aktif", label: "Status Aktif", type: "select", enumType: "status_umum" },
            ]}
          />
        );
      case "buku_tamu":
        return (
          <GenericCrudView
            sheet="BUKU_TAMU"
            idField="tamu_id"
            title="Buku Tamu"
            fields={[
              { key: "nama_tamu", label: "Nama Tamu", required: true },
              { key: "no_hp", label: "No. HP Tamu", required: true },
              { key: "tujuan_rumah", label: "Tujuan Rumah", required: true },
              { key: "waktu_masuk", label: "Waktu Masuk", type: "date" },
              { key: "waktu_keluar", label: "Waktu Keluar", type: "date" },
              { key: "keterangan", label: "Keterangan", type: "textarea" },
            ]}
          />
        );
      case "kontrakan":
        return (
          <GenericCrudView
            sheet="KONTRAKAN"
            idField="id"
            title="Manajemen Kontrakan"
            canCreate={user.role >= UserRole.RT}
            fields={[
              { key: "alamat", label: "Alamat / No Rumah", required: true },
              { key: "pemilik", label: "Nama Pemilik", required: true },
              { key: "status", label: "Status", type: "select", enumType: "status_kontrakan" },
              { key: "tarif", label: "Tarif Sewa (Bln/Thn)", type: "text" },
              { key: "penghuni", label: "Nama Penghuni", type: "text" },
            ]}
          />
        );
      default:
        return (
          <div className="flex items-center justify-center h-64 bg-white rounded-3xl border border-gray-100 italic text-gray-400">
            Modul "{activeTab}" sedang dalam pengembangan...
          </div>
        );
    }
  };

  return (
    <Layout activeTab={activeTab} setActiveTab={setActiveTab}>
      <PanicModal isOpen={isPanicOpen} onClose={() => setIsPanicOpen(false)} />
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -10 }}
          transition={{ duration: 0.2 }}
        >
          {renderContent()}
        </motion.div>
      </AnimatePresence>
    </Layout>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  );
}
