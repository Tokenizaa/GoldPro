/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  CheckSquare, 
  Square, 
  Clock, 
  Plus, 
  Trash2, 
  User, 
  Tag, 
  AlertCircle,
  Calendar,
  X
} from "lucide-react";
import { Task, UserProfile } from "../types";

interface TasksProps {
  tasks: Task[];
  profiles: UserProfile[];
  onAddTask: (taskData: any) => Promise<any>;
  onUpdateTask: (id: string, taskData: any) => Promise<any>;
  onDeleteTask: (id: string) => Promise<any>;
  showToast?: (message: string, type?: "success" | "error" | "info") => void;
}

export default function Tasks({ tasks, profiles, onAddTask, onUpdateTask, onDeleteTask, showToast }: TasksProps) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [form, setForm] = useState({
    title: "",
    description: "",
    assigneeName: "Mesa",
    dueDate: "2026-06-06",
    priority: "Média" as "Alta" | "Média" | "Baixa"
  });

  const getPriorityColor = (prio: string) => {
    switch (prio) {
      case "Alta": return "bg-red-500/10 text-red-500 border-red-500/20";
      case "Média": return "bg-amber-500/10 text-amber-500 border-amber-500/20";
      case "Baixa": return "bg-slate-500/15 text-slate-500 border-slate-500/20";
      default: return "";
    }
  };

  const handleCreateTaskSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title) {
      if (showToast) showToast("Por favor adicione um título para a tarefa.", "error");
      else alert("Por favor adicione um título.");
      return;
    }
    await onAddTask(form);
    setForm({
      title: "",
      description: "",
      assigneeName: "Mesa",
      dueDate: "2026-06-06",
      priority: "Média"
    });
    setShowAddModal(false);
  };

  const handleToggleTaskStatus = async (task: Task) => {
    const nextStatus = task.status === "Concluída" ? "Pendente" : "Concluída";
    await onUpdateTask(task.id, { status: nextStatus });
  };

  return (
    <div className="space-y-6 animate-fade-in text-xs text-slate-800 dark:text-slate-200">
      
      {/* Top action header */}
      <div className="flex justify-between items-center p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] shadow-xs">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-white leading-none">Compromissos e Tarefas do Dia</h3>
          <p className="text-[11px] text-slate-400 mt-1">Acompanhamento e lembretes para fechamento de contratos de ouro.</p>
        </div>

        <button
          type="button"
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2 bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white rounded-xl text-xs font-bold leading-none flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Plus size={16} />
          <span>Agendar Atividade</span>
        </button>
      </div>

      {/* Task List items */}
      <div className="space-y-3">
        {tasks.length === 0 ? (
          <div className="text-center py-12 text-slate-400 italic bg-white dark:bg-[#111827] border border-slate-200 dark:border-slate-800 rounded-2xl">
            Tudo em ordem! Nenhuma tarefa operacional pendente no painel.
          </div>
        ) : (
          tasks.map((task) => (
            <div 
              key={task.id} 
              className={`p-4 rounded-xl border bg-white dark:bg-[#111827] transition shadow-xs flex items-start gap-4 ${task.status === "Concluída" ? "border-slate-200/60 dark:border-slate-800 opacity-60" : "border-slate-200 dark:border-slate-800 hover:border-amber-500/50"}`}
            >
              {/* Square Checkbox toggler */}
              <button 
                type="button"
                onClick={() => handleToggleTaskStatus(task)}
                className="mt-0.5 text-slate-400 hover:text-amber-500 transition shrink-0"
              >
                {task.status === "Concluída" ? (
                  <CheckSquare size={18} className="text-emerald-500" />
                ) : (
                  <Square size={18} />
                )}
              </button>

              <div className="flex-1 min-w-0 space-y-1">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className={`font-bold text-xs ${task.status === "Concluída" ? "line-through text-slate-500" : "text-slate-900 dark:text-white"}`}>
                    {task.title}
                  </span>
                  
                  <span className={`inline-block text-[9px] font-bold px-1.5 py-0.5 rounded border leading-none shrink-0 ${getPriorityColor(task.priority)}`}>
                    Prioridade {task.priority}
                  </span>
                </div>

                <p className="text-[11px] text-slate-500 leading-relaxed font-semibold">{task.description}</p>
                
                {/* Meta details assignee and due date */}
                <div className="flex items-center gap-3 pt-1.5 text-[9px] text-slate-400 font-mono flex-wrap">
                  <span className="flex items-center gap-1">
                    <User size={11} />
                    <span>Responsável: <strong>{task.responsibleName}</strong></span>
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar size={11} />
                    <span>Prazo: {new Date(task.dueDate).toLocaleDateString("pt-BR")}</span>
                  </span>
                </div>
              </div>

              {/* Danger Delete task */}
              <button
                type="button"
                onClick={async () => {
                  if (confirm("Remover esta tarefa operacional permanente?")) {
                    await onDeleteTask(task.id);
                  }
                }}
                className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-500/5 rounded"
              >
                <Trash2 size={13} />
              </button>
            </div>
          ))
        )}
      </div>

      {/* CREATE TASK DIALOG */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-slate-950/40 backdrop-blur-xs animate-fade-in">
          <div className="bg-white dark:bg-[#0f172a] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl relative w-full max-w-md overflow-hidden text-xs text-slate-800 dark:text-slate-200">
            
            <div className="p-4 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-900/30">
              <h3 className="font-extrabold tracking-tight text-slate-900 dark:text-white uppercase text-xs">Agendar Nova Atividade Operacional</h3>
              <button onClick={() => setShowAddModal(false)} className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateTaskSubmit} className="p-5 space-y-4">
              <div>
                <label className="block text-[9px] uppercase font-bold text-slate-400 mb-1">Título da Atividade *</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Ex: Ligar para verificar CPF do lead"
                  className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-xl focus:outline-hidden font-semibold text-slate-800 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-[9px] uppercase font-bold text-slate-400 mb-1">Descrição / Instruções Técnicas</label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Ex: Verificar se já possui comprovante de residência atualizado para anexar ao dossiê"
                  className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-xl focus:outline-hidden font-semibold text-slate-800 dark:text-slate-100"
                  rows={3}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[9px] uppercase font-bold text-slate-400 mb-1">Responsável *</label>
                  <select
                    value={form.assigneeName}
                    onChange={(e) => setForm({ ...form, assigneeName: e.target.value })}
                    className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-xl focus:outline-hidden font-semibold text-slate-800 dark:text-slate-100"
                  >
                    <option value="Mesa">Mesa Central</option>
                    {profiles.map(p => (
                      <option key={p.id} value={p.name}>{p.name} ({p.role})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[9px] uppercase font-bold text-slate-400 mb-1">Prazo de Resolução</label>
                  <input
                    type="date"
                    required
                    value={form.dueDate}
                    onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                    className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-xl focus:outline-hidden font-mono text-slate-800 dark:text-slate-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[9px] uppercase font-bold text-slate-400 mb-1">Prioridade</label>
                <select
                  value={form.priority}
                  onChange={(e) => setForm({ ...form, priority: e.target.value as any })}
                  className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-xl focus:outline-hidden font-semibold text-slate-800 dark:text-slate-100"
                >
                  <option value="Baixa">Baixa</option>
                  <option value="Média">Média</option>
                  <option value="Alta">Alta (Pendente Crítico)</option>
                </select>
              </div>

              <div className="border-t border-slate-100 dark:border-slate-800 pt-4 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-800 rounded-xl font-bold hover:bg-slate-50 hover:text-slate-950 transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-xl"
                >
                  Agendar Atividade
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
