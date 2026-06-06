/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  ShieldAlert, 
  Search, 
  Clock, 
  Terminal, 
  User, 
  Network
} from "lucide-react";
import { AuditLog } from "../types";

interface AuditProps {
  logs: AuditLog[];
}

export default function Audit({ logs }: AuditProps) {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredLogs = logs.filter((log) => {
    const action = log.action || "";
    const userName = log.userName || "";
    const details = log.details || "";
    return action.toLowerCase().includes(searchTerm.toLowerCase()) || 
           userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
           (details && details.toLowerCase().includes(searchTerm.toLowerCase()));
  });

  return (
    <div className="space-y-6 animate-fade-in text-xs text-slate-800 dark:text-slate-200">
      
      {/* Top section information header */}
      <div className="flex justify-between items-center p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] shadow-xs">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-red-400/10 text-red-400">
            <ShieldAlert size={18} />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-none">Dossiê e Registro de Auditoria de Segurança</h3>
            <p className="text-[11px] text-slate-400 mt-1">Histórico completo e imutável de todas as transações, acessos, e alterações de cotação.</p>
          </div>
        </div>
      </div>

      {/* Search filters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] shadow-xs">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-2.5 text-slate-400" size={16} />
          <input 
            type="text"
            placeholder="Filtrar logs por operador, IP, ou ação descritiva..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 focus:outline-hidden text-slate-800 dark:text-slate-100 font-semibold"
          />
        </div>
      </div>

      {/* Audit Log timeline list */}
      <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] shadow-xs overflow-x-auto select-none font-mono">
        <table className="w-full text-left border-collapse min-w-[650px] text-[11px]">
          <thead>
            <tr className="border-b border-slate-100 dark:border-slate-800 text-slate-400 font-bold uppercase text-[9px]">
              <th className="py-2.5 px-3">Carimbo de Data/Hora</th>
              <th className="py-2.5">Operador Responsável</th>
              <th className="py-2.5">Ação Efetuada</th>
              <th className="py-2.5">Perfil Alocado</th>
              <th className="py-2.5">IP Origem</th>
              <th className="py-2.5 px-3">Efeito / Detalhe</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 leading-normal">
            {filteredLogs.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-slate-400 italic">Nenhum evento registrado com as palavras buscadoras.</td>
              </tr>
            ) : (
              filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/10">
                  <td className="py-3 px-3 text-slate-400 w-36 whitespace-nowrap">
                    {new Date(log.createdAt).toLocaleString("pt-BR")}
                  </td>
                  <td className="py-3 font-bold text-slate-700 dark:text-slate-300">
                    {log.userName}
                  </td>
                  <td className="py-3 text-amber-500 font-bold">
                    {log.action}
                  </td>
                  <td className="py-3">
                    <span className="text-[9px] bg-slate-100 dark:bg-slate-800 text-slate-400 px-1.5 py-0.5 rounded font-bold uppercase">
                      {log.userRole}
                    </span>
                  </td>
                  <td className="py-3 text-slate-400 w-24">
                    {log.ip || "127.0.0.1"}
                  </td>
                  <td className="py-3 px-3 italic text-slate-500 truncate max-w-xs" title={log.details || ""}>
                    {log.details || "--"}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

    </div>
  );
}
