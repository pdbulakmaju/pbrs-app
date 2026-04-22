/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { useAuth } from "../contexts/AuthContext";
import { TrendingUp, TrendingDown, BookOpen, Download, AlertCircle } from "lucide-react";
import { cn } from "../constants";

export const FinanceView: React.FC = () => {
  const { user } = useAuth();
  
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
           <h1 className="text-sm font-black text-slate-900 uppercase tracking-wider">Laporan Keuangan RT {user?.rt}</h1>
           <p className="text-[10px] text-slate-500 font-bold uppercase mt-0.5">April 2026 Financial Statement</p>
        </div>
        <button className="px-3 py-1.5 bg-slate-900 text-white rounded text-[10px] font-black uppercase flex items-center gap-2 hover:bg-slate-800 transition">
          <Download className="w-3.5 h-3.5" /> Export PDF
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
           <p className="text-[9px] font-bold uppercase text-slate-500 tracking-wider mb-2">Total Pemasukan</p>
           <h3 className="text-xl font-black text-emerald-600 font-mono tracking-tight">Rp 12.450.000</h3>
        </div>
        <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl">
           <p className="text-[9px] font-bold uppercase text-slate-500 tracking-wider mb-2">Total Pengeluaran</p>
           <h3 className="text-xl font-black text-red-600 font-mono tracking-tight">Rp 8.120.000</h3>
        </div>
        <div className="p-4 bg-slate-900 border border-slate-800 rounded-xl text-white">
           <p className="text-[9px] font-bold uppercase text-slate-400 tracking-wider mb-2">Saldo Terakhir</p>
           <h3 className="text-xl font-black text-blue-400 font-mono tracking-tight">Rp 4.330.000</h3>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
         <div className="px-4 py-3 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-[10px] font-black uppercase text-slate-700">Rincian Transaksi Ledger</h3>
            <span className="text-[9px] font-bold text-blue-600 px-2 py-0.5 bg-blue-50 rounded uppercase">Live Feed</span>
         </div>
         <div className="overflow-x-auto">
            <table className="w-full text-left">
               <thead className="bg-slate-50 text-[10px] font-bold text-slate-500 uppercase tracking-widest border-b border-slate-100">
                  <tr>
                    <th className="px-4 py-2">TGL</th>
                    <th className="px-4 py-2">KATEGORI</th>
                    <th className="px-4 py-2">CATATAN</th>
                    <th className="px-4 py-2 text-right">VALUASI</th>
                  </tr>
               </thead>
               <tbody className="divide-y divide-slate-100">
                  <tr className="hover:bg-slate-50 transition border-b border-slate-50">
                    <td className="px-4 py-2 text-[10px] font-bold text-slate-400 uppercase">20/04/26</td>
                    <td className="px-4 py-2">
                      <span className="text-[9px] font-black uppercase text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">Iuran Keamanan</span>
                    </td>
                    <td className="px-4 py-2 text-[11px] font-medium text-slate-600">Setoran Bpk. Slamet</td>
                    <td className="px-4 py-2 text-[11px] font-black font-mono text-right text-emerald-600 tracking-tighter">+50.000</td>
                  </tr>
                  <tr className="hover:bg-slate-50 transition">
                    <td className="px-4 py-2 text-[10px] font-bold text-slate-400 uppercase">18/04/26</td>
                    <td className="px-4 py-2">
                      <span className="text-[9px] font-black uppercase text-red-700 bg-red-50 px-2 py-0.5 rounded">Kebersihan</span>
                    </td>
                    <td className="px-4 py-2 text-[11px] font-medium text-slate-600">Gaji petugas angkut sampah</td>
                    <td className="px-4 py-2 text-[11px] font-black font-mono text-right text-red-600 tracking-tighter">-1.500.000</td>
                  </tr>
               </tbody>
            </table>
         </div>
      </div>

      <div className="bg-slate-50 border border-slate-200 p-4 rounded-xl flex items-start gap-3">
         <AlertCircle className="w-4 h-4 text-orange-600 mt-0.5" />
         <div>
            <h4 className="text-[11px] font-black uppercase text-slate-900 tracking-tight">Audit Note</h4>
            <p className="text-[10px] text-slate-500 font-medium leading-relaxed">Estimasi tunggakan berjalan sebesar Rp 2.450.000 terdeteksi pada 12 entitas warga. Disarankan rekonsiliasi manual oleh Bendahara RT.</p>
         </div>
      </div>
    </div>
  );
};
