/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  Settings as SettingsIcon, 
  Percent, 
  ShieldCheck, 
  Users, 
  Coins, 
  CheckCircle,
  Database,
  Building
} from "lucide-react";
import { SystemSettings, UserProfile } from "../types";

interface SettingsProps {
  settings: SystemSettings;
  profiles: UserProfile[];
  onUpdateSettings: (newSettings: Partial<SystemSettings>) => Promise<any>;
  showToast?: (message: string, type?: "success" | "error" | "info") => void;
}

export default function Settings({ settings, profiles, onUpdateSettings, showToast }: SettingsProps) {
  // Local state for settings form
  const [formData, setFormData] = useState({
    goldBaselinePrice24K: settings.goldBaselinePrice24K || 401.50,
    idealMarginPct: settings.idealMarginPct || 25,
    minMarginPct: settings.minMarginPct || 15,
    maxMarginPct: settings.maxMarginPct || 40,
    operationalFeePct: settings.operationalFeePct || 4.5,
    whatsappGreetingTemplate: settings.whatsappGreetingTemplate || "Olá {cliente}, recebemos seu interesse...",
    receiptObservationDisclaimer: settings.receiptObservationDisclaimer || "Este recibo comprova a alienação consensual de metais..."
  });

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    await onUpdateSettings(formData);
    if (showToast) showToast("Configurações operacionais gravadas com sucesso!");
    else alert("Configurações operacionais da mesa de ouro gravadas com sucesso!");
  };

  return (
    <div className="space-y-6 animate-fade-in text-xs text-slate-800 dark:text-slate-200">
      
      {/* 2-Column Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Settings Form Column */}
        <form onSubmit={handleSaveSettings} className="lg:col-span-2 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <div className="p-2 rounded-lg bg-amber-500/10 text-amber-500">
              <SettingsIcon size={18} />
            </div>
            <div>
              <h3 className="text-md font-bold text-slate-900 dark:text-slate-100">Parâmetros Operacionais da Mesa</h3>
              <p className="text-[11px] text-slate-400">Determine margens limites para proteger o lucro líquido corporativo.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Preço Baseline Ouro 24K de Ref. (R$/g)</label>
              <input
                type="number"
                step="0.01"
                value={formData.goldBaselinePrice24K}
                onChange={(e) => setFormData({ ...formData, goldBaselinePrice24K: Number(e.target.value) })}
                className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-xl focus:outline-hidden font-mono font-bold text-slate-800 dark:text-slate-100"
              />
            </div>

            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Desconto Operacional Padrão (%)</label>
              <input
                type="number"
                step="0.1"
                value={formData.operationalFeePct}
                onChange={(e) => setFormData({ ...formData, operationalFeePct: Number(e.target.value) })}
                className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-xl focus:outline-hidden font-mono font-bold text-slate-800 dark:text-slate-100"
              />
            </div>
          </div>

          {/* Margins Limit boundaries */}
          <div className="p-4 rounded-xl border border-slate-100 dark:border-slate-800/80 bg-slate-50/50 dark:bg-slate-900/10 space-y-3">
            <span className="text-[10px] uppercase font-extrabold text-slate-400 tracking-wide block">Regras de Margem Comercial (ROI)</span>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="block text-[9px] uppercase font-bold text-slate-500 mb-1">Margem Mínima Permissível (%)</label>
                <input
                  type="number"
                  value={formData.minMarginPct}
                  onChange={(e) => setFormData({ ...formData, minMarginPct: Number(e.target.value) })}
                  className="w-full p-2 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-lg font-mono font-bold font-semibold text-slate-800 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-[9px] uppercase font-bold text-slate-500 mb-1">Margem Ideal Alvo (%)</label>
                <input
                  type="number"
                  value={formData.idealMarginPct}
                  onChange={(e) => setFormData({ ...formData, idealMarginPct: Number(e.target.value) })}
                  className="w-full p-2 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-lg font-mono font-bold font-semibold text-slate-800 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-[9px] uppercase font-bold text-slate-500 mb-1">Margem Máxima Permissível (%)</label>
                <input
                  type="number"
                  value={formData.maxMarginPct}
                  onChange={(e) => setFormData({ ...formData, maxMarginPct: Number(e.target.value) })}
                  className="w-full p-2 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-lg font-mono font-bold font-semibold text-slate-800 dark:text-slate-100"
                />
              </div>
            </div>
          </div>

          {/* Disclaimer Text area */}
          <div>
            <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Observações Padrão p/ Contratos e Recibos</label>
            <textarea
              value={formData.receiptObservationDisclaimer}
              onChange={(e) => setFormData({ ...formData, receiptObservationDisclaimer: e.target.value })}
              className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-xl focus:outline-hidden font-semibold text-slate-800 dark:text-slate-100"
              rows={3}
            />
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              className="px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-xl"
            >
              Gravar Parâmetros
            </button>
          </div>
        </form>

        {/* Profiles Directories List Sidebar */}
        <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] shadow-xs space-y-4">
          <div className="flex items-center gap-1.5 text-slate-900 dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 pb-3">
            <Users size={16} className="text-slate-400" />
            <h3 className="text-xs font-bold uppercase tracking-widest leading-none">Agentes da Mesa Ativa</h3>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800/80 max-h-96 overflow-y-auto">
            {profiles.map((profile) => (
              <div key={profile.id} className="py-3 flex items-center gap-3 text-xs justify-between">
                <div className="flex items-center gap-2.5 min-w-0">
                  <img src={profile.avatarUrl} alt="" className="w-8 h-8 rounded-full object-cover shrink-0" />
                  <div className="min-w-0">
                    <span className="font-extrabold text-slate-800 dark:text-slate-200 block truncate">{profile.name}</span>
                    <span className="text-[10px] text-slate-400 block truncate">{profile.email}</span>
                  </div>
                </div>

                <span className="bg-slate-100 dark:bg-slate-800 text-slate-500 text-[8px] font-bold px-2 py-0.5 rounded uppercase font-mono shrink-0">
                  {profile.role}
                </span>
              </div>
            ))}
          </div>

          <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900 text-slate-400 text-[10px] flex items-start gap-1 p-2 leading-relaxed font-semibold">
            <Building size={14} className="shrink-0 text-slate-400 mt-0.5" />
            <span>As permissões de cada perfil (Master, Comprador, Avaliador) herdam visões restritas no menu de transação respectivo.</span>
          </div>
        </div>

      </div>

    </div>
  );
}
