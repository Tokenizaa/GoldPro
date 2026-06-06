/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  DollarSign, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Plus, 
  Search, 
  TrendingUp, 
  CheckCircle,
  TrendingDown,
  Percent,
  Calendar,
  Layers,
  X
} from "lucide-react";
import { FinancialEntry } from "../types";

interface FinanceProps {
  entries: FinancialEntry[];
  onAddEntry: (entryData: any) => Promise<any>;
  showToast?: (message: string, type?: "success" | "error" | "info") => void;
}

export default function Finance({ entries, onAddEntry, showToast }: FinanceProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("All");
  const [showAddModal, setShowAddModal] = useState(false);

  // New entry form state
  const [form, setForm] = useState({
    description: "",
    amount: "",
    type: "Receita" as "Receita" | "Despesa" | "Compra",
    category: "Outros",
    paymentMethod: "PIX"
  });

  const filteredEntries = entries.filter((e) => {
    const description = e.description || "";
    const category = e.category || "";
    const matchesSearch = description.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = typeFilter === "All" || e.type === typeFilter;
    return matchesSearch && matchesType;
  });

  const totalRevenue = entries.filter(e => e.type === "Receita").reduce((sum, e) => sum + e.amount, 0);
  const totalExpenses = entries.filter(e => ["Despesa", "Compra"].includes(e.type)).reduce((sum, e) => sum + e.amount, 0);
  const totalNet = totalRevenue - totalExpenses;

  const handleCreateEntrySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const amt = Number(form.amount);
    if (!form.description || isNaN(amt) || amt <= 0) {
      if (showToast) showToast("Por favor insira especificações válidas.", "error");
      else alert("Por favor insira especificações válidas.");
      return;
    }

    await onAddEntry({
      ...form,
      amount: amt
    });

    setForm({
      description: "",
      amount: "",
      type: "Receita",
      category: "Outros",
      paymentMethod: "PIX"
    });
    setShowAddModal(false);
  };

  return (
    <div className="space-y-6 animate-fade-in text-xs text-slate-800 dark:text-slate-200">
      
      {/* Financial overview KPIs row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Total Revenues */}
        <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] shadow-xs relative overflow-hidden flex items-center justify-between">
          <div>
            <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-widest">Receitas de Fundição / Revenda</span>
            <h4 className="text-xl font-extrabold tracking-tight font-mono text-emerald-500 mt-1">
              R$ {totalRevenue.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
            </h4>
            <span className="text-[9px] text-slate-400 mt-0.5 block">Venda final de lotes .999</span>
          </div>
          <div className="p-3 bg-emerald-500/10 text-emerald-500 rounded-xl">
            <ArrowUpRight size={18} />
          </div>
        </div>

        {/* Total Expenses */}
        <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] shadow-xs relative overflow-hidden flex items-center justify-between">
          <div>
            <span className="text-[10px] text-slate-400 block uppercase font-bold tracking-widest">Aportes p/ Compra Joias</span>
            <h4 className="text-xl font-extrabold tracking-tight font-mono text-red-500/80 mt-1">
              R$ {totalExpenses.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
            </h4>
            <span className="text-[9px] text-slate-400 mt-0.5 block">Despesas e pagamentos efetuados</span>
          </div>
          <div className="p-3 bg-red-500/10 text-red-500 rounded-xl">
            <ArrowDownLeft size={18} />
          </div>
        </div>

        {/* Net cash flow active */}
        <div className="p-5 rounded-2xl border border-emerald-500/25 bg-emerald-500/5 shadow-xs relative overflow-hidden flex items-center justify-between">
          <div>
            <span className="text-[10px] text-emerald-500 block uppercase font-bold tracking-widest">Saldo Líquido em Caixa</span>
            <h4 className="text-xl font-black tracking-tight font-mono text-emerald-400 mt-1">
              R$ {totalNet.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
            </h4>
            <span className="text-[9px] text-slate-400 mt-0.5 block">Lucro Real Corrente</span>
          </div>
          <div className="p-3 bg-emerald-500/20 text-emerald-400 rounded-xl">
            <DollarSign size={18} />
          </div>
        </div>

      </div>

      {/* Control Filter row and entry creation */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] shadow-xs">
        <div className="flex flex-1 flex-wrap gap-2 max-w-xl">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-2.5 text-slate-400" size={16} />
            <input 
              type="text"
              placeholder="Buscar histórico por lançamentos ou categoria..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 focus:outline-hidden text-slate-800 dark:text-slate-100 font-semibold"
            />
          </div>

          <div className="relative">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="appearance-none pl-4 pr-8 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 focus:outline-hidden font-bold text-slate-700 dark:text-slate-300"
            >
              <option value="All">Todas Transações</option>
              <option value="Receita">Reclamações / Receitas</option>
              <option value="Despesa">Despesas Administrativas</option>
              <option value="Compra">Compras de Joias</option>
            </select>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2 bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white rounded-xl text-xs font-bold leading-none flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Plus size={16} />
          <span>Lançar Transação Caixa</span>
        </button>
      </div>

      {/* Table chronologic grid logs */}
      <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] shadow-xs overflow-x-auto select-none">
        <table className="w-full text-left border-collapse min-w-[600px] text-xs">
          <thead>
            <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 font-bold uppercase text-[10px]">
              <th className="py-2.5 px-3">Data Lançamento</th>
              <th className="py-2.5">Descrição</th>
              <th className="py-2.5">Categoria</th>
              <th className="py-2.5">Método Pago</th>
              <th className="py-2.5 text-right px-3">Valor Nominal</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {filteredEntries.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-8 text-center text-slate-400 italic">Nenhum lançamento contábil no período.</td>
              </tr>
            ) : (
              filteredEntries.map((ent) => (
                <tr key={ent.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/10">
                  <td className="py-3 px-3 font-mono text-slate-500">
                    {new Date(ent.createdAt).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" })}
                  </td>
                  <td className="py-3 text-slate-800 dark:text-slate-200">
                    <span className="font-extrabold block">{ent.description}</span>
                    <span className="text-[10px] text-slate-400 block">ID: {ent.id}</span>
                  </td>
                  <td className="py-3 font-semibold text-slate-400">{ent.category}</td>
                  <td className="py-3 font-mono font-bold text-[10px]">{ent.paymentMethod}</td>
                  <td className={`py-3 text-right px-3 font-bold font-mono text-md ${ent.type === "Receita" ? "text-emerald-500" : "text-red-500/80"}`}>
                    {ent.type === "Receita" ? "+" : "-"} R$ {ent.amount.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* CREATE FINANCIAL ENTRY MODAL */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-xs animate-fade-in">
          <div className="bg-white dark:bg-[#0f172a] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl relative w-full max-w-md overflow-hidden text-xs text-slate-800 dark:text-slate-200">
            
            <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-900/30">
              <h3 className="font-extrabold tracking-tight text-slate-900 dark:text-white uppercase text-xs">Novo Lançamento Financeiro Manual</h3>
              <button onClick={() => setShowAddModal(false)} className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateEntrySubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-[9px] uppercase font-bold text-slate-400 mb-1">Tipo de Lançamento *</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, type: "Receita", category: "Venda Ouro" })}
                    className={`p-2 rounded-lg border font-bold text-center ${form.type === "Receita" ? "border-emerald-500 bg-emerald-500/10 text-emerald-500" : "border-slate-200 dark:border-slate-800 text-slate-400"}`}
                  >
                    Receita (Entrada)
                  </button>
                  <button
                    type="button"
                    onClick={() => setForm({ ...form, type: "Despesa", category: "Escritório" })}
                    className={`p-2 rounded-lg border font-bold text-center ${form.type === "Despesa" ? "border-red-500 bg-red-500/10 text-red-500" : "border-slate-200 dark:border-slate-800 text-slate-400"}`}
                  >
                    Despesa (Saída)
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-[9px] uppercase font-bold text-slate-400 mb-1">Descrição do Lançamento *</label>
                <input
                  type="text"
                  required
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Ex: Aquisição de insumos de refino de ácido nítrico"
                  className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-xl focus:outline-hidden font-semibold text-slate-800 dark:text-slate-100"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[9px] uppercase font-bold text-slate-400 mb-1">Valor Bruto (R$) *</label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={form.amount}
                    onChange={(e) => setForm({ ...form, amount: e.target.value })}
                    placeholder="Ex: 1450.00"
                    className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-xl focus:outline-hidden font-mono font-bold text-slate-800 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-[9px] uppercase font-bold text-slate-400 mb-1">Categoria</label>
                  <input
                    type="text"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    placeholder="Ex: Refino, Escritório"
                    className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-xl focus:outline-hidden font-semibold text-slate-800 dark:text-slate-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[9px] uppercase font-bold text-slate-400 mb-1">Forma de Liquidação</label>
                <select
                  value={form.paymentMethod}
                  onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
                  className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-xl focus:outline-hidden font-semibold text-slate-800 dark:text-slate-100"
                >
                  <option value="PIX">PIX Corporativo</option>
                  <option value="TED">Transferência TED</option>
                  <option value="Dinheiro">Dinheiro Espécie</option>
                  <option value="Compromisso">Compromisso Futuro</option>
                </select>
              </div>

              <div className="border-t border-slate-100 dark:border-slate-800 pt-4 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-800 rounded-xl font-bold hover:bg-slate-50 hover:text-slate-950 transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-xl"
                >
                  Lançar Caixa
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
