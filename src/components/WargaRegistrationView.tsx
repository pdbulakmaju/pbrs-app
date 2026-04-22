import React, { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import { callAPI } from "../services/api";
import { RegistrationRequest } from "../types";
import { 
  User, MapPin, Users, UserPlus, ThumbsUp, ThumbsDown, 
  X, CheckCircle, AlertCircle, Loader2, Info, Phone, Calendar, Mail
} from "lucide-react";
import { cn, UserRole } from "../constants";
import { motion, AnimatePresence } from "motion/react";
import { format } from "date-fns";

export const WargaRegistrationView: React.FC = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [registrations, setRegistrations] = useState<RegistrationRequest[]>([]);
  const [selectedReg, setSelectedReg] = useState<RegistrationRequest | null>(null);

  const [confirmState, setConfirmState] = useState<"none" | "approve" | "reject">("none");

  useEffect(() => {
    fetchRegistrations();
  }, [user]);

  const fetchRegistrations = async () => {
    setLoading(true);
    try {
      const filter: any = { status: "pending" };
      if (user?.role === UserRole.RT) filter.rt = user.rt;
      const res = await callAPI("read", { sheet: "REGISTRASI", filter });
      setRegistrations(res);
    } catch (e) { console.error(e); } finally { setLoading(false); }
  };

  const handleApprove = async () => {
    if (!selectedReg) return;
    if (confirmState !== "approve") {
      setConfirmState("approve");
      return;
    }
    
    setActionLoading(true);
    try {
      // 1. Create User
      const newUser = await callAPI("login", { sheet: "USERS", data: { email: selectedReg.email, forceCreate: true } });
      await callAPI("update", {
        sheet: "USERS",
        id: newUser.user_id,
        idField: "user_id",
        data: {
          nama: selectedReg.nama,
          role: 1, // Warga
          rt: selectedReg.rt,
          rw: selectedReg.rw,
          status: "active",
          created_at: new Date().toISOString()
        }
      });

      // 2. Create Warga record
      await callAPI("create", {
        sheet: "WARGA",
        idField: "warga_id",
        data: {
          nama: selectedReg.nama,
          email: selectedReg.email,
          rt: selectedReg.rt,
          rw: selectedReg.rw,
          alamat: selectedReg.alamat,
          no_hp: selectedReg.no_hp,
          jumlah_anggota_keluarga: selectedReg.jumlah_anggota_keluarga,
          status_aktif: true,
          created_at: new Date().toISOString()
        }
      });

      // 3. Update registrations status
      await callAPI("update", {
        sheet: "REGISTRASI",
        id: selectedReg.reg_id,
        idField: "reg_id",
        data: { status: "approved", approved_by: user?.nama }
      });

      // 4. Notify Warga
      await callAPI("create", {
        sheet: "NOTIFIKASI",
        idField: "notif_id",
        data: {
          user_id: newUser.user_id,
          title: "Akun Disetujui",
          message: "Pendaftaran akun Anda telah disetujui. Silakan login kembali.",
          type: "info",
          read: false,
          created_at: new Date().toISOString()
        }
      });

      setConfirmState("none");
      setSelectedReg(null);
      fetchRegistrations();
    } catch (e) { alert(e); } finally { setActionLoading(false); }
  };

  const handleReject = async () => {
    if (!selectedReg) return;
    if (confirmState !== "reject") {
      setConfirmState("reject");
      return;
    }

    setActionLoading(true);
    try {
      await callAPI("delete", {
        sheet: "REGISTRASI",
        id: selectedReg.reg_id,
        idField: "reg_id"
      });
      setConfirmState("none");
      setSelectedReg(null);
      fetchRegistrations();
    } catch (e) { alert(e); } finally { setActionLoading(false); }
  };

  const closeModal = () => {
    setSelectedReg(null);
    setConfirmState("none");
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
           <h2 className="text-sm font-black text-slate-900 uppercase tracking-widest leading-none mb-1">Antrean Warga Baru</h2>
           <p className="text-[10px] text-slate-500 font-bold uppercase tracking-tight">Verifikasi pendaftaran akun mandiri</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3">
        {loading ? (
          <div className="h-48 flex items-center justify-center bg-white rounded-xl border border-dashed border-slate-200">
             <Loader2 className="w-8 h-8 animate-spin text-slate-300" />
          </div>
        ) : registrations.length === 0 ? (
          <div className="h-48 flex flex-col items-center justify-center bg-white rounded-xl border border-dashed border-slate-200 text-center p-6">
             <UserPlus className="w-8 h-8 text-slate-200 mb-2" />
             <p className="text-[10px] font-bold text-slate-400 uppercase">Tidak ada antrian pendaftaran</p>
          </div>
        ) : (
          registrations.map(reg => (
            <motion.div 
              layout
              key={reg.reg_id} 
              onClick={() => setSelectedReg(reg)}
              className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex items-center justify-between cursor-pointer hover:border-slate-300 transition-colors group"
            >
              <div className="flex items-center gap-4">
                 <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-lg flex items-center justify-center shrink-0">
                    <User className="w-5 h-5" />
                 </div>
                 <div>
                    <h4 className="text-[11px] font-black uppercase text-slate-900 leading-tight">{reg.nama}</h4>
                    <div className="flex gap-3 text-[9px] text-slate-500 font-bold uppercase mt-1">
                       <span className="flex items-center gap-1"><MapPin className="w-3 h-3" /> {reg.rt}</span>
                       <span className="flex items-center gap-1"><Users className="w-3 h-3" /> {reg.jumlah_anggota_keluarga} Anggota</span>
                    </div>
                 </div>
              </div>
              <div className="flex items-center gap-3">
                 <div className="hidden sm:flex flex-col items-end mr-2">
                    <span className="text-[10px] font-black text-amber-600 uppercase tracking-tighter bg-amber-50 px-2 py-0.5 rounded">Menunggu Verifikasi</span>
                    <span className="text-[8px] text-slate-400 font-bold uppercase mt-1">{format(new Date(reg.created_at), 'dd MMM yyyy')}</span>
                 </div>
                 <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-slate-500 transition-colors" />
              </div>
            </motion.div>
          ))
        )}
      </div>

       <AnimatePresence>
        {selectedReg && (
          <div className="fixed inset-0 z-[110] flex flex-col items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
             <div className="absolute inset-0" onClick={closeModal} />
             <motion.div 
               initial={{ scale: 0.95, opacity: 0 }}
               animate={{ scale: 1, opacity: 1 }}
               exit={{ scale: 0.95, opacity: 0 }}
               onClick={(e) => e.stopPropagation()}
               className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]"
             >
                <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                   <div>
                     <h3 className="text-xs font-black uppercase text-slate-900">Detail Pendaftaran</h3>
                     <p className="text-[9px] text-slate-500 font-bold uppercase mt-1">Verifikasi Identitas Warga</p>
                   </div>
                   <button onClick={closeModal} className="p-1.5 hover:bg-white rounded-lg transition text-slate-400">
                     <X className="w-4 h-4" />
                   </button>
                </div>

                <div className="p-6 overflow-y-auto space-y-6">
                   <div className="flex items-center gap-4 p-4 bg-blue-50 rounded-xl border border-blue-100">
                      <div className="w-12 h-12 bg-white rounded-lg flex items-center justify-center text-blue-600 shadow-sm">
                         <User className="w-6 h-6" />
                      </div>
                      <div>
                         <h4 className="text-sm font-black text-slate-900 uppercase">{selectedReg.nama}</h4>
                         <p className="text-[10px] font-bold text-blue-600 uppercase tracking-wider">{selectedReg.rt} • RW {selectedReg.rw}</p>
                      </div>
                   </div>

                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-4">
                         <div className="flex items-start gap-3">
                            <Mail className="w-4 h-4 text-slate-400 mt-0.5" />
                            <div>
                               <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">Email</p>
                               <p className="text-[11px] font-bold text-slate-700">{selectedReg.email}</p>
                            </div>
                         </div>
                         <div className="flex items-start gap-3">
                            <Phone className="w-4 h-4 text-slate-400 mt-0.5" />
                            <div>
                               <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">No. WhatsApp</p>
                               <p className="text-[11px] font-bold text-slate-700">{selectedReg.no_hp}</p>
                            </div>
                         </div>
                      </div>
                      <div className="space-y-4">
                         <div className="flex items-start gap-3">
                            <Users className="w-4 h-4 text-slate-400 mt-0.5" />
                            <div>
                               <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">Anggota Keluarga</p>
                               <p className="text-[11px] font-bold text-slate-700">{selectedReg.jumlah_anggota_keluarga} Orang</p>
                            </div>
                         </div>
                         <div className="flex items-start gap-3">
                            <Calendar className="w-4 h-4 text-slate-400 mt-0.5" />
                            <div>
                               <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">Tanggal Daftar</p>
                               <p className="text-[11px] font-bold text-slate-700">{format(new Date(selectedReg.created_at), 'dd MMMM yyyy HH:mm')}</p>
                            </div>
                         </div>
                      </div>
                   </div>

                   <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                      <div className="flex items-start gap-3">
                         <MapPin className="w-4 h-4 text-slate-400 mt-0.5" />
                         <div>
                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter">Alamat Domisili</p>
                            <p className="text-[11px] font-bold text-slate-700 leading-relaxed">{selectedReg.alamat}</p>
                         </div>
                      </div>
                   </div>

                   <div className="flex flex-col gap-3 pt-4 border-t border-slate-100">
                      {confirmState === "none" ? (
                        <div className="flex gap-3">
                           <button 
                              onClick={handleApprove}
                              className="flex-1 py-3.5 bg-emerald-600 text-white text-[11px] font-black uppercase rounded-xl shadow-lg shadow-emerald-100 hover:bg-emerald-700 transition flex items-center justify-center gap-2"
                           >
                              <ThumbsUp className="w-4 h-4" /> Setujui Akun
                           </button>
                           <button 
                              onClick={handleReject}
                              className="px-6 py-3.5 bg-red-50 text-red-600 text-[11px] font-black uppercase rounded-xl hover:bg-red-100 transition flex items-center justify-center gap-2"
                           >
                              <ThumbsDown className="w-4 h-4" /> Tolak
                           </button>
                        </div>
                      ) : (
                        <div className="flex flex-col gap-2 p-3 bg-amber-50 border border-amber-100 rounded-xl">
                           <p className="text-[10px] font-black text-amber-700 uppercase text-center mb-1">
                              Konfirmasi {confirmState === "approve" ? "Persetujuan" : "Penolakan"}?
                           </p>
                           <div className="flex gap-2">
                              <button 
                                 onClick={confirmState === "approve" ? handleApprove : handleReject}
                                 disabled={actionLoading}
                                 className={cn(
                                    "flex-1 py-2.5 text-white text-[10px] font-black uppercase rounded-lg shadow-sm transition flex items-center justify-center gap-2",
                                    confirmState === "approve" ? "bg-emerald-600 hover:bg-emerald-700" : "bg-red-600 hover:bg-red-700"
                                 )}
                              >
                                 <CheckCircle className="w-4 h-4" /> {actionLoading ? "Memproses..." : "Ya, Lanjutkan"}
                              </button>
                              <button 
                                 onClick={() => setConfirmState("none")}
                                 disabled={actionLoading}
                                 className="flex-1 py-2.5 bg-white border border-slate-200 text-slate-500 text-[10px] font-black uppercase rounded-lg hover:bg-slate-50 transition"
                              >
                                 Batal
                              </button>
                           </div>
                        </div>
                      )}
                   </div>
                </div>
             </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const ChevronRight = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}><path d="m9 18 6-6-6-6"/></svg>
);
