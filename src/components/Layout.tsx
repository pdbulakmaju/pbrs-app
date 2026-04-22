/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { 
  Users, 
  Megaphone, 
  FileText, 
  AlertTriangle, 
  Home, 
  Coins, 
  BookOpen, 
  ShoppingBag, 
  Heart, 
  Settings, 
  LogOut, 
  Menu, 
  X,
  PieChart,
  UserCheck,
  Bell,
  Check,
  Info,
  Clock,
  ChevronRight
} from "lucide-react";
import { cn, ROLE_LABELS, REGION_INFO } from "../constants";
import { motion, AnimatePresence } from "motion/react";
import { callAPI } from "../services/api";
import { AppNotification } from "../types";

interface MenuItem {
  id: string;
  label: string;
  icon: React.ElementType;
  roles: number[];
}

const MENU_ITEMS: MenuItem[] = [
  { id: "dashboard", label: "Dashboard", icon: PieChart, roles: [1, 2, 3] },
  { id: "warga", label: "Data Warga", icon: Users, roles: [1, 2, 3] },
  { id: "iuran", label: "Iuran RT", icon: Coins, roles: [1, 2, 3] },
  { id: "laporan_keu", label: "Laporan Keuangan", icon: FileText, roles: [1, 2, 3] },
  { id: "pengumuman", label: "Pengumuman", icon: Megaphone, roles: [1, 2, 3] },
  { id: "lapor", label: "Lapor RT", icon: AlertTriangle, roles: [1, 2, 3] },
  { id: "administrasi", label: "Administrasi", icon: UserCheck, roles: [1, 2, 3] },
  { id: "kontrakan", label: "Kontrakan", icon: Home, roles: [1, 2, 3] },
  { id: "sosial", label: "Data Sosial", icon: Heart, roles: [1, 2, 3] },
  { id: "buku_tamu", label: "Buku Tamu", icon: BookOpen, roles: [1, 2, 3] },
  { id: "umkm", label: "UMKM", icon: ShoppingBag, roles: [1, 2, 3] },
  { id: "settings", label: "Pengaturan", icon: Settings, roles: [1, 2, 3] },
];

export const Layout: React.FC<{ children: React.ReactNode; activeTab: string; setActiveTab: (id: string) => void }> = ({ children, activeTab, setActiveTab }) => {
  const { user, logout } = useAuth();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [notifs, setNotifs] = useState<AppNotification[]>([]);
  const [loadingNotifs, setLoadingNotifs] = useState(false);

  React.useEffect(() => {
    if (user) fetchNotifs();
  }, [user]);

  const fetchNotifs = async () => {
    try {
      const res = await callAPI("read", { 
        sheet: "NOTIFIKASI"
      });
      // Filter manually to include combined IDs
      const filtered = res.filter((n: AppNotification) => {
        if (n.user_id === user?.user_id) return true;
        if (user?.role === 3 && n.user_id === "RW") return true;
        if (user?.role === 2 && n.user_id === `RT_${user.rt}`) return true;
        return false;
      });
      setNotifs(filtered);
    } catch (e) { console.error(e); }
  };

  const markRead = async (id: string) => {
    try {
      await callAPI("update", { sheet: "NOTIFIKASI", id, idField: "notif_id", data: { read: true } });
      fetchNotifs();
    } catch (e) { console.error(e); }
  };

  if (!user) return null;

  const filteredMenu = MENU_ITEMS.filter(item => item.roles.includes(user.role));

  return (
    <div className="flex h-screen bg-slate-50 font-sans text-slate-900">
      {/* Sidebar Mobile Overlay */}
      <AnimatePresence>
        {isSidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setIsSidebarOpen(false)}
            className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-40 lg:hidden"
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed lg:static inset-y-0 left-0 w-52 bg-white border-r border-slate-200 z-50 transform transition-transform duration-300 lg:translate-x-0 flex flex-col shrink-0",
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="h-full flex flex-col">
          <div className="p-4 bg-slate-900 text-white flex items-center gap-2">
            <div className="w-6 h-6 bg-blue-600 rounded flex items-center justify-center font-bold text-sm">P</div>
            <div>
              <h2 className="text-xs font-bold leading-tight">PBRS System</h2>
              <p className="text-[9px] text-slate-400">RW 02 Bulak</p>
            </div>
          </div>

          <nav className="flex-1 px-2 py-3 space-y-0.5 overflow-y-auto overflow-x-hidden">
            <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest px-3 mb-2">Menu Utama</p>
            {filteredMenu.map(item => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setIsSidebarOpen(false);
                }}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-2 rounded-md text-xs font-medium transition-all group",
                  activeTab === item.id
                    ? "bg-blue-50 text-blue-700 font-semibold"
                    : "text-slate-600 hover:bg-slate-100"
                )}
              >
                <span className={cn("w-1.5 h-1.5 rounded-full", activeTab === item.id ? "bg-blue-600" : "bg-slate-300")} />
                {item.label}
              </button>
            ))}
          </nav>

          <div className="p-3 border-t border-slate-100">
            <div className="bg-slate-50 rounded-lg p-3 mb-2 border border-slate-200">
              <p className="text-[10px] font-bold text-slate-900 truncate">{user.nama}</p>
              <p className="text-[9px] text-slate-500 font-medium">RT {user.rt}</p>
            </div>
            <button
              onClick={logout}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-md text-xs font-bold text-red-600 hover:bg-red-50 transition"
            >
              <LogOut className="w-3.5 h-3.5" />
              Keluar
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="h-12 bg-slate-900 text-white flex items-center justify-between px-3 md:px-6 shrink-0 z-30">
          <button onClick={() => setIsSidebarOpen(true)} className="lg:hidden p-1 text-slate-400 hover:text-white">
            <Menu className="w-5 h-5" />
          </button>
          
          <div className="flex-1 lg:ml-0 ml-2 md:ml-4">
             <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest truncate">
               {REGION_INFO.KELURAHAN} • RW {user.rw} • {user.rt || 'Global'}
             </h3>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative">
              <button 
                onClick={() => setIsNotifOpen(!isNotifOpen)}
                className="p-1.5 hover:bg-slate-800 rounded-full transition relative group"
              >
                <Bell className="w-5 h-5 text-slate-400 group-hover:text-white" />
                {notifs.filter(n => !n.read).length > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 bg-red-600 rounded-full border border-slate-900" />
                )}
              </button>

              <AnimatePresence>
                {isNotifOpen && (
                  <>
                    <div className="fixed inset-0 z-[60]" onClick={() => setIsNotifOpen(false)} />
                    <motion.div 
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden z-[61]"
                    >
                       <div className="px-4 py-3 bg-slate-900 text-white flex items-center justify-between">
                          <h4 className="text-[10px] font-black uppercase tracking-widest">Pusat Notifikasi</h4>
                          <span className="text-[9px] bg-blue-600 px-1.5 py-0.5 rounded font-bold">{notifs.filter(n => !n.read).length} Baru</span>
                       </div>
                       <div className="max-h-96 overflow-y-auto">
                          {notifs.length === 0 ? (
                            <div className="p-8 text-center bg-white">
                               <Bell className="w-8 h-8 text-slate-100 mx-auto mb-2" />
                               <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Tidak ada notifikasi</p>
                            </div>
                          ) : (
                            <div className="divide-y divide-slate-100">
                               {notifs.sort((a,b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()).map(n => (
                                 <div 
                                    key={n.notif_id} 
                                    className={cn("p-4 group hover:bg-slate-50 transition-colors cursor-pointer relative", !n.read && "bg-blue-50/50")}
                                    onClick={() => markRead(n.notif_id)}
                                 >
                                    <div className="flex gap-3">
                                       <div className={cn("w-2 h-2 rounded-full shrink-0 mt-1.5", !n.read ? "bg-blue-600" : "bg-slate-200")} />
                                       <div>
                                          <p className="text-[10px] font-black text-slate-900 leading-tight uppercase mb-1">{n.title}</p>
                                          <p className="text-[10px] text-slate-500 font-medium leading-relaxed mb-2">{n.message}</p>
                                          <p className="text-[8px] font-bold text-slate-400 uppercase tracking-tighter">
                                             {new Date(n.created_at).toLocaleDateString()} • {new Date(n.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                          </p>
                                       </div>
                                    </div>
                                 </div>
                               ))}
                            </div>
                          )}
                       </div>
                    </motion.div>
                  </>
                )}
              </AnimatePresence>
            </div>

            <div className="hidden sm:block">
              <span className="text-[10px] font-black uppercase bg-red-600 px-2 py-0.5 rounded-full animate-pulse">Panic Ready</span>
            </div>
            <div className="w-7 h-7 bg-slate-700 rounded-full border border-slate-600 flex items-center justify-center text-[10px] font-bold">
              {user.nama.charAt(0).toUpperCase()}
            </div>
          </div>
        </header>

        <div className="flex-1 p-4 md:p-6 overflow-y-auto bg-slate-50">
          <div className="max-w-full">
            {children}
          </div>
        </div>
      </main>
    </div>
  );
};
