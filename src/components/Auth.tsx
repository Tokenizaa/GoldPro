/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  Lock, 
  Coins, 
  ArrowRight, 
  UserCheck, 
  ShieldCheck, 
  Sparkles,
  Award
} from "lucide-react";
import { UserProfile } from "../types";

interface AuthProps {
  profiles: UserProfile[];
  onLogin: (email: string) => Promise<boolean>;
}

export default function Auth({ profiles, onLogin }: AuthProps) {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleManualLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setErrorMsg("");
    setLoading(true);
    
    const ok = await onLogin(email.trim().toLowerCase());
    setLoading(false);
    
    if (!ok) {
      setErrorMsg("E-mail não localizado na base corporativa da GoldCRM.");
    }
  };

  const handleShortcutLoginClick = async (profileEmail: string) => {
    setErrorMsg("");
    setLoading(true);
    const ok = await onLogin(profileEmail.toLowerCase());
    setLoading(false);
    if (!ok) {
      setErrorMsg("E-mail do atalho inválido.");
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center items-center p-4 relative overflow-hidden select-none select-none text-xs text-slate-800 dark:text-slate-200">
      
      {/* Decorative floating blur graphics */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-yellow-500/5 rounded-full blur-3xl pointer-events-none" />

      {/* Main Box frame */}
      <div className="w-full max-w-md bg-linear-to-b from-slate-900 to-slate-950 border border-slate-800 rounded-3xl p-8 relative shadow-2xl space-y-6">
        
        {/* Logo and brand introduction */}
        <div className="text-center space-y-2">
          <div className="w-12 h-12 bg-linear-to-tr from-amber-500 to-amber-300 rounded-2xl flex items-center justify-center mx-auto shadow-lg shadow-amber-500/10">
            <Coins size={24} className="text-slate-950" />
          </div>
          
          <div className="space-y-1">
            <h1 className="text-xl font-extrabold text-white tracking-tight leading-none uppercase">GOLDCRM <span className="text-amber-400">PRO</span></h1>
            <p className="text-[10px] text-amber-400 font-extrabold uppercase tracking-widest block">Mesa Digital de Compras de Joias S/A</p>
            <p className="text-slate-400 text-[11px] leading-relaxed">Gerencie captações de leads, faça avaliações computorizadas com IA do Gemini, e emita contratos regulamentares instantâneos.</p>
          </div>
        </div>

        {/* Email form sign-in */}
        <form onSubmit={handleManualLoginSubmit} className="space-y-3 pt-2">
          <div className="space-y-1">
            <label className="block text-[10px] uppercase font-bold text-slate-400">Canal de E-mail Corporativo</label>
            <div className="relative">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Ex: master@goldcrm.com"
                className="w-full pl-3 pr-10 py-2.5 text-xs rounded-xl border border-slate-800 bg-slate-900 text-white placeholder-slate-500 focus:outline-hidden focus:ring-1 focus:ring-amber-500 font-semibold"
              />
              <Lock size={14} className="absolute right-3 top-3.5 text-slate-500" />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 disabled:bg-slate-800 text-slate-950 font-black rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-md shadow-amber-500/10 cursor-pointer"
          >
            <span>{loading ? "Processando Credenciais..." : "Acessar Plataforma GoldCRM"}</span>
            <ArrowRight size={14} />
          </button>

          {errorMsg && (
            <p className="text-[11px] text-red-400 font-semibold text-center mt-1">{errorMsg}</p>
          )}
        </form>

        {/* Dynamic Shortcut Profile Logins list (Amazing UX for demonstration!) */}
        <div className="space-y-2 border-t border-slate-800 pt-5">
          <span className="block text-[10px] uppercase font-extrabold text-slate-400 tracking-wide text-center">Atalhos de Perfis Comissionados</span>
          <p className="text-[10px] text-slate-500 text-center leading-none">Clique em um perfil para testar as heranças de níveis de acesso RLS:</p>
          
          <div className="space-y-2 pt-2">
            {profiles.map((profile) => (
              <button
                key={profile.id}
                type="button"
                onClick={() => handleShortcutLoginClick(profile.email)}
                className="w-full p-2.5 bg-white/5 hover:bg-white/10 dark:bg-white/5 border border-white/5 hover:border-amber-500/20 rounded-xl flex items-center justify-between text-left transition text-xs"
              >
                <div className="flex items-center gap-2.5">
                  <img src={profile.avatarUrl} alt="" className="w-7 h-7 rounded-full object-cover shrink-0" />
                  <div>
                    <span className="font-extrabold text-slate-200 block truncate leading-none">{profile.name}</span>
                    <span className="text-[9px] text-slate-400 block truncate mt-0.5">{profile.email}</span>
                  </div>
                </div>

                <span className="bg-amber-500/10 border border-amber-500/20 text-amber-400 text-[8px] font-bold px-2 py-0.5 rounded capitalize font-mono shrink-0">
                  {profile.role.replace("_", " ")}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Footer info lock indicator representation */}
        <div className="text-center text-slate-600 text-[10px] pt-2 border-t border-slate-900/60 flex items-center justify-center gap-1">
          <ShieldCheck size={12} className="text-emerald-500" />
          <span>Servidores Seguros SSL com Criptografia SHA-256</span>
        </div>

      </div>

    </div>
  );
}
