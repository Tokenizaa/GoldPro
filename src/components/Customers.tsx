/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  User, 
  Search, 
  MapPin, 
  Smartphone, 
  Coins, 
  FileText,
  Trash2,
  Calendar,
  CheckCircle,
  Paperclip
} from "lucide-react";
import { Lead, Purchase } from "../types";

interface CustomersProps {
  leads: Lead[];
  purchases: Purchase[];
}

export default function Customers({ leads, purchases }: CustomersProps) {
  const [searchTerm, setSearchTerm] = useState("");

  // Customers are consolidated from the leads array
  const filteredCustomers = leads.filter((customer) => {
    const name = customer.name || "";
    const phone = customer.phone || "";
    const city = customer.city || "";
    const cpf = customer.cpf || "";
    return name.toLowerCase().includes(searchTerm.toLowerCase()) || 
           phone.includes(searchTerm) || 
           (city && city.toLowerCase().includes(searchTerm.toLowerCase())) ||
           (cpf && cpf.includes(searchTerm));
  });

  return (
    <div className="space-y-6 animate-fade-in text-xs text-slate-800 dark:text-slate-200">
      
      {/* Top Search Filter and total customer counters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] shadow-xs">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-2.5 text-slate-400" size={16} />
          <input 
            type="text"
            placeholder="Buscar clientes por CPF, nome, localidade ou telefone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 focus:outline-hidden text-slate-800 dark:text-slate-100 font-semibold"
          />
        </div>

        <div className="flex gap-4">
          <div className="text-right">
            <span className="text-[10px] text-slate-400 block uppercase font-bold">Diretório de Clientes</span>
            <span className="text-sm font-extrabold font-mono text-slate-900 dark:text-white">
              {leads.length} Cadastrados
            </span>
          </div>
        </div>
      </div>

      {/* Grid consolidated customer lists layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredCustomers.length === 0 ? (
          <div className="col-span-full text-center py-12 text-slate-400 italic bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl">
            Nenhum cliente cadastrado ou localizado com estes filtros.
          </div>
        ) : (
          filteredCustomers.map((cust) => {
            // Count purchases closed for this customer
            const customerPurchases = purchases.filter(p => p.leadId === cust.id || p.customerCpf === cust.cpf);
            const totalPaidValue = customerPurchases.reduce((sum, p) => sum + p.totalPaid, 0);

            return (
              <div 
                key={cust.id} 
                className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] hover:border-amber-500/50 shadow-xs flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400 font-bold uppercase">
                      {cust.name.charAt(0)}
                    </div>
                    <div>
                      <h4 className="font-extrabold text-slate-800 dark:text-white text-xs tracking-tight truncate max-w-[170px]">{cust.name}</h4>
                      <span className="text-[9px] text-slate-400 font-mono block">CPF: {cust.cpf || "Não informado"}</span>
                    </div>
                  </div>

                  <div className="space-y-1.5 pt-2 text-[11px] text-slate-600 dark:text-slate-400">
                    <div className="flex items-center gap-1.5">
                      <Smartphone size={12} className="text-slate-400" />
                      <span className="font-mono">{cust.phone || cust.whatsapp}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <MapPin size={12} className="text-slate-400" />
                      <span>{cust.city ? `${cust.city} (${cust.state})` : "Localização pendente"}</span>
                    </div>
                  </div>

                  {/* Summary of acquisitions logs */}
                  <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900 grid grid-cols-2 gap-2 text-center text-[10px]">
                    <div>
                      <span className="text-slate-400 block font-bold uppercase text-[9px]">Lotes Vendidos</span>
                      <span className="font-mono font-bold text-slate-800 dark:text-slate-100 mt-0.5 block">{customerPurchases.length} lotes</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block font-bold uppercase text-[9px]">Total Recebido</span>
                      <span className="font-mono font-black text-amber-500 mt-0.5 block">
                        R$ {totalPaidValue.toLocaleString("pt-BR", { maximumFractionDigits: 0 })}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="border-t border-slate-100 dark:border-slate-800/80 pt-3 mt-4 flex items-center justify-between text-[9px] text-slate-400 font-mono">
                  <span className="flex items-center gap-1">
                    <Calendar size={10} />
                    <span>Desde: {new Date(cust.createdAt).toLocaleDateString("pt-BR")}</span>
                  </span>
                  <span className="bg-slate-100 dark:bg-slate-800 text-slate-500 text-[8px] font-bold px-1.5 py-0.5 rounded uppercase">
                    Origem: {cust.source}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>

    </div>
  );
}
