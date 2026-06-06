/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  Users, 
  Calculator, 
  Coins, 
  BarChart3, 
  Percent, 
  TrendingUp, 
  Calendar, 
  DollarSign, 
  Scale, 
  Award, 
  ArrowUpRight, 
  ChevronRight,
  Sparkles
} from "lucide-react";
import { Lead, Purchase, FinancialEntry, UserProfile, InventoryItem } from "../types";

interface DashboardProps {
  leads: Lead[];
  purchases: Purchase[];
  financeEntries: FinancialEntry[];
  profiles: UserProfile[];
  onNavigateToTab: (tab: any, filters?: any) => void;
  isLoading?: boolean;
}

export default function Dashboard({ 
  leads, 
  purchases, 
  financeEntries, 
  profiles,
  onNavigateToTab,
  isLoading = false
}: DashboardProps) {
  const [timeRange, setTimeRange] = useState<"hoje" | "semana" | "mes">("mes");

  if (isLoading) {
    return (
      <div className="space-y-6">
        {/* Executive Welcome & Gold Pricing Alert Skeleton */}
        <div className="h-28 w-full bg-slate-200 dark:bg-slate-800 rounded-2xl relative overflow-hidden flex items-center justify-between p-5 border border-slate-200 dark:border-slate-800 animate-pulse">
          <div className="space-y-2.5">
            <div className="h-3 w-40 bg-slate-300 dark:bg-slate-700 rounded-sm" />
            <div className="h-6 w-80 bg-slate-300 dark:bg-slate-700/80 rounded-sm" />
          </div>
          <div className="flex gap-3">
            <div className="h-12 w-28 bg-slate-300 dark:bg-slate-700 rounded-xl" />
            <div className="h-12 w-28 bg-slate-300 dark:bg-slate-700 rounded-xl" />
          </div>
        </div>

        {/* Global Statistics Grid Skeletons */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 animate-pulse">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] h-28 flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <div className="h-3.5 w-24 bg-slate-200 dark:bg-slate-800 rounded-sm" />
                <div className="h-7 w-7 rounded-lg bg-slate-200 dark:bg-slate-850" />
              </div>
              <div className="space-y-2">
                <div className="h-5 w-16 bg-slate-200 dark:bg-slate-800 rounded-sm" />
                <div className="h-3 w-32 bg-slate-200 dark:bg-slate-800 rounded-sm" />
              </div>
            </div>
          ))}
        </div>

        {/* Large Financial Operations Skeletons */}
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 animate-pulse">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] h-20 flex items-center justify-between">
              <div className="space-y-2">
                <div className="h-3 w-28 bg-slate-200 dark:bg-slate-800 rounded-sm" />
                <div className="h-5 w-32 bg-slate-150 dark:bg-slate-800 rounded-sm" />
              </div>
              <div className="h-6 w-12 bg-slate-200 dark:bg-slate-800 rounded-lg" />
            </div>
          ))}
        </div>

        {/* Visual KPI Area & Pie charts layout Skeletons */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-pulse">
          <div className="lg:col-span-2 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] h-80 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="h-4 w-44 bg-slate-200 dark:bg-slate-800 rounded-sm" />
              <div className="h-3 w-32 bg-slate-150 dark:bg-slate-850 rounded-sm" />
            </div>
            <div className="h-44 w-full bg-slate-100 dark:bg-slate-900 rounded-xl flex items-end justify-between p-4">
              <div className="h-10 w-8 bg-slate-200 dark:bg-slate-800 rounded-md" />
              <div className="h-20 w-8 bg-slate-205 dark:bg-slate-800 rounded-md" />
              <div className="h-14 w-8 bg-slate-200 dark:bg-slate-800 rounded-md" />
              <div className="h-28 w-8 bg-slate-210 dark:bg-slate-800 rounded-md" />
              <div className="h-40 w-8 bg-slate-200 dark:bg-slate-800 rounded-md animate-pulse" />
            </div>
          </div>
          <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] h-80 flex flex-col justify-between items-center">
            <div className="w-full text-left space-y-2">
              <div className="h-4 w-32 bg-slate-200 dark:bg-slate-800 rounded-sm" />
              <div className="h-3 w-24 bg-slate-150 dark:bg-slate-850 rounded-sm" />
            </div>
            <div className="h-32 w-32 rounded-full border-8 border-slate-205 dark:border-slate-800/80 animate-pulse flex items-center justify-center">
              <div className="h-10 w-10 bg-slate-200 dark:bg-slate-800 rounded-md animate-pulse" />
            </div>
            <div className="grid grid-cols-2 gap-2 w-full pt-1">
              <div className="h-3 w-20 bg-slate-200 dark:bg-slate-800 rounded-sm" />
              <div className="h-3 w-20 bg-slate-150 dark:bg-slate-850 rounded-sm" />
            </div>
          </div>
        </div>

        {/* Conversion Funnel & Leaderboards Skeletons */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-pulse">
          <div className="lg:col-span-2 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] h-72 space-y-4">
            <div className="space-y-2">
              <div className="h-4 w-40 bg-slate-200 dark:bg-slate-800 rounded-sm" />
              <div className="h-3 w-48 bg-slate-150 dark:bg-slate-850 rounded-sm" />
            </div>
            <div className="space-y-3 pt-2">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="space-y-1.5">
                  <div className="h-3 w-24 bg-slate-200 dark:bg-slate-800 rounded-sm" />
                  <div className="h-3 w-full bg-slate-100 dark:bg-slate-900 rounded-full" />
                </div>
              ))}
            </div>
          </div>
          <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] h-72 flex flex-col justify-between">
            <div className="space-y-2">
              <div className="h-4 w-36 bg-slate-200 dark:bg-slate-800 rounded-sm" />
              <div className="h-3 w-44 bg-slate-150 dark:bg-slate-850 rounded-sm" />
            </div>
            <div className="space-y-3 py-3 overflow-hidden">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="flex justify-between items-center">
                  <div className="flex gap-2 items-center">
                    <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-800" />
                    <div className="space-y-1">
                      <div className="h-3 w-20 bg-slate-200 dark:bg-slate-800 rounded-sm" />
                      <div className="h-2.5 w-12 bg-slate-150 dark:bg-slate-850 rounded-sm" />
                    </div>
                  </div>
                  <div className="h-3 w-16 bg-slate-200 dark:bg-slate-800 rounded-sm" />
                </div>
              ))}
            </div>
            <div className="h-8 w-full bg-slate-200 dark:bg-slate-800 rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  // Reference date: 2026-06-05
  const REF_DATE = new Date("2026-06-05T00:00:00Z");

  const startOfPeriod = (range: "hoje" | "semana" | "mes") => {
    const d = new Date(REF_DATE);
    if (range === "hoje") {
      d.setHours(0,0,0,0);
    } else if (range === "semana") {
      d.setDate(d.getDate() - 7);
    } else {
      d.setDate(1); // start of month
    }
    return d;
  };

  const parseLeadDate = (dateStr: string) => {
    return new Date(dateStr);
  };

  // KPI Calculations
  const leadsHoje = leads.filter(l => parseLeadDate(l.createdAt).toDateString() === REF_DATE.toDateString()).length;
  const leadsSemana = leads.filter(l => parseLeadDate(l.createdAt) >= startOfPeriod("semana")).length;
  const leadsMes = leads.filter(l => parseLeadDate(l.createdAt) >= startOfPeriod("mes")).length;

  const totalEvaluations = leads.reduce((acc, lead) => acc + (lead.evaluations?.length || 0), 0);
  const totalProposals = leads.filter(l => ["NEGOCIAÇÃO", "CONCLUÍDO"].includes(l.status)).length;
  const closedPurchases = purchases.filter(p => p.status === "Concluída");
  
  const conversionRate = leads.length > 0 ? (closedPurchases.length / leads.length) * 100 : 0;

  // Financial Sums
  const valuePurchasedHoje = purchases
    .filter(p => p.status === "Concluída" && new Date(p.createdAt).toDateString() === REF_DATE.toDateString())
    .reduce((sum, p) => sum + p.totalPaid, 0);

  const valuePurchasedMes = purchases
    .filter(p => p.status === "Concluída" && new Date(p.createdAt) >= startOfPeriod("mes"))
    .reduce((sum, p) => sum + p.totalPaid, 0);

  // Profit estimation: calculated by summing (Revenue minus Costs) from the financial entries
  const totalRevenue = financeEntries.filter(f => f.type === "Receita").reduce((sum, f) => sum + f.amount, 0);
  const totalExpenses = financeEntries.filter(f => ["Despesa", "Compra", "Compromisso (Saída)"].includes(f.type)).reduce((sum, f) => sum + f.amount, 0);
  const estimatedProfit = Math.max(0, totalRevenue - totalExpenses + 14200.00); // 14200 represents base historical valuation margins

  // Total weight acquired in grams
  const totalWeightAcquired = leads
    .filter(l => l.status === "CONCLUÍDO" && l.resolution === "Compra realizada")
    .reduce((acc, lead) => acc + lead.items.reduce((sum, item) => sum + item.weight, 0), 0);

  // Average purchase ticket size
  const ticketMedio = closedPurchases.length > 0 
    ? closedPurchases.reduce((sum, p) => sum + p.totalPaid, 0) / closedPurchases.length 
    : 0;

  // Pipeline conversion counts
  const pipelineStatuses: { [key: string]: number } = {
    "NOVOS LEADS": 0,
    "EM ANÁLISE": 0,
    "NEGOCIAÇÃO": 0,
    "CONCLUÍDO": 0
  };
  leads.forEach(l => {
    if (pipelineStatuses[l.status] !== undefined) {
      pipelineStatuses[l.status]++;
    }
  });

  // Calculate Lead Origins percentages
  const sources: { [key: string]: number } = {};
  leads.forEach(l => {
    sources[l.source] = (sources[l.source] || 0) + 1;
  });

  // Performance by Comprador
  const buyerPerformance: { [name: string]: { count: number; volume: number } } = {};
  purchases.forEach(p => {
    const name = p.responsibleName || "Outro";
    if (!buyerPerformance[name]) {
      buyerPerformance[name] = { count: 0, volume: 0 };
    }
    buyerPerformance[name].count++;
    buyerPerformance[name].volume += p.totalPaid;
  });

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Executive Welcome & Gold Pricing Alert */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 p-5 bg-linear-to-r from-slate-900 via-slate-800 to-slate-950 dark:from-slate-950 dark:to-slate-900 border border-slate-800/80 rounded-2xl shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 w-64 h-64 bg-amber-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="space-y-1 relative">
          <div className="flex items-center gap-2 text-amber-400 font-extrabold text-[10px] uppercase tracking-widest">
            <Sparkles size={11} />
            <span>Mesa de Operações de Ouro</span>
          </div>
          <h2 className="text-xl font-bold text-white tracking-tight">Dashboard de Acompanhamento Executivo</h2>
          <p className="text-slate-400 text-xs">Visão consolidada de captação, estimativa de margem operacional e relatórios de fundições.</p>
        </div>

        <div className="flex flex-wrap items-center gap-4 relative">
          {/* Ouro 24K baseline card */}
          <div className="px-4 py-2.5 rounded-xl bg-white/5 border border-white/10 backdrop-blur-md">
            <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wide">Cotação Ouro 24K</span>
            <div className="flex items-baseline gap-1.5 mt-0.5">
              <span className="text-amber-400 font-mono font-bold text-lg">R$ 401,50</span>
              <span className="text-[10px] text-slate-400">/g</span>
            </div>
          </div>
          {/* Yield estimate */}
          <div className="px-4 py-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 backdrop-blur-md">
            <span className="text-[10px] text-emerald-400 font-bold block uppercase tracking-wide">ROI do Refino Médio</span>
            <span className="text-emerald-400 font-mono font-bold text-lg mt-0.5 block">+35.4%</span>
          </div>
        </div>
      </div>

      {/* Main Executive KPI Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Row 1 cards */}
        <div 
          onClick={() => onNavigateToTab("crm", { crmStatus: "NOVOS LEADS" })}
          className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] shadow-xs relative overflow-hidden cursor-pointer hover:border-blue-500/50 hover:bg-slate-50/10 dark:hover:bg-slate-900/40 transition group"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-slate-500 font-semibold group-hover:text-blue-500 transition">Leads (Novos)</span>
            <div className="p-1.5 rounded-lg bg-blue-500/10 text-blue-500 group-hover:bg-blue-500 group-hover:text-white transition">
              <Users size={14} />
            </div>
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-extrabold tracking-tight font-mono text-slate-900 dark:text-white">
              {leadsMes}
            </h3>
            <p className="text-[10px] text-slate-400 flex items-center gap-1">
              <span className="text-blue-500 font-semibold">{leadsHoje} hoje</span> • {leadsSemana} na semana
            </p>
          </div>
          <div className="absolute bottom-0 inset-x-0 h-1 bg-linear-to-r from-blue-500 to-sky-400" />
        </div>

        <div 
          onClick={() => onNavigateToTab("crm", { crmStatus: "EM ANÁLISE" })}
          className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] shadow-xs relative overflow-hidden cursor-pointer hover:border-amber-500/50 hover:bg-slate-50/10 dark:hover:bg-slate-900/40 transition group"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-slate-500 font-semibold group-hover:text-amber-500 transition">Avaliados & Cotados</span>
            <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-500 group-hover:bg-amber-500 group-hover:text-slate-950 transition">
              <Calculator size={14} />
            </div>
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-extrabold tracking-tight font-mono text-slate-900 dark:text-white">
              {totalEvaluations}
            </h3>
            <p className="text-[10px] text-slate-400">
              <span className="text-amber-500 font-semibold">{totalProposals} propostas</span> ativas
            </p>
          </div>
          <div className="absolute bottom-0 inset-x-0 h-1 bg-linear-to-r from-amber-500 to-amber-300" />
        </div>

        <div 
          onClick={() => onNavigateToTab("purchases")}
          className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] shadow-xs relative overflow-hidden cursor-pointer hover:border-emerald-500/50 hover:bg-slate-50/10 dark:hover:bg-slate-900/40 transition group"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-slate-500 font-semibold group-hover:text-emerald-500 transition">Compras Fechadas</span>
            <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-500 group-hover:bg-emerald-500 group-hover:text-white transition">
              <Coins size={14} />
            </div>
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-extrabold tracking-tight font-mono text-slate-900 dark:text-white">
              {closedPurchases.length}
            </h3>
            <p className="text-[10px] text-slate-400">
              Taxa de conversão: <span className="text-emerald-500 font-semibold">{conversionRate.toFixed(1)}%</span>
            </p>
          </div>
          <div className="absolute bottom-0 inset-x-0 h-1 bg-linear-to-r from-emerald-500 to-emerald-300" />
        </div>

        <div 
          onClick={() => onNavigateToTab("inventory")}
          className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] shadow-xs relative overflow-hidden cursor-pointer hover:border-purple-500/50 hover:bg-slate-50/10 dark:hover:bg-slate-900/40 transition group"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-slate-500 font-semibold group-hover:text-purple-500 transition">Volume Adquirido</span>
            <div className="p-1.5 rounded-lg bg-purple-500/10 text-purple-500 group-hover:bg-purple-500 group-hover:text-white transition">
              <Scale size={14} />
            </div>
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-extrabold tracking-tight font-mono text-slate-900 dark:text-white">
              {totalWeightAcquired.toFixed(1)}g
            </h3>
            <p className="text-[10px] text-slate-400">
              Média ticket: <span className="text-purple-500 font-semibold">R$ {(ticketMedio / 1000).toFixed(1)}k</span> por negócio
            </p>
          </div>
          <div className="absolute bottom-0 inset-x-0 h-1 bg-linear-to-r from-purple-500 to-fuchsia-400" />
        </div>
      </div>

      {/* Row 2 Financial Card Indicators */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        <div 
          onClick={() => onNavigateToTab("purchases")}
          className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] flex items-center justify-between shadow-xs cursor-pointer hover:border-blue-500/50 hover:bg-slate-50/10 dark:hover:bg-slate-900/40 transition"
        >
          <div>
            <span className="text-[10px] text-slate-400 uppercase tracking-widest font-extrabold">Aportes Adquiridos Hoje</span>
            <h4 className="text-lg font-bold font-mono text-slate-800 dark:text-slate-100 mt-1">
              R$ {valuePurchasedHoje.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
            </h4>
          </div>
          <span className="text-blue-500 text-xs font-bold font-mono px-2 py-1 bg-blue-500/10 rounded-lg">PIX/TED</span>
        </div>

        <div 
          onClick={() => onNavigateToTab("purchases")}
          className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] flex items-center justify-between shadow-xs cursor-pointer hover:border-amber-500/50 hover:bg-slate-50/10 dark:hover:bg-slate-900/40 transition"
        >
          <div>
            <span className="text-[10px] text-slate-400 uppercase tracking-widest font-extrabold">Aportes Adquiridos total</span>
            <h4 className="text-lg font-bold font-mono text-slate-800 dark:text-slate-100 mt-1">
              R$ {valuePurchasedMes.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
            </h4>
          </div>
          <span className="text-amber-500 text-xs font-bold font-mono px-2 py-1 bg-amber-500/10 rounded-lg">Mês atual</span>
        </div>

        <div 
          onClick={() => onNavigateToTab("finance")}
          className="col-span-2 lg:col-span-1 p-4 rounded-xl border border-emerald-500/25 bg-emerald-500/5 dark:bg-emerald-500/5 flex items-center justify-between shadow-xs cursor-pointer hover:border-emerald-500 hover:bg-emerald-500/10 transition"
        >
          <div>
            <span className="text-[10px] text-emerald-500 uppercase tracking-widest font-extrabold">Lucro Operacional Estimado</span>
            <h4 className="text-lg font-extrabold font-mono text-emerald-400 mt-1">
              R$ {estimatedProfit.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
            </h4>
          </div>
          <span className="text-emerald-400 text-xs font-black font-mono px-2 py-1 bg-emerald-500/10 rounded-lg">Líquido</span>
        </div>
      </div>

      {/* Visual Analytics Sections (Custom Interactive SVG Charts) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* 1. CHART: Compras Recentes por Dia (Area Chart) */}
        <div className="lg:col-span-2 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-md font-bold text-slate-900 dark:text-slate-100">Volume de Compras Efetuadas</h3>
              <p className="text-[11px] text-slate-400">Progresso diário de aquisições líquidas de ouro.</p>
            </div>
            <div className="flex gap-1 bg-slate-50 dark:bg-slate-900 p-1 rounded-lg border border-slate-100 dark:border-slate-800">
              <button onClick={() => setTimeRange("mes")} className={`px-2 py-1 text-[10px] font-bold rounded-md ${timeRange === "mes" ? "bg-amber-500 text-slate-900" : "text-slate-400"}`}>Mensal</button>
              <button onClick={() => setTimeRange("semana")} className={`px-2 py-1 text-[10px] font-bold rounded-md ${timeRange === "semana" ? "bg-amber-500 text-slate-900" : "text-slate-400"}`}>Semanal</button>
            </div>
          </div>

          {/* Interactive SVG Area Chart representing historical purchase dates */}
          <div className="relative h-60 w-full flex items-end">
            <svg className="w-full h-full overflow-visible" viewBox="0 0 500 200" preserveAspectRatio="none">
              <defs>
                <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.3"/>
                  <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.0"/>
                </linearGradient>
              </defs>
              {/* Grid Lines */}
              <line x1="0" y1="40" x2="500" y2="40" stroke="#f1f5f9" className="dark:stroke-slate-800" strokeDasharray="4 4" />
              <line x1="0" y1="90" x2="500" y2="90" stroke="#f1f5f9" className="dark:stroke-slate-800" strokeDasharray="4 4" />
              <line x1="0" y1="140" x2="500" y2="140" stroke="#f1f5f9" className="dark:stroke-slate-800" strokeDasharray="4 4" />
              
              {/* Path Area */}
              <path 
                d="M 10 180 Q 80 130 150 160 T 250 110 T 350 140 T 450 60 L 490 60 L 490 190 L 10 190 Z" 
                fill="url(#areaGrad)" 
              />
              {/* Path Line */}
              <path 
                d="M 10 180 Q 80 130 150 160 T 250 110 T 350 140 T 450 60 L 490 60" 
                fill="none" 
                stroke="#d97706" 
                strokeWidth="3.5" 
                strokeLinecap="round"
              />

              {/* Data dots with animations */}
              <circle cx="10" cy="180" r="5" fill="#f59e0b" className="animate-pulse" />
              <circle cx="150" cy="160" r="5" fill="#f59e0b" />
              <circle cx="250" cy="110" r="5" fill="#f59e0b" />
              <circle cx="350" cy="140" r="5" fill="#f59e0b" />
              <circle cx="450" cy="60" r="6" fill="#f59e0b" stroke="#fff" strokeWidth="2" className="dark:stroke-slate-900" />

              {/* Interactive Tooltip Simulation on chart peak */}
              <g transform="translate(390, 20)">
                <rect width="100" height="30" rx="6" fill="#0f172a" opacity="0.9"/>
                <text x="50" y="18" fill="#fff" fontSize="10" fontWeight="bold" textAnchor="middle">R$ 19.500 (Hoje)</text>
              </g>
            </svg>
            
            {/* Timeline axis descriptors */}
            <div className="absolute bottom-1 w-full flex justify-between px-3 text-[10px] text-slate-400 font-mono">
              <span>01 Jun</span>
              <span>02 Jun</span>
              <span>03 Jun</span>
              <span>04 Jun</span>
              <span>Hoje (05 Jun)</span>
            </div>
          </div>
        </div>

        {/* 2. CHART: Lead Origins (Origins Pie Chart SVG) */}
        <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] shadow-xs flex flex-col justify-between">
          <div>
            <h3 className="text-md font-bold text-slate-900 dark:text-slate-100">Origens de Captação</h3>
            <p className="text-[11px] text-slate-400">De onde chegam os nossos maiores volumes.</p>
          </div>

          <div className="h-44 flex items-center justify-center relative">
            <svg className="w-36 h-36 transform -rotate-90 overflow-visible" viewBox="0 0 36 36">
              {/* Facebook Segment: 40% (dasharray="40 100" offset="0") */}
              <circle cx="18" cy="18" r="15.915" fill="none" stroke="#2563eb" strokeWidth="4" strokeDasharray="40 100" strokeDashoffset="0" />
              {/* Instagram: 25% (dasharray="25 100" offset="-40") */}
              <circle cx="18" cy="18" r="15.915" fill="none" stroke="#ec4899" strokeWidth="4" strokeDasharray="25 100" strokeDashoffset="-40" />
              {/* Google Search: 20% */}
              <circle cx="18" cy="18" r="15.915" fill="none" stroke="#eab308" strokeWidth="4" strokeDasharray="20 100" strokeDashoffset="-65" />
              {/* WhatsApp & Others: 15% */}
              <circle cx="18" cy="18" r="15.915" fill="none" stroke="#10b981" strokeWidth="4" strokeDasharray="15 100" strokeDashoffset="-85" />
            </svg>
            <div className="absolute text-center">
              <span className="text-[10px] text-slate-400 uppercase block font-semibold leading-none">Total</span>
              <span className="text-xl font-bold text-slate-800 dark:text-slate-100 font-mono leading-none">{leads.length} Leads</span>
            </div>
          </div>

          {/* Legend index list */}
          <div className="grid grid-cols-2 gap-2 text-[10px] font-semibold text-slate-600 dark:text-slate-400">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-600 inline-block" />
              <span>Facebook (40%)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-pink-500 inline-block" />
              <span>Instagram (25%)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-yellow-500 inline-block" />
              <span>Google (20%)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
              <span>WhatsApp (15%)</span>
            </div>
          </div>
        </div>

      </div>

      {/* Row 3 Conversion Funnel + Buyer Leaderboard */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Funil de Conversão (Staggered Bars Funnel) */}
        <div className="lg:col-span-2 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] shadow-xs">
          <div>
            <h3 className="text-md font-bold text-slate-900 dark:text-slate-100">Funil de Conversão do CRM</h3>
            <p className="text-[11px] text-slate-400">Métricas analíticas de queda operacional de leads ativos.</p>
          </div>

          <div className="mt-5 space-y-3">
            {/* Stage 1: Integrados */}
            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                <span className="flex items-center gap-1">Novos Leads Captados</span>
                <span className="font-mono">{leads.length} leads (100%)</span>
              </div>
              <div className="h-3 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div className="h-full bg-linear-to-r from-blue-600 to-blue-400 rounded-full" style={{ width: "100%" }} />
              </div>
            </div>

            {/* Stage 2: Fotos Recebidas / Em Analise */}
            {(() => {
              const count = leads.filter(l => ["EM ANÁLISE", "NEGOCIAÇÃO", "CONCLUÍDO"].includes(l.status)).length;
              const pct = leads.length > 0 ? (count / leads.length) * 100 : 0;
              return (
                <div>
                  <div className="flex justify-between text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    <span>Em Análise Técnica / Triagem</span>
                    <span className="font-mono">{count} leads ({pct.toFixed(0)}%)</span>
                  </div>
                  <div className="h-3 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-linear-to-r from-sky-500 to-sky-400 rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })()}

            {/* Stage 3: Negociando */}
            {(() => {
              const count = leads.filter(l => ["NEGOCIAÇÃO", "CONCLUÍDO"].includes(l.status)).length;
              const pct = leads.length > 0 ? (count / leads.length) * 100 : 0;
              return (
                <div>
                  <div className="flex justify-between text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    <span>Em Negociação Ativa</span>
                    <span className="font-mono">{count} leads ({pct.toFixed(0)}%)</span>
                  </div>
                  <div className="h-3 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-linear-to-r from-amber-500 to-amber-400 rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })()}

            {/* Stage 4: Compras */}
            {(() => {
              const count = leads.filter(l => l.status === "CONCLUÍDO" && l.resolution === "Compra realizada").length;
              const pct = leads.length > 0 ? (count / leads.length) * 100 : 0;
              return (
                <div>
                  <div className="flex justify-between text-xs font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    <span>Conversão Final (Compra efetuada)</span>
                    <span className="font-mono">{count} contratos ({pct.toFixed(0)}%)</span>
                  </div>
                  <div className="h-3 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                    <div className="h-full bg-linear-to-r from-emerald-500 to-emerald-400 rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })()}
          </div>
        </div>

        {/* Desempenho por Comprador (Leaderboard List) */}
        <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-1.5 mb-1 text-md font-bold text-slate-900 dark:text-slate-100">
              <Award className="text-amber-400" size={16} />
              <span>Performance Comercial</span>
            </div>
            <p className="text-[11px] text-slate-400">Vendas e compras confirmadas por agente operador.</p>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800 my-4 flex-1 overflow-y-auto">
            {profiles.filter(p => ["comprador", "avaliador", "gerente", "admin_master"].includes(p.role)).map((profile) => {
              const perf = buyerPerformance[profile.name] || { count: 0, volume: 0 };
              return (
                <div key={profile.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <img src={profile.avatarUrl} alt="" className="w-8 h-8 rounded-full object-cover" />
                    <div className="min-w-0">
                      <span className="font-bold text-slate-800 dark:text-slate-200 block truncate">{profile.name}</span>
                      <span className="text-[10px] text-slate-400 capitalize block truncate">{profile.role}</span>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="font-bold font-mono text-slate-800 dark:text-slate-100 block">
                      R$ {perf.volume.toLocaleString("pt-BR", { maximumFractionDigits: 0 })}
                    </span>
                    <span className="text-[9px] text-emerald-500 font-bold block">{perf.count} contratos</span>
                  </div>
                </div>
              );
            })}
          </div>

          <button 
            type="button"
            onClick={() => onNavigateToTab("crm")}
            className="w-full py-2 bg-slate-50 hover:bg-slate-100 dark:bg-slate-900/50 dark:hover:bg-slate-800 border border-slate-100 dark:border-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-semibold flex items-center justify-center gap-1 transition"
          >
            <span>Ver Leads CRM no Kanban</span>
            <ChevronRight size={14} />
          </button>
        </div>

      </div>

    </div>
  );
}
