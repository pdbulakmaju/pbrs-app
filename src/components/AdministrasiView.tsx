/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import { callAPI } from "../services/api";
import { Administrasi } from "../types";
import { 
  FileText, Plus, Search, Filter, 
  ChevronRight, X, Save, Clock, 
  CheckCircle, AlertCircle, Download, Upload, 
  Loader2, User, MapPin, Briefcase, Heart, Calendar, 
  CreditCard, Droplet, Users
} from "lucide-react";
import { cn, UserRole } from "../constants";
import { motion, AnimatePresence } from "motion/react";
import { format } from "date-fns";

const STATUS_CONFIG = {
  "Permohonan": { color: "bg-amber-100 text-amber-700", icon: Clock },
  "Diproses RT": { color: "bg-blue-100 text-blue-700", icon: Loader2 },
  "Menunggu Pengesahan RW": { color: "bg-indigo-100 text-indigo-700", icon: Clock },
  "Selesai": { color: "bg-emerald-100 text-emerald-700", icon: CheckCircle },
  "Ditolak": { color: "bg-red-100 text-red-700", icon: X },
};

export const AdministrasiView: React.FC = () => {
  const { user } = useAuth();
  const [submissions, setSubmissions] = useState<Administrasi[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedSubmission, setSelectedSubmission] = useState<Administrasi | null>(null);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  
  const [formData, setFormData] = useState({
    nama_lengkap: user?.nama || "",
    nik: "",
    tempat_lahir: "",
    tanggal_lahir: "",
    jenis_kelamin: "Laki-laki",
    status_perkawinan: "Belum Kawin",
    agama: "Islam",
    pendidikan: "SMA",
    golongan_darah: "-",
    pekerjaan: "",
    alamat_asal: "",
    keperluan: "",
  });

  const [uploadLoading, setUploadLoading] = useState(false);

  useEffect(() => {
    fetchSubmissions();
  }, [user]);

  const fetchSubmissions = async () => {
    setLoading(true);
    try {
      const filter: any = {};
      if (user?.role === UserRole.WARGA) filter.warga_id = user.warga_id;
      else if (user?.role === UserRole.RT) filter.rt = user.rt;
      // RW can see all? Usually RW only processes those waiting for him, but user said "RT menerima permohonan, RW menerima notif pengesahan"
      
      const res = await callAPI("read", { sheet: "ADMINISTRASI", filter });
      setSubmissions(res);
    } catch (e) { console.error(e); } finally { setLoading(false); }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await callAPI("create", {
        sheet: "ADMINISTRASI",
        idField: "surat_id",
        data: {
          ...formData,
          warga_id: user?.warga_id,
          rt: user?.rt,
          rw: user?.rw,
          status: "Permohonan",
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        }
      });
      setIsModalOpen(false);
      fetchSubmissions();
      // Notify RT
      await callAPI("create", {
        sheet: "NOTIFIKASI",
        idField: "notif_id",
        data: {
          user_id: `RT_${user?.rt}`, // Logic to notify RT of the same region
          title: "Permohonan Surat Baru",
          message: `${user?.nama} mengajukan permohonan surat pengantar.`,
          type: "request",
          read: false,
          created_at: new Date().toISOString()
        }
      });
    } catch (e) { alert(e); } finally { setLoading(false); }
  };

  const handleUpdateStatus = async (sub: Administrasi, newStatus: string, fileUrl?: string, field?: string) => {
    setUploadLoading(true);
    try {
      const data: any = { 
        status: newStatus,
        updated_at: new Date().toISOString()
      };
      if (fileUrl && field) data[field] = fileUrl;

      await callAPI("update", {
        sheet: "ADMINISTRASI",
        id: sub.surat_id,
        idField: "surat_id",
        data
      });

      // Send Notifications based on status
      if (newStatus === "Menunggu Pengesahan RW") {
        await callAPI("create", {
          sheet: "NOTIFIKASI",
          idField: "notif_id",
          data: {
            user_id: "RW_02", // RW 02 is our target
            title: "Pengesahan Surat Pengantar",
            message: `RT ${user?.rt} telah mengupload surat untuk ${sub.nama_lengkap}. Butuh pengesahan RW.`,
            type: "request",
            read: false,
            created_at: new Date().toISOString()
          }
        });
      } else if (newStatus === "Selesai") {
        await callAPI("create", {
          sheet: "NOTIFIKASI",
          idField: "notif_id",
          data: {
            user_id: sub.warga_id,
            title: "Surat Selesai",
            message: "Surat pengantar Anda telah ditandatangani RW dan siap didownload.",
            type: "info",
            read: false,
            created_at: new Date().toISOString()
          }
        });
      }

      fetchSubmissions();
      setIsDetailOpen(false);
    } catch (e) { alert(e); } finally { setUploadLoading(false); }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
           <h1 className="text-sm font-black text-slate-900 uppercase tracking-widest leading-none mb-1">Administrasi Surat</h1>
           <p className="text-[10px] text-slate-500 font-bold uppercase tracking-tight">Pengajuan Surat Pengantar RT/RW</p>
        </div>
        <div>
          {user?.role === UserRole.WARGA && (
            <button 
              onClick={() => setIsModalOpen(true)}
              className="px-4 py-2 bg-slate-900 text-white text-[10px] font-black uppercase rounded shadow-sm hover:hover:scale-[1.02] transition-transform flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" /> Ajukan Surat
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3">
        {loading ? (
          <div className="h-48 flex items-center justify-center bg-white rounded-xl border border-dashed border-slate-200">
             <Loader2 className="w-8 h-8 animate-spin text-slate-300" />
          </div>
        ) : submissions.length === 0 ? (
          <div className="h-48 flex flex-col items-center justify-center bg-white rounded-xl border border-dashed border-slate-200 text-center p-6">
             <FileText className="w-8 h-8 text-slate-200 mb-2" />
             <p className="text-[10px] font-bold text-slate-400 uppercase">Belum ada pengajuan surat</p>
          </div>
        ) : (
          submissions.map(sub => {
            const Config = (STATUS_CONFIG as any)[sub.status] || STATUS_CONFIG["Permohonan"];
            const StatusIcon = Config.icon;
            
            return (
              <motion.div 
                layout
                key={sub.surat_id}
                onClick={() => { setSelectedSubmission(sub); setIsDetailOpen(true); }}
                className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm hover:border-slate-300 transition-colors cursor-pointer group flex items-center justify-between"
              >
                <div className="flex items-center gap-4">
                   <div className={cn("w-10 h-10 rounded-lg flex items-center justify-center shrink-0", Config.color)}>
                      <FileText className="w-5 h-5" />
                   </div>
                   <div>
                      <h4 className="text-[11px] font-black uppercase text-slate-900 leading-tight">{sub.nama_lengkap}</h4>
                      <p className="text-[10px] text-slate-500 font-bold uppercase mt-0.5">{sub.keperluan}</p>
                      <div className="flex items-center gap-2 mt-1">
                         <StatusIcon className="w-3 h-3" />
                         <span className="text-[9px] font-black uppercase tracking-tight">{sub.status}</span>
                      </div>
                   </div>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-300 group-hover:text-slate-500 transition-colors" />
              </motion.div>
            );
          })
        )}
      </div>

      {/* Modal Detail & Actions */}
      <AnimatePresence>
        {isDetailOpen && selectedSubmission && (
          <div className="fixed inset-0 z-50 flex flex-col items-center justify-start sm:justify-center p-4 overflow-y-auto bg-slate-900/40 backdrop-blur-sm">
            <div className="absolute inset-0 z-[-1]" onClick={() => setIsDetailOpen(false)} />
            <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }} className="relative bg-white rounded-xl shadow-2xl w-full max-w-xl my-8 flex flex-col max-h-[90vh]">
               <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50 rounded-t-xl shrink-0">
                  <div>
                    <h3 className="text-xs font-black uppercase text-slate-900 leading-none">Detail Permohonan</h3>
                    <p className="text-[9px] text-slate-500 font-bold uppercase mt-1">ID: {selectedSubmission.surat_id}</p>
                  </div>
                  <button onClick={() => setIsDetailOpen(false)} className="p-1.5 hover:bg-white rounded transition text-slate-400">
                    <X className="w-4 h-4" />
                  </button>
               </div>
               
               <div className="p-6 overflow-y-auto flex-1 space-y-6">
                  {/* Status Progress */}
                  <div className="grid grid-cols-4 gap-1">
                    {["Permohonan", "Diproses RT", "Menunggu Pengesahan RW", "Selesai"].map((s, i) => (
                      <div key={s} className="space-y-2">
                        <div className={cn("h-1.5 rounded-full", 
                          submissions.findIndex(x => x.status === s) <= submissions.findIndex(x => x.status === selectedSubmission.status) ? "bg-blue-600" : "bg-slate-100"
                        )} />
                        <p className="text-[8px] font-black uppercase text-slate-400 leading-tight text-center">{s}</p>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                    <DetailItem label="Nama Lengkap" value={selectedSubmission.nama_lengkap} icon={User} />
                    <DetailItem label="NIK" value={selectedSubmission.nik} icon={CreditCard} />
                    <DetailItem label="Tempat, Tgl Lahir" value={`${selectedSubmission.tempat_lahir}, ${selectedSubmission.tanggal_lahir}`} icon={Calendar} />
                    <DetailItem label="Jenis Kelamin" value={selectedSubmission.jenis_kelamin} icon={Users} />
                    <DetailItem label="Status Perkawinan" value={selectedSubmission.status_perkawinan} icon={Heart} />
                    <DetailItem label="Agama" value={selectedSubmission.agama} icon={FileText} />
                    <DetailItem label="Pendidikan" value={selectedSubmission.pendidikan} icon={FileText} />
                    <DetailItem label="Gol. Darah" value={selectedSubmission.golongan_darah} icon={Droplet} />
                    <DetailItem label="Pekerjaan" value={selectedSubmission.pekerjaan} icon={Briefcase} />
                    <DetailItem label="Alamat" value={selectedSubmission.alamat_asal} icon={MapPin} />
                  </div>

                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
                     <p className="text-[9px] font-black text-slate-400 uppercase mb-2">Maksud / Tujuan</p>
                     <p className="text-[11px] font-bold text-slate-700 leading-relaxed uppercase">{selectedSubmission.keperluan}</p>
                  </div>

                  {/* RT Actions */}
                  {user?.role === UserRole.RT && selectedSubmission.status === "Permohonan" && (
                    <div className="pt-4 border-t border-slate-100 flex gap-3">
                      <button onClick={() => handleUpdateStatus(selectedSubmission, "Diproses RT")} className="flex-1 py-3 bg-blue-600 text-white rounded text-[10px] font-black uppercase">Terima & Proses</button>
                      <button onClick={() => handleUpdateStatus(selectedSubmission, "Ditolak")} className="px-6 py-3 border border-slate-200 text-red-600 rounded text-[10px] font-black uppercase">Tolak</button>
                    </div>
                  )}

                  {user?.role === UserRole.RT && selectedSubmission.status === "Diproses RT" && (
                    <div className="pt-4 border-t border-slate-100 space-y-4">
                       <p className="text-[10px] font-black text-slate-500 uppercase">Input Link Surat Hasil (PDF/Doc) untuk RW:</p>
                       <input 
                        type="text" 
                        placeholder="Paste URL hasil scan surat di sini..."
                        className="w-full p-3 border border-slate-200 rounded text-xs bg-slate-50 font-mono"
                        id="rt_file_url"
                       />
                       <button 
                        onClick={() => {
                          const url = (document.getElementById("rt_file_url") as HTMLInputElement).value;
                          if (!url) return alert("Masukkan URL file!");
                          handleUpdateStatus(selectedSubmission, "Menunggu Pengesahan RW", url, "file_rt");
                        }}
                        className="w-full py-3 bg-indigo-600 text-white rounded text-[10px] font-black uppercase flex items-center justify-center gap-2"
                       >
                         {uploadLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />} Upload & Kirim ke RW
                       </button>
                    </div>
                  )}

                  {/* RW Actions */}
                  {user?.role === UserRole.RW && selectedSubmission.status === "Menunggu Pengesahan RW" && (
                    <div className="pt-4 border-t border-slate-100 space-y-4">
                       <div className="p-4 bg-indigo-50 border border-indigo-100 rounded-xl flex items-center justify-between">
                          <p className="text-[10px] font-bold text-indigo-700 uppercase italic">File dari RT Siap Didownload:</p>
                          <a href={selectedSubmission.file_rt} target="_blank" className="px-3 py-1.5 bg-indigo-600 text-white rounded text-[9px] font-black uppercase flex items-center gap-2">
                             <Download className="w-3 h-3" /> Download
                          </a>
                       </div>
                       <p className="text-[10px] font-black text-slate-500 uppercase">Upload Surat Hasil TTD RW:</p>
                       <input 
                        type="text" 
                        placeholder="Paste link surat selesai di sini..."
                        className="w-full p-3 border border-slate-200 rounded text-xs bg-slate-50 font-mono"
                        id="rw_file_url"
                       />
                       <button 
                         onClick={() => {
                           const url = (document.getElementById("rw_file_url") as HTMLInputElement).value;
                           if (!url) return alert("Masukkan URL file!");
                           handleUpdateStatus(selectedSubmission, "Selesai", url, "file_rw");
                         }}
                         className="w-full py-3 bg-emerald-600 text-white rounded text-[10px] font-black uppercase flex items-center justify-center gap-2"
                       >
                         {uploadLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />} Selesaikan & Publish
                       </button>
                    </div>
                  )}

                  {/* Warga Download */}
                  {selectedSubmission.status === "Selesai" && selectedSubmission.file_rw && (
                    <div className="pt-4 border-t border-slate-100">
                       <div className="p-5 bg-emerald-50 border border-emerald-100 rounded-xl text-center space-y-3">
                          <CheckCircle className="w-8 h-8 text-emerald-600 mx-auto" />
                          <h4 className="text-[11px] font-black uppercase text-slate-900 leading-tight">Surat Selesai Diterbitkan</h4>
                          <p className="text-[9px] text-slate-500 font-bold uppercase italic">Surat telah ditandatangani RW dan siap digunakan.</p>
                          <a 
                            href={selectedSubmission.file_rw} 
                            target="_blank"
                            className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-600 text-white rounded text-[10px] font-black uppercase shadow-lg shadow-emerald-200 hover:scale-[1.05] transition-transform"
                          >
                             <Download className="w-4 h-4" /> Download Surat
                          </a>
                       </div>
                    </div>
                  )}

               </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Modal Application Form for Warga */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex flex-col items-center justify-start sm:justify-center p-4 overflow-y-auto bg-slate-900/40 backdrop-blur-sm">
             <div className="absolute inset-0 z-[-1]" onClick={() => setIsModalOpen(false)} />
             <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }} className="relative bg-white rounded-xl shadow-2xl w-full max-w-2xl my-8 flex flex-col max-h-[90vh]">
                <div className="px-5 py-4 bg-slate-900 text-white flex items-center justify-between shrink-0 rounded-t-xl">
                   <h3 className="text-[10px] font-black uppercase tracking-widest">Pendaftaran Surat Pengantar</h3>
                   <button onClick={() => setIsModalOpen(false)} className="p-1 hover:bg-slate-800 rounded-full transition text-white">
                      <X className="w-4 h-4" />
                   </button>
                </div>
                <form onSubmit={handleCreate} className="p-6 overflow-y-auto flex-1 space-y-6">
                   <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <FormInput label="Nama Lengkap" value={formData.nama_lengkap} onChange={v => setFormData({...formData, nama_lengkap: v})} required />
                      <FormInput label="NIK" value={formData.nik} onChange={v => setFormData({...formData, nik: v})} placeholder="16 digit NIK" required />
                      <FormInput label="Tempat Lahir" value={formData.tempat_lahir} onChange={v => setFormData({...formData, tempat_lahir: v})} required />
                      <FormInput label="Tanggal Lahir" type="date" value={formData.tanggal_lahir} onChange={v => setFormData({...formData, tanggal_lahir: v})} required />
                      
                      <div>
                        <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1 block">Jenis Kelamin</label>
                        <select className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded text-xs outline-none" value={formData.jenis_kelamin} onChange={e => setFormData({...formData, jenis_kelamin: e.target.value})}>
                          <option>Laki-laki</option>
                          <option>Perempuan</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1 block">Status Perkawinan</label>
                        <select className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded text-xs outline-none" value={formData.status_perkawinan} onChange={e => setFormData({...formData, status_perkawinan: e.target.value})}>
                          <option>Belum Kawin</option>
                          <option>Kawin</option>
                          <option>Cerai Hidup</option>
                          <option>Cerai Mati</option>
                        </select>
                      </div>

                      <div>
                        <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1 block">Agama</label>
                        <select className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded text-xs outline-none" value={formData.agama} onChange={e => setFormData({...formData, agama: e.target.value})}>
                          <option>Islam</option>
                          <option>Kristen</option>
                          <option>Katolik</option>
                          <option>Hindu</option>
                          <option>Budha</option>
                          <option>Khonghucu</option>
                        </select>
                      </div>

                      <FormInput label="Pendidikan" value={formData.pendidikan} onChange={v => setFormData({...formData, pendidikan: v})} placeholder="Contoh: Strata 1" required />
                      
                      <div>
                        <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1 block">Golongan Darah</label>
                        <select className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded text-xs outline-none" value={formData.golongan_darah} onChange={e => setFormData({...formData, golongan_darah: e.target.value})}>
                          <option>-</option>
                          <option>A</option>
                          <option>B</option>
                          <option>AB</option>
                          <option>O</option>
                        </select>
                      </div>

                      <FormInput label="Pekerjaan" value={formData.pekerjaan} onChange={v => setFormData({...formData, pekerjaan: v})} required />
                   </div>

                   <div className="space-y-4 pt-4 border-t border-slate-100">
                      <div>
                        <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1 block">Alamat Sesuai KTP / Asal</label>
                        <textarea rows={2} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded text-xs outline-none" value={formData.alamat_asal} onChange={e => setFormData({...formData, alamat_asal: e.target.value})} required />
                      </div>
                      <div>
                        <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1 block">Maksud / Tujuan Pengajuan</label>
                        <textarea rows={2} className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded text-xs outline-none" placeholder="Contoh: Mengurus Pembuatan KTP Baru" value={formData.keperluan} onChange={e => setFormData({...formData, keperluan: e.target.value})} required />
                      </div>
                   </div>

                   <div className="flex gap-3 pt-6 border-t border-slate-100 bg-white sticky bottom-0 -mx-6 -mb-6 p-6">
                      <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-3 text-[10px] font-black uppercase text-slate-500 border border-slate-200 rounded">Batal</button>
                      <button type="submit" className="flex-1 py-3 text-[10px] font-black uppercase bg-slate-900 text-white rounded flex items-center justify-center gap-2">
                         {loading && <Loader2 className="w-4 h-4 animate-spin" />} Ajukan Sekarang
                      </button>
                   </div>
                </form>
             </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

const DetailItem: React.FC<{ label: string; value: string; icon: any }> = ({ label, value, icon: Icon }) => (
  <div className="flex items-start gap-3">
    <div className="w-8 h-8 rounded bg-slate-50 flex items-center justify-center text-slate-400 shrink-0">
      <Icon className="w-4 h-4" />
    </div>
    <div>
      <p className="text-[9px] font-black text-slate-400 uppercase tracking-tighter leading-none mb-1">{label}</p>
      <p className="text-[11px] font-bold text-slate-700 leading-tight uppercase">{value || "-"}</p>
    </div>
  </div>
);

const FormInput: React.FC<{ label: string; value: string; onChange: (v: string) => void; type?: string; placeholder?: string; required?: boolean }> = ({ label, value, onChange, type = "text", placeholder, required }) => (
  <div>
    <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1 block">{label} {required && "*"}</label>
    <input 
      type={type} 
      required={required}
      placeholder={placeholder}
      className={cn("w-full p-2.5 bg-slate-50 border border-slate-200 rounded text-xs outline-none focus:border-blue-500", type === "date" && "font-mono uppercase")}
      value={value}
      onChange={e => onChange(e.target.value)}
    />
  </div>
);
