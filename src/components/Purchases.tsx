/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  FileText, 
  Printer, 
  Search, 
  Coins, 
  CheckCircle, 
  Eye, 
  Clock, 
  Download,
  Calendar,
  DollarSign,
  User,
  X
} from "lucide-react";
import { Purchase, Lead } from "../types";

interface PurchasesProps {
  purchases: Purchase[];
  leads: Lead[];
}

export default function Purchases({ purchases, leads }: PurchasesProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedContract, setSelectedContract] = useState<Purchase | null>(null);

  const filteredPurchases = purchases.filter((p) => {
    const customerName = p.customerName || "";
    const customerCpf = p.customerCpf || "";
    const purchaseId = p.id || "";
    return customerName.toLowerCase().includes(searchTerm.toLowerCase()) || 
           customerCpf.includes(searchTerm) || 
           purchaseId.includes(searchTerm);
  });

  const activeLead = selectedContract ? leads.find(l => l.id === selectedContract.leadId) : null;

  return (
    <div className="space-y-6 animate-fade-in text-xs text-slate-800 dark:text-slate-200">
      
      {/* Search Filter and Counters */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] shadow-xs">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-2.5 text-slate-400" size={16} />
          <input 
            type="text"
            placeholder="Buscar compras por CPF, cliente ou ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 focus:outline-hidden text-slate-800 dark:text-slate-100 font-semibold"
          />
        </div>

        <div className="flex gap-4">
          <div className="text-right">
            <span className="text-[10px] text-slate-400 block uppercase font-bold">Investido Acumulado</span>
            <span className="text-sm font-extrabold font-mono text-slate-900 dark:text-white">
              R$ {purchases.reduce((sum, p) => sum + p.totalPaid, 0).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
            </span>
          </div>
          <div className="border-l border-slate-200 dark:border-slate-800 pl-4 text-right">
            <span className="text-[10px] text-slate-400 block uppercase font-bold">Contratos Ativos</span>
            <span className="text-sm font-extrabold font-mono text-slate-900 dark:text-white">
              {purchases.length} fechados
            </span>
          </div>
        </div>
      </div>

      {/* Grid Purchases list */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredPurchases.length === 0 ? (
          <div className="col-span-full text-center py-12 text-slate-400 italic bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl">
            Nenhum contrato ou compra localizada.
          </div>
        ) : (
          filteredPurchases.map((pur) => (
            <div 
              key={pur.id} 
              className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] hover:border-amber-500/50 shadow-xs relative flex flex-col justify-between"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[9px] text-slate-400 font-bold uppercase">{pur.id}</span>
                  <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 rounded font-bold text-[9px]">
                    {pur.status}
                  </span>
                </div>

                <div>
                  <h4 className="font-extrabold text-slate-800 dark:text-white text-md tracking-tight truncate">{pur.customerName}</h4>
                  <p className="text-[10px] text-slate-400 font-mono">CPF: {pur.customerCpf}</p>
                </div>

                <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-lg space-y-1">
                  <span className="text-[9px] text-slate-400 font-bold uppercase block">Descritivo das Joias</span>
                  <p className="font-semibold text-slate-800 dark:text-slate-200 truncate">{pur.itemsSummary}</p>
                </div>

                <div className="flex justify-between items-baseline pt-1">
                  <div>
                    <span className="text-[9px] text-slate-400 block uppercase font-bold">Valor Pago (PIX/TED)</span>
                    <span className="text-md font-extrabold font-mono text-amber-500">
                      R$ {pur.totalPaid.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono">
                    {new Date(pur.createdAt).toLocaleDateString("pt-BR")}
                  </span>
                </div>
              </div>

              <div className="border-t border-slate-100 dark:border-slate-800/80 pt-3 mt-4 flex items-center justify-between text-[11px] font-semibold text-slate-500">
                <span className="flex items-center gap-1">
                  <User size={12} className="text-slate-400" />
                  <span className="truncate max-w-[120px]">{pur.responsibleName}</span>
                </span>
                
                <button
                  type="button"
                  onClick={() => setSelectedContract(pur)}
                  className="px-2.5 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-amber-500 hover:text-slate-950 rounded-lg text-slate-700 dark:text-slate-300 font-bold transition flex items-center gap-1 shrink-0"
                >
                  <FileText size={12} />
                  <span>Gerar Contrato</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* COMPREHENSIVE CONTRACT MODAL RECEIPT */}
      {selectedContract && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-xs animate-fade-in">
          <div className="bg-white dark:bg-[#0f172a] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl relative w-full max-w-3xl overflow-hidden leading-relaxed">
            
            {/* Header controls */}
            <div className="p-4 border-b border-sidebar border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-900/30">
              <h3 className="font-extrabold tracking-tight text-slate-900 dark:text-white uppercase text-xs flex items-center gap-1">
                <FileText size={14} className="text-amber-500" />
                <span>Contrato Formal de Outorga de Joias e Metais</span>
              </h3>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white rounded-lg font-bold flex items-center gap-1"
                >
                  <Printer size={12} />
                  <span>Imprimir</span>
                </button>
                <button onClick={() => setSelectedContract(null)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800">
                  <X size={16} />
                </button>
              </div>
            </div>

            {/* Contract printable sheets layout */}
            <div className="p-8 max-h-[75vh] overflow-y-auto space-y-4 text-xs font-serif text-slate-800 dark:text-slate-300 print:text-black print:bg-white bg-linear-to-b from-white to-slate-50/50 dark:from-slate-950/20 dark:to-slate-950/40">
              
              {/* Receipt Header details logo mockup */}
              <div className="text-center space-y-1 pb-4 border-b border-slate-200 dark:border-slate-800">
                <h1 className="font-bold text-lg tracking-tight uppercase font-sans text-slate-900 dark:text-white">INSTRUMENTO PARTICULAR DE COMPRA E VENDA DE METAIS PRECIOSOS</h1>
                <p className="text-[10px] text-slate-400 font-sans tracking-wide">Ref. Contrato ID: {selectedContract.id} • Emissão: {new Date(selectedContract.createdAt).toLocaleString("pt-BR")}</p>
              </div>

              {/* Part 1: Parties description */}
              <div className="space-y-2">
                <h3 className="font-sans font-bold text-slate-900 dark:text-white text-xs uppercase tracking-wider mb-2">1. Das Partes Contratantes</h3>
                <p>
                  <strong>COMPRADORA:</strong> GoldCRM Pro S/A, inscrita no CNPJ/MF sob o nº 12.345.678/0001-90, com sede administrativa em São Paulo/SP.
                </p>
                <p>
                  <strong>VENDEDOR(A):</strong> Sr(a). <strong>{selectedContract.customerName}</strong>, inscrito sob o CPF de número <strong>{selectedContract.customerCpf}</strong>, residente e domiciliado na comarca referida no lead {selectedContract.leadId}.
                </p>
              </div>

              {/* Part 2: Object details */}
              <div className="space-y-2">
                <h3 className="font-sans font-bold text-slate-900 dark:text-white text-xs uppercase tracking-wider mb-2">2. Do Objeto e Identificação Comercial</h3>
                <p>
                  O objeto deste contrato é a alienação definitiva das joias e materiais metálicos de refino descritos como:
                </p>
                <div className="p-3 bg-slate-50 dark:bg-slate-900 rounded-lg font-mono text-[11px] leading-relaxed border border-slate-200 dark:border-slate-800/80">
                  {selectedContract.itemsSummary}
                  {activeLead && activeLead.items.map((item, id) => (
                    <div key={item.id} className="mt-1 text-[10px] font-semibold text-slate-500">
                      • Item {id+1}: {item.type} ({item.description}) — {item.weight.toFixed(1)}g e {item.karat} Quilates.
                    </div>
                  ))}
                </div>
              </div>

              {/* Part 3: Pricing payment methods */}
              <div className="space-y-2">
                <h3 className="font-sans font-bold text-slate-900 dark:text-white text-xs uppercase tracking-wider mb-2">3. Do Preço e Quitação Financeira</h3>
                <p>
                  A COMPRADORA outorga e transfere, em favor do VENDEDOR, a título de pagamento integral do lote, a quantia expressa de:
                </p>
                <p className="text-sm font-extrabold text-slate-900 dark:text-white font-sans mt-1 p-2 bg-amber-500/10 border border-amber-500/20 rounded inline-block">
                  R$ {selectedContract.totalPaid.toLocaleString("pt-BR", { minimumFractionDigits: 2 })} ({selectedContract.paymentMethod})
                </p>
                <p className="text-[11px] italic mt-1 text-slate-400">
                  Declara o VENDEDOR plena satisfação, cedendo a posse plena livre de ônus para fins de fundição, refino ou revenda direta.
                </p>
              </div>

              {/* Part 4: Regulatory Term declarations on safe source */}
              <div className="space-y-2 text-[10px] text-slate-400 font-sans leading-normal border-t border-slate-100 dark:border-slate-800 pt-3">
                <p>
                  O(a) Vendedor(a) atesta, sob as penas da lei civil e penal, que as joias dadas em compra e venda são de sua legítima propriedade e posse de origem legal, isentando a GoldCRM Pro S/A de qualquer responsabilidade fiduciária terceirizada anterior.
                </p>
              </div>

              {/* Dual Signature Fields printable */}
              <div className="grid grid-cols-2 gap-8 pt-8 text-center font-sans">
                <div className="space-y-1">
                  <div className="border-b border-slate-300 dark:border-slate-700 h-8" />
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Assinatura do Vendedor</span>
                  <span className="text-[9px] text-slate-400 font-mono block">{selectedContract.customerName}</span>
                </div>
                <div className="space-y-1">
                  <div className="border-b border-slate-300 dark:border-slate-700 h-8" />
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Assinatura p/ Compradora</span>
                  <span className="text-[9px] text-slate-400 font-mono block">{selectedContract.responsibleName}</span>
                </div>
              </div>

            </div>

            {/* Footer informational banner */}
            <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/10 text-center text-slate-400 text-[10px]">
              Documento digitalizado gerado eletronicamente pela GoldCRM Pro, em conformidade com as diretivas de ouro nacional.
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
