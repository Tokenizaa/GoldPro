/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  Briefcase, 
  Search, 
  Coins, 
  Flame, 
  Tag, 
  CheckCircle,
  TrendingUp,
  Boxes,
  Percent,
  Calendar,
  AlertTriangle,
  Scale
} from "lucide-react";
import { InventoryItem } from "../types";

interface InventoryProps {
  inventory: InventoryItem[];
  onUpdateStatus: (id: string, status: InventoryItem["status"]) => Promise<any>;
  showToast?: (message: string, type?: "success" | "error" | "info") => void;
}

export default function Inventory({ inventory, onUpdateStatus, showToast }: InventoryProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("All");

  const filteredInventory = inventory.filter((item) => {
    const description = item.description || "";
    const type = item.type || "";
    const matchesSearch = description.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          type.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === "All" || item.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case "Disponível": return "bg-green-500/10 text-green-500 border-green-500/20";
      case "Fundido": return "bg-amber-500/10 text-amber-500 border-amber-500/20 animate-pulse";
      case "Revendido": return "bg-blue-500/10 text-blue-500 border-blue-500/20";
      case "Baixado": return "bg-slate-500/10 text-slate-500 border-slate-500/20";
      default: return "";
    }
  };

  const handleUpdateStatusTrigger = async (id: string, status: InventoryItem["status"]) => {
    const msg = status === "Fundido" 
      ? "Deseja mover este ouro e fundir em barras oficiais? Esta ação registrará receita com ágio líquido no caixa corporativo." 
      : `Deseja mudar o status deste item para ${status}?`;
    
    if (confirm(msg)) {
      await onUpdateStatus(id, status);
      if (showToast) showToast(`Ouro atualizado para ${status} com sucesso!`);
      else alert(`Ouro atualizado para ${status} com sucesso!`);
    }
  };

  // Metrics
  const totalGramsAvailable = inventory
    .filter(i => i.status === "Disponível")
    .reduce((sum, i) => sum + i.weight, 0);

  const totalAcquisitionCostAvailable = inventory
    .filter(i => i.status === "Disponível")
    .reduce((sum, i) => sum + i.acquisitionCost, 0);

  const meltedGramsCount = inventory
    .filter(i => i.status === "Fundido")
    .reduce((sum, i) => sum + i.weight, 0);

  return (
    <div className="space-y-6 animate-fade-in text-xs text-slate-800 dark:text-slate-200">
      
      {/* Visual Stocks KPI row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] shadow-xs">
          <span className="text-[10px] text-slate-400 block uppercase font-bold">Peso Ativo no Cofre</span>
          <div className="flex items-baseline gap-1.5 mt-1">
            <span className="text-lg font-bold font-mono text-slate-800 dark:text-white">{totalGramsAvailable.toFixed(1)}g</span>
            <span className="text-[10px] text-slate-400 font-bold uppercase">Disponível</span>
          </div>
        </div>

        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] shadow-xs">
          <span className="text-[10px] text-slate-400 block uppercase font-bold">Capital Imobilizado</span>
          <div className="flex items-baseline gap-1.5 mt-1">
            <span className="text-lg font-bold font-mono text-amber-500">
              R$ {totalAcquisitionCostAvailable.toLocaleString("pt-BR", { maximumFractionDigits: 0 })}
            </span>
            <span className="text-[10px] text-slate-400 font-bold uppercase">Custo</span>
          </div>
        </div>

        <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] shadow-xs">
          <span className="text-[10px] text-slate-400 block uppercase font-bold">Ouro Enviado p/ Refino</span>
          <div className="flex items-baseline gap-1.5 mt-1">
            <span className="text-lg font-bold font-mono text-slate-800 dark:text-white">{meltedGramsCount.toFixed(1)}g</span>
            <span className="text-[10px] text-slate-400 font-bold uppercase">Fundido</span>
          </div>
        </div>

        <div className="p-4 rounded-xl border border-amber-500/25 bg-amber-500/5 dark:bg-amber-500/5 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[10px] text-amber-500 block uppercase font-bold">Ágio de Refino Esperado</span>
            <span className="text-md font-extrabold font-mono text-amber-500 block mt-0.5">+35% comercial</span>
          </div>
          <Flame size={20} className="text-amber-500/40" />
        </div>

      </div>

      {/* Control filter bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] shadow-xs">
        <div className="flex flex-1 gap-2 max-w-xl">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 text-slate-400" size={16} />
            <input 
              type="text"
              placeholder="Buscar no cofre por tipo ou lote descritivo..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 focus:outline-hidden text-slate-800 dark:text-slate-100 font-semibold"
            />
          </div>

          <div className="relative">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="appearance-none pl-4 pr-8 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 focus:outline-hidden font-bold select-none text-slate-700 dark:text-slate-300"
            >
              <option value="All">Todos os Status</option>
              <option value="Disponível">Disponível no Cofre</option>
              <option value="Fundido">Fundido / Barra</option>
              <option value="Revendido">Revendido Direto</option>
              <option value="Baixado">Baixado</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table grid layout for inventory pieces representation */}
      <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] shadow-xs overflow-x-auto select-none">
        <table className="w-full text-left border-collapse min-w-[600px] text-xs">
          <thead>
            <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 font-bold uppercase text-[10px]">
              <th className="py-2.5 px-3">Lote / Especificação</th>
              <th className="py-2.5">Quilatagem</th>
              <th className="py-2.5">Peso Aferido</th>
              <th className="py-2.5">Custo Aquisição</th>
              <th className="py-2.5">Status Ativo</th>
              <th className="py-2.5 px-3 text-right">Ação Refinaria</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {filteredInventory.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-slate-400 italic">Nenhum metal pendente no estoque.</td>
              </tr>
            ) : (
              filteredInventory.map((item) => (
                <tr key={item.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/10">
                  <td className="py-3.5 px-3">
                    <span className="font-extrabold text-slate-800 dark:text-slate-200 block">{item.type}</span>
                    <span className="text-[10px] text-slate-400 block truncate max-w-[240px]">{item.description}</span>
                  </td>
                  <td className="py-3.5 font-bold font-mono text-amber-500">{item.karat}K</td>
                  <td className="py-3.5 font-bold font-mono text-slate-700 dark:text-slate-300">
                    {item.weight.toFixed(1)}g <span className="text-[10px] text-slate-400 font-normal">({(item.purity*100).toFixed(0)}% AU)</span>
                  </td>
                  <td className="py-3.5 font-bold font-mono text-slate-700 dark:text-slate-300">
                    R$ {item.acquisitionCost.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                  </td>
                  <td className="py-3.5">
                    <span className={`inline-flex items-center px-2 py-0.5 rounded border text-[9px] font-bold ${getStatusBadgeClass(item.status)}`}>
                      {item.status}
                    </span>
                  </td>
                  <td className="py-3.5 px-3 text-right">
                    {item.status === "Disponível" ? (
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleUpdateStatusTrigger(item.id, "Revendido")}
                          className="px-2.5 py-1.5 p-1 text-[10px] font-extrabold border bg-blue-500/5 hover:bg-blue-500/10 border-blue-500/10 text-blue-500 rounded-lg cursor-pointer transition"
                        >
                          Revender Direto
                        </button>
                        <button
                          type="button"
                          onClick={() => handleUpdateStatusTrigger(item.id, "Fundido")}
                          className="px-2.5 py-1.5 p-1 text-[10px] font-extrabold bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-lg cursor-pointer transition flex items-center gap-1"
                        >
                          <Flame size={12} className="animate-pulse" />
                          <span>Fundir / Refinar</span>
                        </button>
                      </div>
                    ) : (
                      <span className="text-[10px] text-slate-400 font-mono italic">Processado</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Security alert context */}
      <div className="p-4 rounded-xl border border-amber-500/15 bg-amber-500/5 flex items-start gap-2.5 text-amber-500 font-semibold leading-relaxed">
        <AlertTriangle size={15} className="shrink-0 mt-0.5" />
        <div>
          <h4 className="font-bold text-slate-800 dark:text-slate-200">Políticas de Refino e Declaração à ANM</h4>
          <p className="text-[10px] text-slate-400 mt-0.5">Após a fusão, os pesos líquidos de Ouro fino em barra de teor .999 geram automaticamente movimentação financeira líquida correspondente de venda. Esta mesa apoia o compliance da Agência Nacional de Mineração.</p>
        </div>
      </div>

    </div>
  );
}
