/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  Calculator, 
  Sparkles, 
  TrendingUp, 
  DollarSign, 
  Scale, 
  Trash2,
  Copy,
  ChevronDown,
  Clock,
  ExternalLink,
  MessageSquare,
  AlertCircle
} from "lucide-react";
import { Lead, JewelryItem, GoldQuote, Evaluation, SystemSettings } from "../types";
import { ApiService } from "../services/api";

interface EvaluatorProps {
  leads: Lead[];
  quotes: GoldQuote[];
  settings: SystemSettings;
  onAddQuote: (val24K: number) => Promise<any>;
  onEvaluate: (evaluationData: any) => Promise<any>;
  showToast?: (message: string, type?: "success" | "error" | "info") => void;
}

export default function Evaluator({ 
  leads, 
  quotes, 
  settings, 
  onAddQuote, 
  onEvaluate,
  showToast
}: EvaluatorProps) {
  // Selector active context
  const [selectedLeadId, setSelectedLeadId] = useState("");
  const [selectedItemId, setSelectedItemId] = useState("");
  
  // Evaluation formulation inputs
  const [weight, setWeight] = useState(15.0);
  const [karat, setKarat] = useState(18);
  const [goldQuote, setGoldQuote] = useState(settings.goldBaselinePrice24K || 401.50);
  const [marginPct, setMarginPct] = useState(settings.idealMarginPct || 25);
  const [operationalFee, setOperationalFee] = useState(settings.operationalFeePct || 4.5);
  const [notes, setNotes] = useState("");

  // AI suggest states
  const [aiLoading, setAiLoading] = useState(false);
  const [aiResponse, setAiResponse] = useState<string | null>(null);

  // Manual cotação addition
  const [newBaselineQuote, setNewBaselineQuote] = useState("");

  // Map purity from Karat
  const getPurity = (k: number) => {
    switch (k) {
      case 24: return 0.999;
      case 22: return 0.916;
      case 18: return 0.750;
      case 14: return 0.583;
      case 10: return 0.416;
      default: return 0.750;
    }
  };

  const purity = getPurity(karat);

  // Dynamic Calculator formulas
  const rawMetalVal = weight * purity * goldQuote;
  const netMetalVal = rawMetalVal * (1 - (operationalFee / 100));

  const minOffer = netMetalVal * (1 - (settings.maxMarginPct / 100)); // larger margins = smaller payout
  const recommendedOffer = netMetalVal * (1 - (marginPct / 100));     // selected target margin
  const maxOffer = netMetalVal * (1 - (settings.minMarginPct / 100)); // smaller margins = larger payout

  const [customFinalOffer, setCustomFinalOffer] = useState(recommendedOffer);

  // Sync custom final offer on input shifts
  useEffect(() => {
    setCustomFinalOffer(Number(recommendedOffer.toFixed(2)));
  }, [recommendedOffer]);

  // Load pieces when select lead transforms
  const activeLead = leads.find(l => l.id === selectedLeadId);
  const activeItems = activeLead?.items || [];

  useEffect(() => {
    if (activeItems.length > 0) {
      const item = activeItems[0];
      setSelectedItemId(item.id);
      setWeight(item.weight);
      setKarat(item.karat);
    } else {
      setSelectedItemId("");
    }
    setAiResponse(null);
  }, [selectedLeadId]);

  const handleActiveItemChange = (itemId: string) => {
    setSelectedItemId(itemId);
    const item = activeItems.find(i => i.id === itemId);
    if (item) {
      setWeight(item.weight);
      setKarat(item.karat);
    }
    setAiResponse(null);
  };

  const handleCreateNewQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number(newBaselineQuote);
    if (!val || isNaN(val)) return;
    await onAddQuote(val);
    setGoldQuote(val);
    setNewBaselineQuote("");
  };

  const triggerAISuggestions = async () => {
    setAiLoading(true);
    setAiResponse(null);
    try {
      const desc = activeItems.find(i => i.id === selectedItemId)?.description || "Joia avulsa";
      const data = await ApiService.requestAIEvaluation({
        itemDescription: desc,
        weight: Number(weight),
        karat: Number(karat),
        currentQuote: Number(goldQuote)
      });
      setAiResponse(data.suggestion);
    } catch (err: any) {
      if (showToast) showToast("Não foi possível carregar as estimativas do Gemini: " + err.message, "error");
      else alert("Não foi possível carregar a sugestão de IA. " + err.message);
    } finally {
      setAiLoading(false);
    }
  };

  const handleSaveEvaluationForm = async () => {
    if (!selectedLeadId || !selectedItemId) {
      if (showToast) showToast("Selecione um cliente e uma peça de ouro para avaliar.", "error");
      else alert("Por favor selecione um lead e respectivo item prioritário.");
      return;
    }
    await onEvaluate({
      leadId: selectedLeadId,
      itemId: selectedItemId,
      weight,
      karat,
      goldQuoteUsed: goldQuote,
      marginPctUsed: marginPct,
      operationalFeeUsed: operationalFee,
      notes: notes + (aiResponse ? `\n\n[Sugestão Inteligente do Gemini Computadorizada]` : "")
    });

    if (showToast) showToast("Consolidação concluída! Histórico de precificação atualizado.");
    else alert("Avaliação consolidada no histórico com sucesso!");
    setNotes("");
  };

  return (
    <div className="space-y-6 animate-fade-in text-xs text-slate-800 dark:text-slate-200">
      
      {/* 2-Column Split: Active Calculations Controls and Interactive Cotações Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Active Calculator Box */}
        <div className="lg:col-span-2 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] shadow-xs space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
            <div className="p-2 rounded-lg bg-amber-500/10 text-amber-500">
              <Calculator size={18} />
            </div>
            <div>
              <h3 className="text-md font-bold text-slate-900 dark:text-slate-100">Calculadora de Precisão Ouro & Joias</h3>
              <p className="text-[11px] text-slate-400">Arraste os limites, determine as margens e calcule ofertas confiáveis.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Lead & Item selectors linked directly */}
            <div>
              <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Selecione o Lead / Cliente</label>
              <select
                value={selectedLeadId}
                onChange={(e) => setSelectedLeadId(e.target.value)}
                className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-xl focus:outline-hidden font-semibold"
              >
                <option value="">-- Escolha um Cliente Ativo --</option>
                {leads.filter(l => l.status !== "CONCLUÍDO").map((l) => (
                  <option key={l.id} value={l.id}>{l.name} ({l.items.length} Peças)</option>
                ))}
              </select>
            </div>

            {selectedLeadId && (
              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Selecione a Peça do Cliente</label>
                <select
                  value={selectedItemId}
                  onChange={(e) => handleActiveItemChange(e.target.value)}
                  className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-xl focus:outline-hidden font-semibold"
                >
                  {activeItems.map((item) => (
                    <option key={item.id} value={item.id}>{item.type} - {item.description} ({item.weight}g)</option>
                  ))}
                </select>
              </div>
            )}
          </div>

          {/* Core Appraiser Math Inputs Card */}
          <div className="p-4 rounded-xl border border-slate-100 dark:border-slate-800/80 bg-slate-50/30 dark:bg-slate-900/40 grid grid-cols-2 md:grid-cols-4 gap-4 pt-3">
            <div>
              <label className="block text-[9px] uppercase font-extrabold text-slate-400 mb-1">Peso Liquido (g)</label>
              <input
                type="number"
                step="0.01"
                value={weight}
                onChange={(e) => setWeight(Number(e.target.value))}
                className="w-full p-2 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-lg font-mono font-bold font-semibold text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-[9px] uppercase font-extrabold text-slate-400 mb-1">Teor do Ouro (Quilates)</label>
              <select
                value={karat}
                onChange={(e) => setKarat(Number(e.target.value))}
                className="w-full p-2 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-lg font-bold text-slate-900 dark:text-white"
              >
                <option value={24}>24K (Puro — 99.9%)</option>
                <option value={22}>22K (Moeda — 91.6%)</option>
                <option value={18}>18K (Padrão — 75.0%)</option>
                <option value={14}>14K (Médio — 58.3%)</option>
                <option value={10}>10K (Baixo — 41.6%)</option>
              </select>
            </div>
            <div>
              <label className="block text-[9px] uppercase font-extrabold text-slate-400 mb-1">Cotação Ref. (R$/g)</label>
              <input
                type="number"
                step="0.01"
                value={goldQuote}
                onChange={(e) => setGoldQuote(Number(e.target.value))}
                className="w-full p-2 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-lg font-mono font-bold text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label className="block text-[9px] uppercase font-extrabold text-slate-400 mb-1">Padrão Pureza</label>
              <span className="w-full p-2 bg-slate-100 dark:bg-slate-800/80 rounded-lg border border-transparent font-mono block text-center font-bold text-slate-500">
                {(purity * 100).toFixed(1)}%
              </span>
            </div>
          </div>

          {/* Operational parameters sliders */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            <div>
              <div className="flex justify-between items-center text-[10px] uppercase font-bold text-slate-400 mb-2">
                <span>Margem de Compra Alvo (%):</span>
                <span className="text-amber-500 font-mono font-bold">{marginPct}%</span>
              </div>
              <input 
                type="range" 
                min={settings.minMarginPct || 15}
                max={settings.maxMarginPct || 40}
                value={marginPct}
                onChange={(e) => setMarginPct(Number(e.target.value))}
                className="w-full accent-amber-500 cursor-pointer"
              />
              <div className="flex justify-between text-[8px] text-slate-400 font-bold mt-1 uppercase">
                <span>Min: {settings.minMarginPct}%</span>
                <span>Ideal: {settings.idealMarginPct}%</span>
                <span>Max: {settings.maxMarginPct}%</span>
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center text-[10px] uppercase font-bold text-slate-400 mb-2">
                <span>Desconto de Refino / Op (%):</span>
                <span className="text-blue-500 font-mono font-bold">{operationalFee}%</span>
              </div>
              <input 
                type="range" 
                min={1}
                max={15}
                step="0.5"
                value={operationalFee}
                onChange={(e) => setOperationalFee(Number(e.target.value))}
                className="w-full accent-blue-500 cursor-pointer"
              />
              <div className="flex justify-between text-[8px] text-slate-400 font-bold mt-1 uppercase">
                <span>Livre</span>
                <span>Op Média: {settings.operationalFeePct}%</span>
                <span>Max: 15%</span>
              </div>
            </div>
          </div>

          {/* Live Mathematics Evaluation outputs block */}
          <div className="p-4 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 bg-linear-to-b from-white to-slate-50/50 dark:from-slate-900/30 dark:to-slate-900/50 space-y-3">
            <span className="text-[10px] uppercase font-black tracking-widest text-slate-400 block mb-1">Métricas de Oferta Líquida</span>
            
            <div className="grid grid-cols-3 gap-2">
              <div className="p-2.5 rounded-lg border border-slate-100 dark:border-slate-800 text-center">
                <span className="text-[9px] text-slate-400 block font-bold uppercase">Valor Metal Bruto</span>
                <span className="text-sm font-extrabold font-mono text-slate-800 dark:text-slate-100 block mt-0.5">
                  R$ {rawMetalVal.toLocaleString("pt-BR", { maximumFractionDigits: 2 })}
                </span>
              </div>
              <div className="p-2.5 rounded-lg border border-slate-100 dark:border-slate-800 text-center">
                <span className="text-[9px] text-slate-400 block font-bold uppercase">Taxa Operacional</span>
                <span className="text-sm font-extrabold font-mono text-red-500/80 block mt-0.5">
                  - R$ {(rawMetalVal * (operationalFee/100)).toLocaleString("pt-BR", { maximumFractionDigits: 2 })}
                </span>
              </div>
              <div className="p-2.5 rounded-lg bg-amber-500/5 dark:bg-amber-500/5 border border-amber-500/10 text-center">
                <span className="text-[9px] text-amber-500 block font-bold uppercase">Base com Margem</span>
                <span className="text-sm font-extrabold font-mono text-amber-500 block mt-0.5">
                  R$ {recommendedOffer.toLocaleString("pt-BR", { maximumFractionDigits: 2 })}
                </span>
              </div>
            </div>

            {/* Price boundaries indicators (Min, Ideal, Max) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 border-t border-slate-100 dark:border-slate-800 pt-3">
              <div className="p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-950 relative">
                <span className="text-[8px] text-slate-400 uppercase font-black absolute top-2 right-2.5">Seguro</span>
                <span className="text-[9px] text-slate-400 block font-bold uppercase">Oferta Mínima (Margem {settings.maxMarginPct}%)</span>
                <span className="text-md font-extrabold font-mono text-slate-700 dark:text-slate-300 block mt-0.5">
                  R$ {minOffer.toLocaleString("pt-BR", { maximumFractionDigits: 2 })}
                </span>
              </div>
              
              <div className="p-3.5 rounded-xl border border-amber-500/20 bg-amber-500/5 relative">
                <span className="text-[8px] text-amber-500 uppercase font-black absolute top-2 right-2.5">Ideal</span>
                <span className="text-[9px] text-amber-500 block font-bold uppercase">Alvo Sugerido (Margem {marginPct}%)</span>
                <span className="text-md font-black font-mono text-amber-600 dark:text-amber-400 block mt-0.5">
                  R$ {recommendedOffer.toLocaleString("pt-BR", { maximumFractionDigits: 2 })}
                </span>
              </div>

              <div className="p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-950 relative">
                <span className="text-[8px] text-slate-400 uppercase font-black absolute top-2 right-2.5">Teto</span>
                <span className="text-[9px] text-slate-400 block font-bold uppercase">Oferta Máxima (Margem {settings.minMarginPct}%)</span>
                <span className="text-md font-extrabold font-mono text-slate-700 dark:text-slate-300 block mt-0.5">
                  R$ {maxOffer.toLocaleString("pt-BR", { maximumFractionDigits: 2 })}
                </span>
              </div>
            </div>

            {/* Custom adjustable final offer value field */}
            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-[8px] text-slate-400 uppercase font-black block">Oferta Final Formalizada</span>
                <span className="text-slate-400 text-[10px]">Ajustável conforme negociação direta</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-white font-bold text-md font-mono">R$</span>
                <input
                  type="number"
                  value={customFinalOffer}
                  onChange={(e) => setCustomFinalOffer(Number(e.target.value))}
                  className="w-32 bg-slate-800 text-white font-bold font-mono text-md border border-slate-700 rounded-lg px-2 py-1 focus:outline-hidden"
                />
              </div>
            </div>
          </div>

          {/* Form Actions and Submit */}
          <div className="pt-2 flex flex-col md:flex-row justify-between gap-3 items-center">
            
            <button
              type="button"
              disabled={!selectedLeadId || aiLoading}
              onClick={triggerAISuggestions}
              className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 font-bold border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-xl leading-none flex items-center gap-2 cursor-pointer w-full md:w-auto justify-center disabled:opacity-50"
            >
              <Sparkles size={14} className="text-amber-500 animate-pulse" />
              <span>{aiLoading ? "Consultando Gemini AI..." : "Análise e Script de Abordagem IA"}</span>
            </button>

            <button
              type="button"
              onClick={handleSaveEvaluationForm}
              disabled={!selectedLeadId}
              className="px-6 py-2.5 bg-amber-500 hover:bg-amber-600 disabled:bg-slate-200 dark:disabled:bg-slate-800 text-slate-950 font-bold rounded-xl leading-none flex items-center gap-1.5 cursor-pointer w-full md:w-auto justify-center"
            >
              <TrendingUp size={14} />
              <span>Gravar Avaliação no CRM</span>
            </button>
          </div>

          {/* AI Report Block suggestions output */}
          {aiResponse && (
            <div className="p-5 rounded-2xl border border-amber-500/20 bg-amber-500/5 space-y-3 relative animate-fade-in">
              <div className="flex items-center gap-1.5 text-amber-500 font-extrabold text-[10px] uppercase tracking-wider">
                <Sparkles size={12} />
                <span>Parecer Técnico do Gemini 3.5 Flash</span>
              </div>
              <div className="text-slate-700 dark:text-slate-300 leading-relaxed max-h-72 overflow-y-auto whitespace-pre-wrap font-mono prose dark:prose-invert">
                {aiResponse}
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(aiResponse);
                    if (showToast) showToast("Script copiado! Pronto para colar no WhatsApp do vendedor.", "success");
                    else alert("A opinião de negociação do Gemini foi copiada para a área de transferência!");
                  }}
                  className="px-3 py-1.5 border border-amber-500/30 hover:bg-amber-500/10 text-amber-500 rounded-lg font-bold flex items-center gap-1"
                >
                  <Copy size={11} />
                  <span>Copiar Script de WhatsApp</span>
                </button>
              </div>
            </div>
          )}

        </div>

        {/* 2. COTAÇÃO DO OURO MANUAL UPDATES */}
        <div className="space-y-6">
          
          {/* Active Baseline Quotation Card */}
          <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] shadow-xs space-y-4">
            <div>
              <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-widest">Atualizar Cotação Baseline</h3>
              <p className="text-[11px] text-slate-400">Insira a nova cotação do Ouro 24K para atualizar toda a tabela de teores em cascata.</p>
            </div>

            <form onSubmit={handleCreateNewQuote} className="space-y-3">
              <div>
                <label className="block text-[9px] uppercase font-bold text-slate-400 mb-1">Valor por Grama 24K (R$)</label>
                <div className="flex gap-2">
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={newBaselineQuote}
                    onChange={(e) => setNewBaselineQuote(e.target.value)}
                    placeholder="Ex: 405.80"
                    className="flex-1 p-2 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-xl focus:outline-hidden font-mono font-bold text-sm text-slate-800 dark:text-gray-100"
                  />
                  <button
                    type="submit"
                    className="px-4 bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white font-bold rounded-xl text-xs flex items-center justify-center cursor-pointer"
                  >
                    Gravar
                  </button>
                </div>
              </div>
            </form>

            {/* Quick table references */}
            <div className="border-t border-slate-100 dark:border-slate-800/80 pt-3 space-y-2">
              <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wide">Tabela Ativa Estimada (Ref: R$ {goldQuote}/g)</span>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-transparent flex items-center justify-between">
                  <span className="font-bold">Ouro 24K (99.9%)</span>
                  <span className="font-mono text-amber-500 font-bold">R$ {goldQuote}/g</span>
                </div>
                <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-transparent flex items-center justify-between">
                  <span className="font-bold">Ouro 18K (75%)</span>
                  <span className="font-mono text-amber-500 font-bold">R$ {(goldQuote * 0.75).toFixed(2)}/g</span>
                </div>
                <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-transparent flex items-center justify-between">
                  <span className="font-bold">Ouro 14K (58.3%)</span>
                  <span className="font-mono text-amber-500 font-bold">R$ {(goldQuote * 0.583).toFixed(2)}/g</span>
                </div>
                <div className="p-2 rounded-lg bg-slate-50 dark:bg-slate-900 border border-transparent flex items-center justify-between">
                  <span className="font-bold">Ouro 10K (41.6%)</span>
                  <span className="font-mono text-amber-500 font-bold">R$ {(goldQuote * 0.416).toFixed(2)}/g</span>
                </div>
              </div>
            </div>
          </div>

          {/* Historical Logs changes Quotes */}
          <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] shadow-xs space-y-3 flex-1">
            <div className="flex items-center gap-1 text-slate-900 dark:text-slate-100">
              <Clock size={14} className="text-slate-400" />
              <h3 className="text-xs font-bold uppercase tracking-widest leading-none">Histórico de Cotações</h3>
            </div>
            
            <div className="divide-y divide-slate-100 dark:divide-slate-800/80 max-h-56 overflow-y-auto">
              {quotes.map((q) => (
                <div key={q.id} className="py-2.5 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-bold text-slate-800 dark:text-slate-200 font-mono">R$ {q.valuePerGram24K.toFixed(2)}/g</span>
                    <span className="text-[10px] text-slate-400 block">Por: {q.updatedBy || "Mesa"}</span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono">
                    {new Date(q.createdAt).toLocaleDateString("pt-BR")}
                  </span>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
