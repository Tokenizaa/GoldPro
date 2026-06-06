/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  TrendingUp, 
  Users, 
  Calculator, 
  FileText, 
  Layers, 
  DollarSign, 
  ShieldAlert, 
  Settings, 
  LogOut, 
  Sun, 
  Moon, 
  Menu, 
  X,
  Bell,
  CheckSquare,
  Briefcase,
  Database
} from "lucide-react";
import { useTheme } from "./ThemeContext";
import { UserProfile, SystemNotification } from "../types";

export type ActiveTab = 
  | "dashboard" 
  | "crm" 
  | "evaluator" 
  | "purchases" 
  | "inventory" 
  | "finance" 
  | "customers" 
  | "tasks" 
  | "audit" 
  | "settings"
  | "database";

interface SidebarProps {
  activeTab: ActiveTab;
  setActiveTab: (tab: ActiveTab) => void;
  user: UserProfile;
  onLogout: () => void;
  notifications: SystemNotification[];
  onMarkNotificationsRead: () => void;
}

export default function Sidebar({ 
  activeTab, 
  setActiveTab, 
  user, 
  onLogout, 
  notifications,
  onMarkNotificationsRead 
}: SidebarProps) {
  const { theme, toggleTheme } = useTheme();
  const [isOpen, setIsOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);

  const unreadNotifications = notifications.filter(n => !n.read);

  const menuItems = [
    { id: "dashboard", label: "Dashboard Executivo", icon: TrendingUp, roles: ["admin_master", "gerente", "financeiro", "comprador", "avaliador"] },
    { id: "crm", label: "CRM Pipeline Kanban", icon: Layers, roles: ["admin_master", "gerente", "comprador", "atendente"] },
    { id: "evaluator", label: "Módulo de Avaliação 24K", icon: Calculator, roles: ["admin_master", "gerente", "comprador", "avaliador"] },
    { id: "purchases", label: "Compras e Contratos", icon: FileText, roles: ["admin_master", "gerente", "comprador", "financeiro"] },
    { id: "inventory", label: "Estoque de Ouro", icon: Briefcase, roles: ["admin_master", "gerente", "financeiro"] },
    { id: "finance", label: "Fluxo de Caixa", icon: DollarSign, roles: ["admin_master", "gerente", "financeiro"] },
    { id: "customers", label: "Clientes", icon: Users, roles: ["admin_master", "gerente", "comprador", "atendente", "avaliador"] },
    { id: "tasks", label: "Tarefas Internas", icon: CheckSquare, roles: ["admin_master", "gerente", "comprador", "avaliador", "financeiro", "atendente"] },
    { id: "audit", label: "Painel de Auditoria", icon: ShieldAlert, roles: ["admin_master", "gerente"] },
    { id: "settings", label: "Parâmetros e Equipe", icon: Settings, roles: ["admin_master", "gerente"] },
    { id: "database", label: "Banco de Dados & RLS", icon: Database, roles: ["admin_master", "gerente"] },
  ];

  const allowedItems = menuItems.filter(item => item.roles.includes(user.role));

  const getRoleLabel = (role: string) => {
    switch (role) {
      case "admin_master": return "Admin Master";
      case "gerente": return "Gerente Geral";
      case "comprador": return "Comprador Sênior";
      case "avaliador": return "Avaliador Técnico";
      case "financeiro": return "Dir. Financeiro";
      case "atendente": return "Atendente";
      default: return role;
    }
  };

  const getRoleBadgeClass = (role: string) => {
    switch (role) {
      case "admin_master": return "bg-red-500/10 text-red-500 border-red-500/20";
      case "gerente": return "bg-amber-500/10 text-amber-500 border-amber-500/20";
      case "comprador": return "bg-emerald-500/10 text-emerald-500 border-emerald-500/20";
      case "avaliador": return "bg-sky-500/10 text-sky-500 border-sky-500/20";
      case "financeiro": return "bg-purple-500/10 text-purple-500 border-purple-500/20";
      default: return "bg-slate-500/10 text-slate-500 border-slate-500/20";
    }
  };

  return (
    <>
      {/* Mobile Top Bar */}
      <header className="md:hidden flex items-center justify-between px-4 py-3 bg-white dark:bg-[#16191F] border-b border-slate-200 dark:border-slate-800 sticky top-0 z-40 transition-colors">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#D4AF37] to-[#8A6D3B] flex items-center justify-center shadow-lg shadow-amber-500/20">
            <span className="font-bold text-black text-xs">AU</span>
          </div>
          <span className="font-bold tracking-tight text-slate-900 dark:text-white text-md">GoldCRM <span className="text-[#D4AF37]">Pro</span></span>
        </div>
        <div className="flex items-center gap-2">
          <button 
            type="button"
            onClick={toggleTheme}
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            {theme === "light" ? <Moon size={18} /> : <Sun size={18} />}
          </button>
          <button 
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            className="p-2 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
          >
            {isOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </header>

      {/* Main Sidebar Wrapper */}
      <aside className={`
        fixed inset-y-0 left-0 z-30 w-64 bg-white dark:bg-[#16191F] shadow-xl md:shadow-none border-r border-slate-200 dark:border-slate-800 flex flex-col justify-between transform transition-transform duration-300 ease-in-out md:translate-x-0 md:static md:h-screen
        ${isOpen ? "translate-x-0" : "-translate-x-full"}
      `}>
        <div className="flex flex-col flex-1 min-h-0">
          {/* Brand Header */}
          <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div id="company-logo" className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#D4AF37] to-[#8A6D3B] flex items-center justify-center shadow-lg shadow-amber-500/20">
                <span className="font-black text-black text-sm">Au</span>
              </div>
              <div>
                <h1 className="font-extrabold tracking-tight text-slate-900 dark:text-white text-md">GoldCRM <span className="text-[#D4AF37]">Pro</span></h1>
                <p className="text-[10px] uppercase tracking-widest text-[#D4AF37] font-bold">SAAS CORPORATIVO</p>
              </div>
            </div>
          </div>

          {/* User Profile Info Card */}
          <div className="p-4 mx-3 my-4 rounded-xl border border-slate-100 dark:border-slate-800/50 bg-slate-50/50 dark:bg-slate-900/40 relative">
            <div className="flex items-center gap-3">
              <img 
                src={user.avatarUrl || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=50&q=80"} 
                alt="Avatar" 
                className="w-10 h-10 rounded-xl object-cover ring-2 ring-amber-500/20"
              />
              <div className="overflow-hidden">
                <h4 className="font-semibold text-xs text-slate-800 dark:text-slate-200 truncate">{user.name}</h4>
                <p className="text-[10px] text-slate-400 truncate mb-1">{user.email}</p>
                <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[9px] font-bold border ${getRoleBadgeClass(user.role)}`}>
                  {getRoleLabel(user.role)}
                </span>
              </div>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto">
            {allowedItems.map((item) => {
              const IconComp = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  id={`nav-link-${item.id}`}
                  onClick={() => {
                    setActiveTab(item.id as ActiveTab);
                    setIsOpen(false);
                  }}
                  className={`
                    w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-semibold tracking-wide transition-all duration-150 group
                    ${isActive 
                      ? "bg-amber-500 text-slate-900 shadow-md shadow-amber-500/15" 
                      : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-white"
                    }
                  `}
                >
                  <IconComp size={16} className={`${isActive ? "text-slate-900" : "text-slate-400 group-hover:text-slate-900 dark:group-hover:text-white transition"}`} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Footer Area */}
        <div className="p-3 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/20">
          <div className="flex items-center justify-between gap-2 px-2 py-1 relative">
            <div className="flex items-center gap-1.5">
              {/* Notification Bell */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setShowNotifications(!showNotifications);
                    if (unreadNotifications.length > 0) {
                      onMarkNotificationsRead();
                    }
                  }}
                  className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition relative"
                >
                  <Bell size={16} />
                  {unreadNotifications.length > 0 && (
                    <span id="notification-pulse" className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full animate-pulse" />
                  )}
                </button>

                {/* Notifications Dropdown menu popup */}
                {showNotifications && (
                  <div className="absolute bottom-11 left-0 w-64 bg-white dark:bg-[#111827] rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xl z-50 p-3 max-h-72 overflow-y-auto animate-fade-in text-xs">
                    <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100 dark:border-slate-800">
                      <span className="font-bold text-slate-800 dark:text-slate-200">Notificações Recentes</span>
                      {unreadNotifications.length > 0 && (
                        <span className="bg-red-500/10 text-red-500 text-[9px] font-bold px-1.5 py-0.5 rounded">
                          {unreadNotifications.length} Novas
                        </span>
                      )}
                    </div>
                    {notifications.length === 0 ? (
                      <p className="text-slate-400 text-center py-4">Nenhuma notificação.</p>
                    ) : (
                      <div className="space-y-2">
                        {notifications.slice(0, 5).map((n) => (
                          <div key={n.id} className={`p-2 rounded-lg border leading-tight ${n.read ? "bg-slate-50 dark:bg-slate-900/30 border-transparent text-slate-500" : "bg-amber-500/5 dark:bg-amber-500/5 border-amber-500/10 text-slate-800 dark:text-slate-200"}`}>
                            <div className="font-semibold text-[11px] mb-0.5">{n.title}</div>
                            <div className="text-[10px] opacity-90">{n.message}</div>
                            <div className="text-[8px] text-slate-400 mt-1">{new Date(n.createdAt).toLocaleTimeString("pt-BR", { hour: '2-digit', minute: '2-digit' })}</div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Theme Toggle Button */}
              <button
                type="button"
                onClick={toggleTheme}
                title="Alternar Tema Escuro"
                className="p-2 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              >
                {theme === "light" ? <Moon size={16} /> : <Sun size={16} />}
              </button>
            </div>

            {/* Logout button */}
            <button
              type="button"
              id="logout-button"
              onClick={onLogout}
              className="flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-bold text-red-500/80 hover:text-red-500 hover:bg-red-500/5 dark:hover:bg-red-500/10 rounded-lg transition"
            >
              <LogOut size={14} />
              <span>Sair</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Dimmed Overlay on Mobile when open */}
      {isOpen && (
        <div 
          onClick={() => setIsOpen(false)}
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-20 md:hidden"
        />
      )}
    </>
  );
}
