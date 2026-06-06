/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { ThemeProvider } from "./components/ThemeContext";
import Sidebar from "./components/Sidebar";
import Dashboard from "./components/Dashboard";
import CRM from "./components/CRM";
import Evaluator from "./components/Evaluator";
import Purchases from "./components/Purchases";
import Inventory from "./components/Inventory";
import Finance from "./components/Finance";
import Customers from "./components/Customers";
import Tasks from "./components/Tasks";
import Settings from "./components/Settings";
import Audit from "./components/Audit";
import Auth from "./components/Auth";
import DBManager from "./components/DBManager";
import { ApiService } from "./services/api";
import { 
  Lead, 
  Purchase, 
  FinancialEntry, 
  GoldQuote, 
  InventoryItem, 
  Task, 
  SystemNotification, 
  SystemSettings, 
  AuditLog, 
  UserProfile 
} from "./types";
import { 
  Coins, 
  X, 
  CheckCircle, 
  CreditCard, 
  ShieldCheck, 
  Clock 
} from "lucide-react";

export default function App() {
  // Navigation tab
  const [activeTab, setActiveTab] = useState<
    "dashboard" | "crm" | "evaluator" | "purchases" | "inventory" | "finance" | "customers" | "tasks" | "settings" | "audit" | "database"
  >("dashboard");

  const [crmSearchFilter, setCrmSearchFilter] = useState("");

  const handleNavigateToTab = (tab: any, filters?: any) => {
    setActiveTab(tab);
    if (tab === "crm") {
      if (filters && filters.crmStatus) {
        setCrmSearchFilter(filters.crmStatus);
      } else if (filters && filters.crmSearch) {
        setCrmSearchFilter(filters.crmSearch);
      } else {
        setCrmSearchFilter("");
      }
    }
  };

  const [datasetLoading, setDatasetLoading] = useState(true);

  // Authentication profile state
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [profiles, setProfiles] = useState<UserProfile[]>([]);

  // System raw states
  const [leads, setLeads] = useState<Lead[]>([]);
  const [purchases, setPurchases] = useState<Purchase[]>([]);
  const [financeEntries, setFinanceEntries] = useState<FinancialEntry[]>([]);
  const [quotes, setQuotes] = useState<GoldQuote[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [notifications, setNotifications] = useState<SystemNotification[]>([]);
  const [settings, setSettings] = useState<SystemSettings>({
    goldBaselinePrice24K: 401.50,
    idealMarginPct: 25,
    minMarginPct: 15,
    maxMarginPct: 40,
    operationalFeePct: 4.5,
    whatsappGreetingTemplate: "",
    receiptObservationDisclaimer: ""
  });
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);

  // User custom notifications (toasts) state
  const [toasts, setToasts] = useState<{ id: string; message: string; type: "success" | "error" | "info" }[]>([]);

  const showToast = (message: string, type: "success" | "error" | "info" = "success") => {
    const id = Math.random().toString(36).substr(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  // Global triggers
  const [purchaseDrawerLead, setPurchaseDrawerLead] = useState<Lead | null>(null);
  const [paymentMethod, setPaymentMethod] = useState("PIX");
  const [finalPurchasePrice, setFinalPurchasePrice] = useState(0);
  const [paymentProcessing, setPaymentProcessing] = useState(false);

  // Initial load profiles list
  useEffect(() => {
    async function loadInitialProfiles() {
      try {
        const uProfiles = await ApiService.getProfiles();
        setProfiles(uProfiles);
        
        // Auto sign-in master for demonstrations
        const master = uProfiles.find(p => p.role === "admin_master") || uProfiles[0];
        if (master) {
          setCurrentUser(master);
        }
      } catch (err) {
        console.error("Insucesso ao carregar perfis", err);
      }
    }
    loadInitialProfiles();
  }, []);

  // Sync data trigger on mount or login change
  useEffect(() => {
    if (!currentUser) return;
    fetchDataset();
  }, [currentUser]);

  const fetchDataset = async () => {
    setDatasetLoading(true);
    try {
      const [
        dsLeads,
        dsPurchases,
        dsFinance,
        dsQuotes,
        dsInventory,
        dsTasks,
        dsNotifications,
        dsSettings,
        dsAudit
      ] = await Promise.all([
        ApiService.getLeads(),
        ApiService.getPurchases(),
        ApiService.getFinancialEntries(),
        ApiService.getGoldQuotes(),
        ApiService.getInventory(),
        ApiService.getTasks(),
        ApiService.getNotifications(),
        ApiService.getSettings(),
        ApiService.getAuditLogs()
      ]);

      setLeads(dsLeads);
      setPurchases(dsPurchases);
      setFinanceEntries(dsFinance);
      setQuotes(dsQuotes);
      setInventory(dsInventory);
      setTasks(dsTasks);
      setNotifications(dsNotifications);
      setSettings(dsSettings);
      setAuditLogs(dsAudit);
    } catch (err) {
      console.error("Falha ao atualizar dados operacionais", err);
    } finally {
      // Small simulated response delay to let user experience beautiful skeleton loaders
      setTimeout(() => {
        setDatasetLoading(false);
      }, 500);
    }
  };

  // Auth triggers
  const handleLogin = async (email: string): Promise<boolean> => {
    try {
      const user = await ApiService.login(email);
      if (user) {
        setCurrentUser(user);
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  const handleLogout = async () => {
    await ApiService.logout();
    setCurrentUser(null);
  };

  // CRM Mutation Actions
  const handleAddLead = async (leadData: any) => {
    try {
      const fresh = await ApiService.addLead(leadData);
      await fetchDataset();
      showToast("Lead registrado com sucesso!");
      return fresh;
    } catch (err: any) {
      showToast(err.message, "error");
      throw err;
    }
  };

  const handleUpdateLead = async (id: string, leadData: any) => {
    try {
      const updated = await ApiService.updateLead(id, leadData);
      await fetchDataset();
      showToast("Alterações salvas no funil do lead!");
      return updated;
    } catch (err: any) {
      showToast(err.message, "error");
      throw err;
    }
  };

  const handleDeleteLead = async (id: string) => {
    try {
      await ApiService.deleteLead(id);
      await fetchDataset();
      showToast("Registro do lead excluído com sucesso.");
    } catch (err: any) {
      showToast(err.message, "error");
    }
  };

  // Evaluation Actions
  const handleAddQuote = async (val: number) => {
    try {
      const q = await ApiService.addGoldQuote(val);
      await fetchDataset();
      showToast(`Nova cotação de ouro cadastrada: R$ ${val}/g`);
      return q;
    } catch (err: any) {
      showToast(err.message, "error");
      throw err;
    }
  };

  const handleEvaluateObj = async (evalData: any) => {
    try {
      const ev = await ApiService.addEvaluation(evalData);
      await fetchDataset();
      return ev;
    } catch (err: any) {
      showToast(err.message, "error");
      throw err;
    }
  };

  // Finance Actions
  const handleAddFinancialEntry = async (entryData: any) => {
    try {
      const en = await ApiService.addFinancialEntry(entryData);
      await fetchDataset();
      showToast("Lançamento de fluxo de caixa gravado!");
      return en;
    } catch (err: any) {
      showToast(err.message, "error");
      throw err;
    }
  };

  // Inventory Stock Actions
  const handleUpdateStockStatus = async (itemId: string, status: InventoryItem["status"]) => {
    try {
      const s = await ApiService.updateInventoryStatus(itemId, status);
      await fetchDataset();
      showToast(`Ouro atualizado para status: ${status}`);
      return s;
    } catch (err: any) {
      showToast(err.message, "error");
      throw err;
    }
  };

  // Task Actions
  const handleAddTask = async (taskData: any) => {
    try {
      const t = await ApiService.addTask(taskData);
      await fetchDataset();
      showToast("Tarefa operativa delegada com sucesso!");
      return t;
    } catch (err: any) {
      showToast(err.message, "error");
      throw err;
    }
  };

  const handleUpdateTask = async (id: string, taskData: any) => {
    try {
      const t = await ApiService.updateTask(id, taskData);
      await fetchDataset();
      return t;
    } catch (err: any) {
      showToast(err.message, "error");
      throw err;
    }
  };

  const handleDeleteTask = async (id: string) => {
    try {
      await ApiService.deleteTask(id);
      await fetchDataset();
      showToast("Tarefa removida da agenda.");
    } catch (err: any) {
      showToast(err.message, "error");
    }
  };

  // Settings Actions
  const handleUpdateSettings = async (newSettings: Partial<SystemSettings>) => {
    try {
      const s = await ApiService.updateSettings(newSettings);
      await fetchDataset();
      showToast("Configurações operacionais gravadas!");
      return s;
    } catch (err: any) {
      showToast(err.message, "error");
      throw err;
    }
  };

  // Read notifications
  const handleMarkAsRead = async (id: string) => {
    await ApiService.markNotificationAsRead(id);
    await fetchDataset();
  };

  // Trigger Purchase settlement directly
  const handleOpenPurchaseSettlement = (lead: Lead) => {
    setPurchaseDrawerLead(lead);
    // Suggest price based on ideal target margins or items weights
    const totalW = lead.items.reduce((sum, item) => sum + item.weight, 0);
    const suggestedPay = totalW * 300 * 0.75; // average standard base price representation
    setFinalPurchasePrice(Math.round(suggestedPay));
  };

  const handleFinalizePurchaseSettlementSubmit = async () => {
    if (!purchaseDrawerLead) return;
    setPaymentProcessing(true);
    try {
      const pSummary = purchaseDrawerLead.items.map(i => `${i.type} (${i.weight}g)`).join(", ");
      await ApiService.addPurchase({
        leadId: purchaseDrawerLead.id,
        customerName: purchaseDrawerLead.name,
        customerCpf: purchaseDrawerLead.cpf || "000.000.000-00",
        itemsSummary: pSummary,
        totalPaid: finalPurchasePrice,
        paymentMethod: paymentMethod,
        responsibleName: currentUser?.name || "Mesa Operações"
      });

      showToast("Aporte liquidado com sucesso! Contrato gravado e ouro incorporado ao cofre do estoque!");
      setPurchaseDrawerLead(null);
      setActiveTab("purchases");
      await fetchDataset();
    } catch (err: any) {
      showToast("Erro no fechamento da transação bancária: " + err.message, "error");
    } finally {
      setPaymentProcessing(false);
    }
  };

  // If user is not authenticated, load signin wall
  if (!currentUser) {
    return (
      <ThemeProvider>
        <Auth profiles={profiles} onLogin={handleLogin} />
      </ThemeProvider>
    );
  }

  // Render requested page sections
  const renderTab = () => {
    switch (activeTab) {
      case "dashboard":
        return (
          <Dashboard 
            leads={leads} 
            purchases={purchases} 
            financeEntries={financeEntries} 
            profiles={profiles}
            onNavigateToTab={handleNavigateToTab}
            isLoading={datasetLoading}
          />
        );
      case "crm":
        return (
          <CRM 
            leads={leads} 
            profiles={profiles}
            onAddLead={handleAddLead}
            onUpdateLead={handleUpdateLead}
            onDeleteLead={handleDeleteLead}
            onOpenEvaluation={(lead) => {
              setActiveTab("evaluator");
            }}
            onOpenPurchase={handleOpenPurchaseSettlement}
            showToast={showToast}
            isLoading={datasetLoading}
            initialSearchTerm={crmSearchFilter}
          />
        );
      case "evaluator":
        return (
          <Evaluator 
            leads={leads} 
            quotes={quotes} 
            settings={settings}
            onAddQuote={handleAddQuote}
            onEvaluate={handleEvaluateObj}
            showToast={showToast}
          />
        );
      case "purchases":
        return <Purchases purchases={purchases} leads={leads} />;
      case "inventory":
        return <Inventory inventory={inventory} onUpdateStatus={handleUpdateStockStatus} showToast={showToast} />;
      case "finance":
        return <Finance entries={financeEntries} onAddEntry={handleAddFinancialEntry} showToast={showToast} />;
      case "customers":
        return <Customers leads={leads} purchases={purchases} />;
      case "tasks":
        return (
          <Tasks 
            tasks={tasks} 
            profiles={profiles} 
            onAddTask={handleAddTask}
            onUpdateTask={handleUpdateTask}
            onDeleteTask={handleDeleteTask}
            showToast={showToast}
          />
        );
      case "settings":
        return (
          <Settings 
            settings={settings} 
            profiles={profiles} 
            onUpdateSettings={handleUpdateSettings}
            showToast={showToast}
          />
        );
      case "audit":
        return <Audit logs={auditLogs} />;
      case "database":
        return <DBManager showToast={showToast} />;
      default:
        return <div className="text-center p-12 text-slate-400">Pág. em estruturação</div>;
    }
  };

  return (
    <ThemeProvider>
      <div className="flex min-h-screen bg-slate-50 dark:bg-[#0C0C0C] font-sans antialiased text-slate-800 dark:text-slate-100 selection:bg-amber-500/20">
        
        {/* Responsive collateral navigation sidebar */}
        <Sidebar 
          activeTab={activeTab} 
          setActiveTab={setActiveTab} 
          user={currentUser} 
          notifications={notifications}
          onMarkNotificationsRead={async () => {
            await ApiService.readAllNotifications();
            await fetchDataset();
          }}
          onLogout={handleLogout}
        />

        {/* Core application body canvas viewport */}
        <main className={`flex-1 min-w-0 p-4 lg:p-8 pt-20 lg:pt-8 space-y-6 ${activeTab === "crm" ? "max-w-full w-full px-4 md:px-6 lg:px-10" : "max-w-7xl mx-auto"}`}>
          {renderTab()}
        </main>

        {/* 1. COMPREHENSIVE SETTLEMENT PAYMENT DRAWER */}
        {purchaseDrawerLead && (
          <div className="fixed inset-0 z-50 overflow-hidden text-xs text-slate-800 dark:text-slate-200 animate-fade-in">
            <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-xs" onClick={() => setPurchaseDrawerLead(null)} />
            
            <div className="fixed inset-y-0 right-0 max-w-full pl-10 flex">
              <div className="w-screen max-w-md bg-white dark:bg-[#0f172a] h-full flex flex-col justify-between shadow-2xl relative border-l border-slate-200 dark:border-slate-800">
                
                {/* Header */}
                <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-900/30">
                  <div className="flex items-center gap-2">
                    <div className="p-2 bg-emerald-500/10 text-emerald-500 rounded-lg">
                      <Coins size={16} />
                    </div>
                    <div>
                      <h3 className="font-extrabold text-slate-900 dark:text-white uppercase leading-none">Fechamento do Contrato</h3>
                      <p className="text-[10px] text-slate-400 mt-0.5">Formalizar desembolso e integrar peças de ouro.</p>
                    </div>
                  </div>
                  <button onClick={() => setPurchaseDrawerLead(null)} className="p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg">
                    <X size={18} />
                  </button>
                </div>

                {/* Scope panel */}
                <div className="flex-1 overflow-y-auto p-5 space-y-5">
                  <div className="p-4 rounded-xl border border-dotted border-slate-200 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-900/40 space-y-2">
                    <span className="text-[9px] uppercase font-extrabold text-slate-400 block tracking-wide">Ficha Cadastral Vendedor</span>
                    <div>
                      <span className="font-extrabold text-slate-900 dark:text-white text-xs block truncate">{purchaseDrawerLead.name}</span>
                      <span className="font-mono text-slate-500 block">CPF: {purchaseDrawerLead.cpf || "000.000.000-00"}</span>
                      {purchaseDrawerLead.city && (
                        <span className="text-slate-400 block">{purchaseDrawerLead.city} ({purchaseDrawerLead.state})</span>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <span className="text-[9px] uppercase font-extrabold text-slate-400 block tracking-wide">Lote e Joias Negociadas</span>
                    <div className="space-y-2">
                      {purchaseDrawerLead.items.map((item, idx) => (
                        <div key={item.id} className="p-3 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/10 dark:bg-slate-900/20 flex justify-between items-center font-semibold">
                          <span>{idx+1}. {item.type} ({item.description})</span>
                          <span className="font-mono text-amber-500 font-bold">{item.weight}g ({item.karat}K)</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Método de Transferência de Fundos</label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setPaymentMethod("PIX")}
                        className={`p-2 rounded-lg border text-center font-bold font-semibold ${paymentMethod === "PIX" ? "border-emerald-500 bg-emerald-500/10 text-emerald-500" : "border-slate-200 dark:border-slate-800 text-slate-400"}`}
                      >
                        PIX Instantâneo
                      </button>
                      <button
                        type="button"
                        onClick={() => setPaymentMethod("TED")}
                        className={`p-2 rounded-lg border text-center font-bold font-semibold ${paymentMethod === "TED" ? "border-emerald-500 bg-emerald-500/10 text-emerald-500" : "border-slate-200 dark:border-slate-800 text-slate-400"}`}
                      >
                        TED Bancário
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1.5">Ajuste o Valor Acordado de Liquidação (R$)</label>
                    <div className="flex items-center gap-2 p-3 bg-slate-900 border border-slate-800 rounded-xl">
                      <span className="text-white font-black text-[15px]">R$</span>
                      <input
                        type="number"
                        value={finalPurchasePrice}
                        onChange={(e) => setFinalPurchasePrice(Number(e.target.value))}
                        className="flex-1 bg-transparent text-white font-black font-mono text-lg outline-hidden text-right"
                      />
                    </div>
                    <span className="text-[10px] text-slate-400 mt-1 block">Este desembolso deduzirá instantaneamente o saldo líquido operacional da mesa.</span>
                  </div>
                </div>

                {/* Call to actions footer */}
                <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/10 space-y-3">
                  <div className="flex items-center gap-1 text-[10px] text-emerald-500 font-bold justify-center">
                    <ShieldCheck size={13} />
                    <span>Transação Monitorada pelo Banco Central</span>
                  </div>

                  <button
                    type="button"
                    disabled={paymentProcessing}
                    onClick={handleFinalizePurchaseSettlementSubmit}
                    className="w-full py-3 bg-emerald-500 hover:bg-emerald-600 disabled:bg-slate-800 text-white font-black rounded-xl uppercase tracking-wider shadow-md shadow-emerald-500/10 cursor-pointer"
                  >
                    {paymentProcessing ? "Efetuando TED/PIX..." : "Confirmar TED/Pix e Concluir"}
                  </button>
                </div>

              </div>
            </div>
          </div>
        )}

        {/* Floating Toasts container */}
        <div className="fixed bottom-5 right-5 z-[100] space-y-2 pointer-events-none max-w-sm w-full">
          {toasts.map((toast) => (
            <div
              key={toast.id}
              className={`p-4 rounded-xl shadow-2xl border flex items-center justify-between text-xs font-bold animate-fade-in pointer-events-auto transition-all ${
                toast.type === "success"
                  ? "bg-slate-900 text-emerald-400 border-slate-800"
                  : toast.type === "error"
                  ? "bg-slate-900 text-rose-400 border-slate-800"
                  : "bg-slate-900 text-amber-400 border-slate-800"
              }`}
            >
              <div className="flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full shrink-0 ${
                  toast.type === "success" ? "bg-emerald-400" : toast.type === "error" ? "bg-rose-400" : "bg-amber-400"
                }`} />
                <span>{toast.message}</span>
              </div>
              <button
                onClick={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
                className="ml-3 text-slate-400 hover:text-slate-100 text-sm cursor-pointer"
              >
                ✕
              </button>
            </div>
          ))}
        </div>

      </div>
    </ThemeProvider>
  );
}
