/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { useAuth } from "../contexts/AuthContext";
import { callAPI } from "../services/api";
import { MasterEnum } from "../types";
import { Plus, Edit2, Trash2, Search, Filter, ChevronDown, Save, X, Loader2 } from "lucide-react";
import { cn } from "../constants";
import { format } from "date-fns";

interface GenericCrudProps {
  sheet: string;
  idField: string;
  title: string;
  canCreate?: boolean;
  canUpdate?: boolean;
  canDelete?: boolean;
  fields: FieldConfig[];
  injectScope?: boolean; // Inject RT/RW from user
  customActions?: (item: any) => React.ReactNode;
}

interface FieldConfig {
  key: string;
  label: string;
  type?: "text" | "number" | "select" | "date" | "textarea" | "checkbox";
  enumType?: string; // If select, which enum to use
  required?: boolean;
  readOnly?: boolean;
  hideInTable?: boolean;
}

export const GenericCrudView: React.FC<GenericCrudProps> = ({
  sheet,
  idField,
  title,
  fields,
  canCreate = true,
  canUpdate = true,
  canDelete = true,
  injectScope = true,
  customActions,
}) => {
  const { user } = useAuth();
  const [data, setData] = useState<any[]>([]);
  const [enums, setEnums] = useState<MasterEnum[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any | null>(null);
  const [formData, setFormData] = useState<any>({});
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchData();
    fetchEnums();
  }, [sheet, user]);

  const fetchData = async () => {
    setLoading(true);
    try {
      let filter: any = {};
      if (injectScope && user) {
        if (user.role === 1 || user.role === 2) {
          filter.rt = user.rt;
        }
        filter.rw = user.rw;
      }
      const result = await callAPI("read", { sheet, filter });
      setData(result);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const fetchEnums = async () => {
    try {
      const result = await callAPI("read", { sheet: "MASTER_ENUM", filter: { aktif: true } });
      setEnums(result);
    } catch (err) {
      console.error(err);
    }
  };

  const handleOpenModal = (item: any = null) => {
    setEditingItem(item);
    setFormData(item || {});
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const finalData = { ...formData };
      if (injectScope && !editingItem && user) {
        finalData.rt = user.rt;
        finalData.rw = user.rw;
      }

      if (editingItem) {
        await callAPI("update", { sheet, id: editingItem[idField], idField, data: finalData });
      } else {
        await callAPI("create", { sheet, idField, data: finalData });
      }
      setIsModalOpen(false);
      fetchData();
    } catch (err) {
      alert(err);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Yakin ingin menghapus data ini?")) return;
    setLoading(true);
    try {
      await callAPI("delete", { sheet, id, idField });
      fetchData();
    } catch (err) {
      alert(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredData = data.filter(item =>
    Object.values(item).some(val =>
      String(val).toLowerCase().includes(search.toLowerCase())
    )
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
        <h1 className="text-sm font-black uppercase tracking-wider text-slate-700">{title}</h1>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400 w-3 h-3" />
            <input
              type="text"
              placeholder="Cari..."
              className="pl-7 pr-3 py-1.5 text-[11px] border border-slate-200 rounded bg-white focus:ring-1 focus:ring-blue-500 focus:outline-none"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          {canCreate && (
            <button
              onClick={() => handleOpenModal()}
              className="px-3 py-1.5 bg-blue-600 text-white text-[10px] font-bold rounded hover:bg-blue-700 transition flex items-center gap-2"
            >
              <Plus className="w-3 h-3" /> Tambah
            </button>
          )}
        </div>
      </div>

      <div className="bg-white rounded-md border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-100 border-b border-slate-200">
              <tr>
                {fields.filter(f => !f.hideInTable).map(field => (
                  <th key={field.key} className="px-4 py-2 text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                    {field.label}
                  </th>
                ))}
                <th className="px-4 py-2 text-[10px] font-bold text-slate-500 uppercase tracking-wider text-right">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-[11px]">
              {loading && data.length === 0 ? (
                <tr>
                  <td colSpan={100} className="px-4 py-8 text-center uppercase font-bold text-slate-400 text-[10px]">
                    Memuat Data...
                  </td>
                </tr>
              ) : filteredData.length === 0 ? (
                <tr>
                  <td colSpan={100} className="px-4 py-8 text-center text-slate-400">
                    Tidak ada data ditemukan
                  </td>
                </tr>
              ) : (
                filteredData.map((item) => (
                  <tr key={item[idField]} className="hover:bg-slate-50 transition border-b border-slate-50">
                    {fields.filter(f => !f.hideInTable).map(field => (
                      <td key={field.key} className="px-4 py-2 text-slate-700 font-medium">
                        {field.type === "date" && item[field.key]
                          ? format(new Date(item[field.key]), "dd/MM/yy")
                          : field.enumType
                            ? <span className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full text-[9px] font-bold uppercase">
                                {enums.find(e => e.enum_type === field.enumType && e.value === item[field.key])?.label || item[field.key]}
                              </span>
                            : String(item[field.key] ?? "-")}
                      </td>
                    ))}
                    <td className="px-4 py-1 text-right">
                      <div className="flex items-center justify-end gap-1">
                        {customActions && customActions(item)}
                        {canUpdate && (
                          <button
                            onClick={() => handleOpenModal(item)}
                            className="p-1 text-slate-400 hover:text-blue-600"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {canDelete && (
                          <button
                            onClick={() => handleDelete(item[idField])}
                            className="p-1 text-slate-400 hover:text-red-600"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-start sm:justify-center p-4 overflow-y-auto bg-slate-900/40 backdrop-blur-sm">
          <div className="absolute inset-0 z-[-1]" onClick={() => setIsModalOpen(false)} />
          <div className="relative bg-white rounded-xl shadow-2xl w-full max-w-lg my-8 animate-in fade-in zoom-in duration-200 border border-slate-200 flex flex-col max-h-[90vh]">
            <div className="px-4 py-3 bg-slate-900 text-white flex items-center justify-between shrink-0 rounded-t-xl">
              <h2 className="text-[10px] font-black uppercase tracking-widest">
                {editingItem ? `Ubah ${title}` : `Tambah ${title}`}
              </h2>
              <button onClick={() => setIsModalOpen(false)} className="p-1 hover:bg-slate-800 rounded-full transition text-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSave} className="p-5 space-y-4 overflow-y-auto flex-1">
              {fields.map(field => (
                <div key={field.key} className="space-y-1">
                  <label className="block text-[9px] font-black text-slate-500 uppercase tracking-wider">
                    {field.label} {field.required && <span className="text-red-500">*</span>}
                  </label>
                  {field.type === "select" ? (
                    <select
                      className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded bg-slate-50 focus:ring-1 focus:ring-blue-500 outline-none"
                      value={formData[field.key] || ""}
                      onChange={(e) => setFormData({ ...formData, [field.key]: e.target.value })}
                      required={field.required}
                      disabled={field.readOnly}
                    >
                      <option value="">Pilih {field.label}</option>
                      {enums
                        .filter(e => e.enum_type === field.enumType)
                        .map(e => (
                          <option key={e.value} value={e.value}>
                            {e.label}
                          </option>
                        ))}
                    </select>
                  ) : field.type === "textarea" ? (
                    <textarea
                      className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded bg-slate-50 focus:ring-1 focus:ring-blue-500 outline-none"
                      rows={3}
                      value={formData[field.key] || ""}
                      onChange={(e) => setFormData({ ...formData, [field.key]: e.target.value })}
                      required={field.required}
                      disabled={field.readOnly}
                    />
                  ) : (
                    <input
                      type={field.type || "text"}
                      className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded bg-slate-50 focus:ring-1 focus:ring-blue-500 outline-none font-sans"
                      value={formData[field.key] || ""}
                      onChange={(e) => setFormData({ ...formData, [field.key]: e.target.value })}
                      required={field.required}
                      disabled={field.readOnly}
                    />
                  )}
                </div>
              ))}
              <div className="flex gap-2 pt-4 border-t border-slate-50 sticky bottom-0 bg-white -mx-5 -mb-5 p-5">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 px-4 py-2 text-[10px] font-bold border border-slate-200 rounded uppercase text-slate-500 hover:bg-slate-50 transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="flex-1 px-4 py-2 bg-blue-600 text-white text-[10px] font-black uppercase rounded hover:bg-blue-700 transition flex items-center justify-center gap-2"
                >
                  {loading && <Loader2 className="w-3 h-3 animate-spin" />}
                  {editingItem ? "Update" : "Simpan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
