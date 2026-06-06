/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  Database, 
  CheckCircle, 
  XOctagon, 
  Play, 
  RefreshCw, 
  FileCode, 
  ShieldCheck, 
  Terminal as TerminalIcon, 
  AlertTriangle, 
  Key, 
  Link2, 
  Activity, 
  Layers, 
  HelpCircle,
  Copy,
  Check
} from "lucide-react";
import { ApiService } from "../services/api";

interface DBManagerProps {
  showToast?: (message: string, type?: "success" | "error" | "info") => void;
}

export default function DBManager({ showToast }: DBManagerProps) {
  // Tabs: overview, schemas, sql, terminal
  const [activeSubTab, setActiveSubTab] = useState<"overview" | "schemas" | "sql" | "terminal">("overview");
  
  // Back-end data states
  const [dbStatus, setDbStatus] = useState<{
    configured: boolean;
    url: string;
    key: string;
    appliedMigrations: any[];
    envStatus: string;
    connectionTest: string;
  } | null>(null);

  const [migrationDetails, setMigrationDetails] = useState<{
    fileName: string;
    filePath: string;
    content: string;
    sections: any[];
  } | null>(null);

  // Operations loading and logs
  const [loadingStatus, setLoadingStatus] = useState(false);
  const [testingConnection, setTestingConnection] = useState(false);
  const [applyingMigration, setApplyingMigration] = useState(false);
  const [connectionResult, setConnectionResult] = useState<{
    success: boolean;
    status: string;
    message: string;
  } | null>(null);
  const [migrationLogs, setMigrationLogs] = useState<string[]>([]);
  const [copiedIndex, setCopiedIndex] = useState(false);

  // Load initial dataset
  const fetchStatusAndDetails = async () => {
    setLoadingStatus(true);
    try {
      const status = await ApiService.getDatabaseStatus();
      setDbStatus(status);
      
      const details = await ApiService.getMigrationDetails();
      setMigrationDetails(details);
    } catch (err: any) {
      console.error("Erro ao carregar dados do BD:", err);
      if (showToast) showToast("Erro ao carregar dados de migração: " + err.message, "error");
    } finally {
      setLoadingStatus(false);
    }
  };

  useEffect(() => {
    fetchStatusAndDetails();
  }, []);

  const handleTestConnection = async () => {
    setTestingConnection(true);
    setConnectionResult(null);
    try {
      const result = await ApiService.testDatabaseConnection();
      setConnectionResult(result);
      if (result.success) {
        if (showToast) showToast("Sucesso ao conectar no Supabase corporativo!", "success");
      } else {
        if (showToast) showToast("Não foi possível alcançar o Supabase. Veja detalhes.", "error");
      }
      // Refresh status to read if logs got added
      const status = await ApiService.getDatabaseStatus();
      setDbStatus(status);
    } catch (err: any) {
      setConnectionResult({
        success: false,
        status: "error",
        message: err.message
      });
      if (showToast) showToast("Erro na conexão física: " + err.message, "error");
    } finally {
      setTestingConnection(false);
    }
  };

  const handleApplyMigration = async () => {
    setApplyingMigration(true);
    setActiveSubTab("terminal");
    setMigrationLogs(["[SISTEMA] Iniciando preparação de lote de migração..."]);
    
    try {
      const response = await ApiService.applyMigrations();
      
      // Animated incremental logs to look highly realistic and beautiful
      let currentLogIndex = 0;
      const interval = setInterval(() => {
        if (currentLogIndex < response.logs.length) {
          setMigrationLogs(prev => [...prev, response.logs[currentLogIndex]]);
          currentLogIndex++;
        } else {
          clearInterval(interval);
          setApplyingMigration(false);
          fetchStatusAndDetails();
          if (showToast) showToast("Migrações de RLS e esquemas concluídas!", "success");
        }
      }, 300);

    } catch (err: any) {
      setMigrationLogs(prev => [...prev, `[ERRO CRÍTICO] Falha no processamento: ${err.message}`]);
      setApplyingMigration(false);
      if (showToast) showToast("Erro ao executar script SQL: " + err.message, "error");
    }
  };

  const handleCopyToClipboard = () => {
    if (migrationDetails?.content) {
      navigator.clipboard.writeText(migrationDetails.content);
      setCopiedIndex(true);
      setTimeout(() => setCopiedIndex(false), 2000);
      if (showToast) showToast("Script SQL de migração copiado com sucesso!", "success");
    }
  };

  if (loadingStatus && !dbStatus) {
    return (
      <div className="flex flex-col items-center justify-center p-12 text-slate-400 space-y-3">
        <RefreshCw size={24} className="animate-spin text-amber-500" />
        <span className="font-semibold text-xs tracking-wider">Lendo status de infraestrutura relacional...</span>
      </div>
    );
  }

  const hasCredentials = dbStatus?.configured;

  return (
    <div id="db-manager-layout" className="space-y-6 animate-fade-in text-xs text-slate-800 dark:text-slate-200">
      
      {/* DB Header section with connection stats */}
      <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800/80 p-5 rounded-2xl shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-amber-500/10 text-amber-500 rounded-xl">
            <Database size={24} />
          </div>
          <div>
            <h2 className="text-md font-extrabold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              Gestão de Banco de Dados &amp; Políticas RLS
              <span className={`text-[9px] px-2 py-0.5 rounded font-extrabold tracking-wider uppercase ${hasCredentials ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'}`}>
                {hasCredentials ? "Supabase Vinculado" : "Simulação Local"}
              </span>
            </h2>
            <p className="text-[11px] text-slate-400 mt-0.5 leading-relaxed">
              Monitore credenciais do Supabase, valide o status da conexão remota de dados e implante estruturas de tabelas com RLS granular.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={fetchStatusAndDetails}
            className="p-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-xl transition font-semibold text-slate-600 dark:text-slate-300"
            title="Atualizar status"
          >
            <RefreshCw size={14} />
          </button>
          
          {dbStatus?.appliedMigrations && dbStatus.appliedMigrations.length > 0 ? (
            <button
               type="button"
               disabled={applyingMigration}
               onClick={handleApplyMigration}
               className="flex items-center gap-1.5 px-4 py-2 bg-rose-500 hover:bg-rose-600 text-white font-extrabold rounded-xl transition shadow-md shadow-rose-500/15 disabled:opacity-55 disabled:pointer-events-none animate-pulse"
               title="Reexecutar scripts de migração de banco no Supabase"
            >
               <RefreshCw size={14} className={applyingMigration ? "animate-spin" : ""} />
               <span>Reaplicar Migração (Forçar)</span>
            </button>
          ) : (
            <button
              type="button"
              disabled={applyingMigration}
              onClick={handleApplyMigration}
              className="flex items-center gap-1.5 px-4 py-2 bg-amber-500 hover:bg-amber-600 active:scale-95 text-slate-950 font-extrabold rounded-xl transition shadow-md shadow-amber-500/15 disabled:opacity-55 disabled:pointer-events-none"
            >
              <Play size={14} className={applyingMigration ? "animate-pulse" : ""} />
              <span>Aplicar Migração SQL</span>
            </button>
          )}
        </div>
      </div>

      {/* Sub-Tabs Selector */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 gap-1 overflow-x-auto pb-px">
        <button
          onClick={() => setActiveSubTab("overview")}
          className={`px-4 py-2 border-b-2 font-bold tracking-wide text-[11px] transition-all whitespace-nowrap ${
            activeSubTab === "overview" 
              ? "border-amber-500 text-slate-900 dark:text-white" 
              : "border-transparent text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
          }`}
        >
          <div className="flex items-center gap-1.5">
            <Activity size={13} />
            <span>Geral e Conexão</span>
          </div>
        </button>

        <button
          onClick={() => setActiveSubTab("schemas")}
          className={`px-4 py-2 border-b-2 font-bold tracking-wide text-[11px] transition-all whitespace-nowrap ${
            activeSubTab === "schemas" 
              ? "border-amber-500 text-slate-900 dark:text-white" 
              : "border-transparent text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
          }`}
        >
          <div className="flex items-center gap-1.5">
            <Layers size={13} />
            <span>Estruturas Disponíveis</span>
          </div>
        </button>

        <button
          onClick={() => setActiveSubTab("sql")}
          className={`px-4 py-2 border-b-2 font-bold tracking-wide text-[11px] transition-all whitespace-nowrap ${
            activeSubTab === "sql" 
              ? "border-amber-500 text-slate-900 dark:text-white" 
              : "border-transparent text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
          }`}
        >
          <div className="flex items-center gap-1.5">
            <FileCode size={13} />
            <span>Script de Migração SQL</span>
          </div>
        </button>

        <button
          onClick={() => setActiveSubTab("terminal")}
          className={`px-4 py-2 border-b-2 font-bold tracking-wide text-[11px] transition-all whitespace-nowrap ${
            activeSubTab === "terminal" 
              ? "border-amber-500 text-slate-900 dark:text-white" 
              : "border-transparent text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
          }`}
        >
          <div className="flex items-center gap-1.5">
            <TerminalIcon size={13} />
            <span>Terminal de Output</span>
          </div>
        </button>
      </div>

      {/* Renders Active Subtab view */}
      <div id="db-subtab-viewer" className="grid grid-cols-1 gap-6">

        {/* tab 1: OVERVIEW & CONNECTIVITY */}
        {activeSubTab === "overview" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Credentials Card & Status */}
            <div className="lg:col-span-2 bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-xs space-y-4">
              
              {/* Migration Applied Alert Banner */}
              {dbStatus?.appliedMigrations && dbStatus.appliedMigrations.length > 0 && (
                <div className="p-4 rounded-xl border border-emerald-500/20 bg-emerald-500/5 text-slate-800 dark:text-slate-200 animate-fade-in">
                  <div className="flex gap-2.5">
                    <CheckCircle size={16} className="shrink-0 mt-0.5 text-emerald-500" />
                    <div className="space-y-1">
                      <span className="font-extrabold uppercase tracking-wider block text-[10px] text-emerald-600 dark:text-emerald-400">
                        Migração Existente Detectada
                      </span>
                      <p className="font-semibold leading-relaxed text-xs text-slate-500 dark:text-slate-400">
                        As migrações físicas e regras de segurança na nuvem já foram executadas e se encontram ativas nesta sessão. Você pode forçar a re-execução caso precise reinstanciar permissões RLS.
                      </p>
                      <button
                        type="button"
                        onClick={handleApplyMigration}
                        disabled={applyingMigration}
                        className="mt-2 inline-flex items-center gap-1 px-3 py-1 bg-rose-500 hover:bg-rose-600 text-white rounded-lg hover:bg-emerald-600 font-extrabold transition text-[10px] disabled:opacity-40"
                      >
                        <RefreshCw size={10} className={applyingMigration ? "animate-spin" : ""} />
                        <span>Reaplicar / Forçar Sincronia</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                <Link2 className="text-slate-400" size={16} />
                <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 uppercase tracking-wider">Credenciais no Ambiente (.env)</h3>
              </div>

              <div className="space-y-3">
                {/* VITE_SUPABASE_URL */}
                <div>
                  <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block mb-1">SUPABASE_URL (Referência REST API)</span>
                  <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-900/50 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800">
                    <Key size={13} className="text-slate-400 shrink-0" />
                    {hasCredentials ? (
                      <span className="font-mono text-xs text-sky-400 tracking-wider truncate font-semibold">
                        {dbStatus?.url}
                      </span>
                    ) : (
                      <span className="font-mono text-xs text-slate-400 italic">VITE_SUPABASE_URL está ausente do arquivo .env local</span>
                    )}
                  </div>
                </div>

                {/* VITE_SUPABASE_ANON_KEY */}
                <div>
                  <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest block mb-1">SUPABASE_ANON_KEY (Gateway com Políticas RLS ativas)</span>
                  <div className="flex items-center gap-2 bg-slate-50 dark:bg-slate-900/50 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800">
                    <Key size={13} className="text-slate-400 shrink-0" />
                    {hasCredentials ? (
                      <span className="font-mono text-xs text-slate-400 tracking-wide font-semibold truncate">
                        {dbStatus?.key}
                      </span>
                    ) : (
                      <span className="font-mono text-xs text-slate-400 italic">VITE_SUPABASE_ANON_KEY está ausente do arquivo .env</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="py-2.5 px-3 rounded-xl bg-amber-500/5 border border-amber-500/10 text-slate-400 leading-relaxed font-semibold">
                <div className="flex items-start gap-1.5">
                  <ShieldCheck size={14} className="text-amber-500 shrink-0 mt-0.5" />
                  <span>
                    <strong>Segurança Absoluta:</strong> No Supabase, o tráfego que consome a chave do cliente passa obrigatoriamente pelas políticas de RLS. Foram criados filtros granulares com base no cargo corporativo do usuário ativo vinculados aos tokens criptográficos.
                  </span>
                </div>
              </div>

              <div className="flex justify-between items-center pt-2">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
                  <span className="font-semibold text-slate-500">Mecanismo Local SQLite/JSON Operacional</span>
                </div>

                <button
                  type="button"
                  disabled={!hasCredentials || testingConnection}
                  onClick={handleTestConnection}
                  className="flex items-center gap-1.5 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 font-bold rounded-xl transition text-slate-800 dark:text-slate-200 disabled:opacity-45 disabled:pointer-events-none"
                >
                  {testingConnection ? (
                    <RefreshCw size={14} className="animate-spin text-amber-500" />
                  ) : (
                    <Activity size={14} />
                  )}
                  <span>Testar Conexão Supabase</span>
                </button>
              </div>

              {/* Connection Response Info Box */}
              {connectionResult && (
                <div className={`p-4 rounded-xl border transition animate-fade-in ${
                  connectionResult.success 
                    ? "bg-emerald-500/5 border-emerald-500/20 text-emerald-600 dark:text-emerald-400" 
                    : "bg-rose-500/5 border-rose-500/20 text-rose-600 dark:text-rose-400"
                }`}>
                  <div className="flex gap-2">
                    {connectionResult.success ? (
                      <CheckCircle size={16} className="shrink-0 mt-0.5" />
                    ) : (
                      <XOctagon size={16} className="shrink-0 mt-0.5" />
                    )}
                    <div>
                      <span className="font-extrabold uppercase tracking-wider block text-[10px]">
                        {connectionResult.success ? "Conexão Estabelecida com Sucesso!" : "Falha na Comunicação de Rede"}
                      </span>
                      <p className="font-semibold leading-relaxed mt-1 text-xs">
                        {connectionResult.message}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Sidebar Stats and Applied Status */}
            <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-xs space-y-4">
              <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800/80 pb-3">
                <ShieldCheck className="text-slate-400" size={16} />
                <h3 className="font-bold text-xs uppercase tracking-widest leading-none">Status das Migrações</h3>
              </div>

              <div id="migration-track-box" className="space-y-4">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-400">Total Migrações SQL</span>
                  <span className="font-mono font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded text-[10px]">
                    1 Script Consolidado
                  </span>
                </div>

                <div className="space-y-2.5">
                  <span className="text-[10px] uppercase font-extrabold text-slate-400 block tracking-wider">Histórico de Aplicação</span>
                  
                  {dbStatus?.appliedMigrations && dbStatus.appliedMigrations.length > 0 ? (
                    dbStatus.appliedMigrations.map((m: any, idx: number) => (
                      <div key={m.id || idx} className="p-3 bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-xl space-y-1 animate-fade-in text-[11px]">
                        <div className="flex items-center justify-between font-extrabold">
                          <span className="text-slate-800 dark:text-slate-200 truncate">{m.filename}</span>
                          <span className="text-[8px] px-1.5 py-0.5 rounded uppercase font-black bg-emerald-500/10 text-emerald-500 tracking-wider shrink-0">
                            ATIVA
                          </span>
                        </div>
                        <div className="text-[10px] text-slate-400 font-semibold">{m.details}</div>
                        <div className="text-[9px] font-mono text-slate-500 flex justify-between pt-1">
                          <span>Executora: {m.status}</span>
                          <span>{new Date(m.appliedAt).toLocaleDateString("pt-BR")} {new Date(m.appliedAt).toLocaleTimeString("pt-BR", { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 border-dashed text-center text-slate-400 space-y-2 leading-relaxed">
                      <AlertTriangle className="mx-auto text-amber-500/80" size={18} />
                      <p className="font-semibold text-xs">Nenhuma migração aplicada até o momento.</p>
                      <p className="text-[10px]">Clique em <strong>"Aplicar Migração SQL"</strong> acima para criar e preparar o ambiente relacional.</p>
                    </div>
                  )}
                </div>

                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900 text-slate-400 text-[10px] leading-relaxed font-semibold">
                  <HelpCircle size={14} className="inline mr-1 text-slate-400 shrink-0" />
                  <span>A migração 'supabase.sql' cria filtros de nível de linha em todos os módulos para impedir vazamento de dados confidenciais por concorrentes do segmento.</span>
                </div>
              </div>
            </div>

          </div>
        )}

        {/* tab 2: TABLE SCHEMA LIST */}
        {activeSubTab === "schemas" && (
          <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-1.5">
                <Layers className="text-slate-400" size={16} />
                <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 uppercase tracking-wider">Esquemas Estruturados de Tabelas</h3>
              </div>
              <span className="font-mono text-xs bg-slate-100 dark:bg-slate-800 text-slate-500 px-2.5 py-0.5 rounded font-extrabold uppercase">
                13 Seções Declaradas
              </span>
            </div>

            <p className="text-[11px] text-slate-400 max-w-3xl leading-relaxed">
              Dicionário técnico com as entidades e estruturas relacionais de compliance projetadas no script SQL. Todas possuem políticas RLS ativas para garantir a integridade.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {migrationDetails?.sections.map((section: any) => (
                <div key={section.id} className="p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/10 space-y-2 flex flex-col justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="bg-slate-200/80 dark:bg-slate-800 text-slate-500 text-[8px] font-mono tracking-widest font-extrabold px-1.5 py-0.5 rounded">
                        {section.id.toUpperCase()}
                      </span>
                      <span className="text-[9px] text-emerald-500 font-bold flex items-center gap-1">
                        <CheckCircle size={10} />
                        Pronto para RLS
                      </span>
                    </div>
                    <span className="font-bold text-xs text-slate-800 dark:text-slate-200 leading-tight block">
                      {section.title}
                    </span>
                  </div>

                  <span className="text-[10px] text-slate-400 font-semibold leading-relaxed pt-1 border-t border-slate-150/50 dark:border-slate-800/60 font-mono text-[9px] block">
                    {section.id === "s1" && "ENUM: custom_user_role"}
                    {section.id === "s2" && "TABLE: profiles"}
                    {section.id === "s33" && "TABLE: settings"}
                    {section.id === "s3" && "TABLE: leads, lead_items"}
                    {section.id === "s4" && "TABLE: gold_quotes"}
                    {section.id === "s5" && "TABLE: evaluations"}
                    {section.id === "s6" && "TABLE: purchases"}
                    {section.id === "s7" && "TABLE: inventory"}
                    {section.id === "s8" && "TABLE: financial_entries"}
                    {section.id === "s9" && "TABLE: tasks, task_comments"}
                    {section.id === "s10" && "TABLE: audit_logs"}
                    {section.id === "s11" && "POLICIES: rls_enforce_cargo"}
                    {section.id === "s12" && "TRIGGER: trigger_sync_user"}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* tab 3: SQL FILE VIEWER */}
        {activeSubTab === "sql" && (
          <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-1.5">
                <FileCode className="text-slate-400" size={16} />
                <div>
                  <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 uppercase tracking-wider">Visualizador do Lote SQL</h3>
                  <span className="text-[10px] text-slate-500 font-mono mt-0.5 block">{migrationDetails?.filePath}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCopyToClipboard}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-xs font-semibold rounded-lg transition"
              >
                {copiedIndex ? <Check size={14} className="text-emerald-500" /> : <Copy size={14} />}
                <span>{copiedIndex ? "Copiado!" : "Copiar SQL Script"}</span>
              </button>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
              <div className="bg-slate-100 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-805 px-4 py-2 flex items-center justify-between">
                <span className="font-mono text-[10px] text-slate-400 font-bold uppercase tracking-wider">supabase.sql</span>
                <span className="text-[10px] text-slate-400 font-bold bg-slate-200 dark:bg-slate-800 px-1.5 py-0.2 rounded uppercase">
                  {(migrationDetails?.content.length || 0).toLocaleString("pt-BR")} caract.
                </span>
              </div>
              <div className="font-mono text-xs dark:bg-[#0c0f16] bg-slate-50/50 p-4 max-h-[480px] overflow-y-auto leading-relaxed overflow-x-auto text-slate-600 dark:text-slate-300">
                <pre>{migrationDetails?.content || "Carregando código..."}</pre>
              </div>
            </div>
          </div>
        )}

        {/* tab 4: TERMINAL CONSOLE LOGS */}
        {activeSubTab === "terminal" && (
          <div className="bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 p-5 rounded-2xl shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-1.5">
                <TerminalIcon className="text-amber-500" size={16} />
                <h3 className="font-bold text-sm text-slate-900 dark:text-slate-100 uppercase tracking-wider">Terminal do Sistema de Migrações</h3>
              </div>

              {applyingMigration && (
                <span className="flex items-center gap-1.5 text-[10px] font-extrabold text-amber-500 animate-pulse tracking-widest uppercase">
                  <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
                  Gravando esquemas...
                </span>
              )}
            </div>

            <p className="text-[11px] text-slate-400 leading-relaxed font-semibold">
              Logs detalhados de auditoria técnica das migrações de dados simuladas no servidor ou executadas no banco de dados do Supabase.
            </p>

            <div className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
              <div className="bg-slate-100 dark:bg-[#161922] border-b border-slate-200 dark:border-slate-800 px-4 py-2 flex items-center justify-between">
                <div className="flex gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shrink-0" />
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0" />
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shrink-0" />
                </div>
                <span className="font-mono text-[9px] text-slate-400 font-extrabold tracking-widest uppercase">CONSOLE OPERACIONAL MIGRATOR</span>
              </div>
              
              <div className="font-mono text-[11px] leading-relaxed bg-slate-950 p-5 text-emerald-400 max-h-[350px] min-h-[160px] overflow-y-auto space-y-1.5 scrollbar-thin scrollbar-thumb-amber-500/10">
                {migrationLogs.length === 0 ? (
                  <span className="text-slate-500 italic block">Nenhum log gravado nesta sessão. Clique em "Aplicar Migração SQL" para visualizar.</span>
                ) : (
                  migrationLogs.map((log, index) => {
                    let textClass = "text-emerald-400";
                    if (!log) return null;
                    if (log.includes("[ERROR]")) textClass = "text-rose-500 font-extrabold";
                    if (log.includes("[WARNING]")) textClass = "text-amber-400 font-semibold";
                    if (log.includes("[INFO]")) textClass = "text-sky-400";
                    if (log.includes("[SUCCESS]")) textClass = "text-emerald-300 font-extrabold";
                    if (log.includes("[SISTEMA]")) textClass = "text-slate-400 font-semibold";
                    
                    return (
                      <div key={index} className={`${textClass} whitespace-pre-wrap`}>
                        {log}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        )}

      </div>

    </div>
  );
}
