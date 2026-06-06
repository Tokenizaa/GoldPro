/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from "react";
import { 
  Plus, 
  Search, 
  Filter, 
  MapPin, 
  Calendar, 
  Tag, 
  MessageSquare, 
  Coins, 
  Calculator, 
  Sparkles, 
  User, 
  X, 
  ArrowRight,
  ArrowLeft,
  FileUp, 
  Trash2,
  FileText,
  Smartphone,
  Phone,
  CheckCircle,
  Eye,
  Paperclip
} from "lucide-react";
import { Lead, LeadStatus, LeadSource, JewelType, UserProfile } from "../types";

interface CRMProps {
  leads: Lead[];
  profiles: UserProfile[];
  onAddLead: (leadData: any) => Promise<any>;
  onUpdateLead: (id: string, leadData: any) => Promise<any>;
  onDeleteLead: (id: string) => Promise<any>;
  onOpenEvaluation: (lead: Lead) => void;
  onOpenPurchase: (lead: Lead) => void;
  showToast?: (message: string, type?: "success" | "error" | "info") => void;
  isLoading?: boolean;
  initialSearchTerm?: string;
}

export default function CRM({ 
  leads, 
  profiles, 
  onAddLead, 
  onUpdateLead, 
  onDeleteLead,
  onOpenEvaluation,
  onOpenPurchase,
  showToast,
  isLoading = false,
  initialSearchTerm
}: CRMProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [sourceFilter, setSourceFilter] = useState<string>("All");
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  
  // Modals / Panels
  const [showAddModal, setShowAddModal] = useState(false);
  const [zoomImage, setZoomImage] = useState<string | null>(null);

  // Tab State in Active Lead Drawer
  const [activeDrawerTab, setActiveDrawerTab] = useState<"resumo" | "pecas" | "avaliacao" | "historico" | "documentos">("resumo");
  
  // Piece registration states within the drawer modal
  const [newItemType, setNewItemType] = useState("Anel");
  const [newItemDesc, setNewItemDesc] = useState("");
  const [newItemWeight, setNewItemWeight] = useState("");
  const [newItemKarat, setNewItemKarat] = useState("18");
  const [newItemCondition, setNewItemCondition] = useState("Bom");
  const [newItemNotes, setNewItemNotes] = useState("");
  const [newItemImg, setNewItemImg] = useState("");
  const [showAddItemForm, setShowAddItemForm] = useState(false);

  // Lead inline edit states inside details drawer modal
  const [isEditingLead, setIsEditingLead] = useState(false);
  const [editLeadName, setEditLeadName] = useState("");
  const [editLeadPhone, setEditLeadPhone] = useState("");
  const [editLeadWhatsapp, setEditLeadWhatsapp] = useState("");
  const [editLeadEmail, setEditLeadEmail] = useState("");
  const [editLeadCpf, setEditLeadCpf] = useState("");
  const [editLeadCity, setEditLeadCity] = useState("");
  const [editLeadState, setEditLeadState] = useState("");
  const [editLeadSource, setEditLeadSource] = useState<LeadSource>("Facebook Ads");

  useEffect(() => {
    if (selectedLead) {
      setActiveDrawerTab("resumo");
      setShowAddItemForm(false);
      setIsEditingLead(false);
      setEditLeadName(selectedLead.name || "");
      setEditLeadPhone(selectedLead.phone || "");
      setEditLeadWhatsapp(selectedLead.whatsapp || selectedLead.phone || "");
      setEditLeadEmail(selectedLead.email || "");
      setEditLeadCpf(selectedLead.cpf || "");
      setEditLeadCity(selectedLead.city || "");
      setEditLeadState(selectedLead.state || "");
      setEditLeadSource(selectedLead.source || "Facebook Ads");
    }
  }, [selectedLead]);

  useEffect(() => {
    if (initialSearchTerm !== undefined) {
      setSearchTerm(initialSearchTerm);
    }
  }, [initialSearchTerm]);

  // New Lead Form State
  const [newLeadForm, setNewLeadForm] = useState({
    name: "",
    phone: "",
    whatsapp: "",
    email: "",
    cpf: "",
    city: "",
    state: "",
    source: "Facebook Ads" as LeadSource,
    notes: "",
    items: [] as { type: JewelType; description: string; weight: number; karat: number; condition: string; notes: string; images: string[] }[]
  });

  const [newItemForm, setNewItemForm] = useState<{
    type: JewelType;
    description: string;
    weight: number;
    karat: number;
    condition: string;
    notes: string;
    images: string[];
  }>({
    type: "Anel" as JewelType,
    description: "",
    weight: 10,
    karat: 18,
    condition: "Excelente",
    notes: "",
    images: []
  });

  // Drag and drop / File upload state helpers
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [timelineNote, setTimelineNote] = useState("");

  if (isLoading) {
    return (
      <div className="space-y-6">
        
        {/* Top Control Bar Skeleton */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] shadow-xs animate-pulse">
          <div className="flex flex-1 flex-wrap items-center gap-2 max-w-2xl">
            <div className="h-9 w-64 bg-slate-200 dark:bg-slate-800 rounded-xl" />
            <div className="h-9 w-36 bg-slate-150 dark:bg-slate-850 rounded-xl" />
          </div>
          <div className="h-9 w-52 bg-slate-200 dark:bg-slate-800 rounded-xl" />
        </div>

         {/* Horizontal Kanban Columns Skeleton */}
        <div className="flex gap-4 overflow-x-auto pb-4 select-none scrollbar-thin animate-pulse w-full flex-1">
          {["NOVOS LEADS", "EM ANÁLISE", "NEGOCIAÇÃO", "CONCLUÍDO"].map((column, idx) => {
            const borderColors = [
              "border-t-blue-500", "border-t-amber-500", "border-t-purple-500", "border-t-emerald-500"
            ];
            const borderCol = borderColors[idx % borderColors.length];
            return (
              <div 
                key={column} 
                className={`w-80 lg:flex-1 min-w-[280px] lg:max-w-sm rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-slate-50/50 dark:bg-[#0f172a]/60 p-3 self-start flex flex-col gap-3 border-t-4 h-[calc(100vh-245px)] min-h-[550px] ${borderCol}`}
              >
                {/* Header title skeleton */}
                <div className="flex items-center justify-between px-1">
                  <div className="h-4.5 w-28 bg-slate-200 dark:bg-slate-800 rounded-sm" />
                  <div className="h-4.5 w-6 bg-slate-200 dark:bg-slate-800 rounded-full" />
                </div>

                {/* Simulated skeleton cards inside columns */}
                <div className="space-y-3">
                  {[...Array(idx % 2 === 0 ? 2 : 1)].map((_, cIdx) => (
                    <div 
                      key={cIdx}
                      className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] space-y-3"
                    >
                      <div className="flex items-start justify-between gap-1">
                        <div className="h-3.5 w-28 bg-slate-200 dark:bg-slate-800 rounded-sm" />
                        <div className="h-3 w-12 bg-slate-150 dark:bg-slate-850 rounded-sm" />
                      </div>
                      <div className="h-3 w-20 bg-slate-200 dark:bg-slate-800 rounded-sm" />
                      <div className="h-[1px] w-full bg-slate-100 dark:bg-slate-800" />
                      <div className="flex items-center justify-between">
                        <div className="h-3 w-32 bg-slate-150 dark:bg-slate-850 rounded-sm" />
                        <div className="flex gap-1">
                          <div className="h-4.5 w-4.5 bg-slate-200 dark:bg-slate-800 rounded-md" />
                          <div className="h-4.5 w-4.5 bg-slate-205 dark:bg-slate-800 rounded-md" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

      </div>
    );
  }

  const columns: LeadStatus[] = [
    "NOVOS LEADS", 
    "EM ANÁLISE", 
    "NEGOCIAÇÃO", 
    "CONCLUÍDO"
  ];

  const getSourceIconColor = (src: string) => {
    switch (src) {
      case "Instagram": return "bg-pink-500/10 text-pink-500 border-pink-500/20";
      case "Google": return "bg-amber-500/10 text-amber-500 border-amber-500/20";
      case "Facebook Ads": return "bg-blue-600/10 text-blue-500 border-blue-600/20";
      case "WhatsApp": return "bg-emerald-500/10 text-emerald-500 border-emerald-500/20";
      default: return "bg-slate-500/10 text-slate-500 border-slate-500/20";
    }
  };

  const getColumnColor = (col: LeadStatus) => {
    switch (col) {
      case "NOVOS LEADS": return "border-t-blue-500 dark:border-t-blue-600";
      case "EM ANÁLISE": return "border-t-amber-500 dark:border-t-amber-600";
      case "NEGOCIAÇÃO": return "border-t-pink-500 @theme { --font-sans: 'Inter' }";
      case "CONCLUÍDO": return "border-t-emerald-500 dark:border-t-emerald-600";
      default: return "";
    }
  };

  // Filter leads
  const filteredLeads = leads.filter(l => {
    const name = l.name || "";
    const phone = l.phone || "";
    const city = l.city || "";
    const createdAtStr = new Date(l.createdAt).toLocaleDateString("pt-BR");
    const matchesSearch = name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          phone.includes(searchTerm) || 
                          (city && city.toLowerCase().includes(searchTerm.toLowerCase())) ||
                          createdAtStr.includes(searchTerm) ||
                          l.status.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (l.resolution && l.resolution.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesSource = sourceFilter === "All" || l.source === sourceFilter;
    return matchesSearch && matchesSource;
  });

  // Handle shift lead via arrows
  const moveLeadStatus = async (lead: Lead, direction: "next" | "prev") => {
    const currentIndex = columns.indexOf(lead.status);
    let nextIndex = currentIndex;
    if (direction === "next" && currentIndex < columns.length - 1) {
      nextIndex++;
    } else if (direction === "prev" && currentIndex > 0) {
      nextIndex--;
    }

    if (nextIndex !== currentIndex) {
      const nextStatus = columns[nextIndex];
      await onUpdateLead(lead.id, { status: nextStatus });
      // If we are currently showing this lead, refresh local selected
      if (selectedLead?.id === lead.id) {
        setSelectedLead({ ...selectedLead, status: nextStatus });
      }
    }
  };

  // Drag and Drop File Handlers (RG/Files Upload supporting click + drag)
  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const processUploadedFile = (file: File) => {
    const reader = new FileReader();
    reader.onloadend = async () => {
      if (selectedLead && reader.result) {
        const newDoc = {
          id: "doc-" + Math.random().toString(36).substr(2, 5),
          name: file.name,
          type: file.type,
          url: reader.result as string // base64 representation acting as storage mockup
        };
        const updatedDocs = [...(selectedLead.documents || []), newDoc];
        const updated = await onUpdateLead(selectedLead.id, { documents: updatedDocs });
        setSelectedLead(updated);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processUploadedFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processUploadedFile(e.target.files[0]);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  // Creation logic for multi-pieces inside single lead
  const handleAddPieceToForm = () => {
    if (!newItemForm.description) return;
    setNewLeadForm({
      ...newLeadForm,
      items: [...newLeadForm.items, { 
        type: newItemForm.type,
        description: newItemForm.description,
        weight: newItemForm.weight,
        karat: newItemForm.karat,
        condition: newItemForm.condition,
        notes: newItemForm.notes,
        images: newItemForm.images
      }]
    });
    setNewItemForm({
      type: "Anel",
      description: "",
      weight: 10,
      karat: 18,
      condition: "Excelente",
      notes: "",
      images: []
    });
  };

  const handleRemovePieceFromForm = (idx: number) => {
    const copy = [...newLeadForm.items];
    copy.splice(idx, 1);
    setNewLeadForm({ ...newLeadForm, items: copy });
  };

  const handleCreateLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const finalPhone = newLeadForm.phone.trim() || newLeadForm.whatsapp.trim();
    const finalWhatsapp = newLeadForm.whatsapp.trim() || newLeadForm.phone.trim();

    if (!newLeadForm.name.trim() || !finalPhone) {
      if (showToast) showToast("Por favor preencha o nome e um telefone de contato.", "error");
      else alert("Por favor preencha o nome e telefone.");
      return;
    }
    
    // Add pending pieces prior to submit
    let finalizedItems = [...newLeadForm.items];
    if (newItemForm.description) {
      finalizedItems.push({ 
        type: newItemForm.type,
        description: newItemForm.description,
        weight: newItemForm.weight,
        karat: newItemForm.karat,
        condition: newItemForm.condition,
        notes: newItemForm.notes,
        images: newItemForm.images
      });
    }

    await onAddLead({
      ...newLeadForm,
      phone: finalPhone,
      whatsapp: finalWhatsapp,
      items: finalizedItems
    });

    // Reset forms
    setNewLeadForm({
      name: "",
      phone: "",
      whatsapp: "",
      email: "",
      cpf: "",
      city: "",
      state: "",
      source: "Facebook Ads",
      notes: "",
      items: []
    });
    setNewItemForm({
      type: "Anel",
      description: "",
      weight: 10,
      karat: 18,
      condition: "Excelente",
      notes: "",
      images: []
    });
    setShowAddModal(false);
  };

  // Action to save inline model edits for active lead
  const handleSaveLeadEdits = async () => {
    if (!selectedLead) return;
    if (!editLeadName.trim()) {
      if (showToast) showToast("O nome do lead é obrigatório.", "error");
      return;
    }
    
    try {
      const updated = await onUpdateLead(selectedLead.id, {
        name: editLeadName.trim(),
        phone: editLeadPhone.trim() || editLeadWhatsapp.trim(),
        whatsapp: editLeadWhatsapp.trim() || editLeadPhone.trim(),
        email: editLeadEmail.trim(),
        cpf: editLeadCpf.trim(),
        city: editLeadCity.trim(),
        state: editLeadState.trim(),
        source: editLeadSource
      });
      setSelectedLead(updated);
      setIsEditingLead(false);
      if (showToast) showToast("Dados do lead editados com sucesso!", "success");
    } catch (err: any) {
      console.error(err);
      if (showToast) showToast("Erro ao salvar alterações no lead.", "error");
    }
  };

  // Action to add detailed piece to existing active lead in drawer
  const handleAddNewItemToLead = async () => {
    if (!newItemDesc.trim() || !selectedLead) {
      if (showToast) showToast("Por favor insira uma descrição para a peça.", "error");
      return;
    }
    const newItem = {
      id: "item-" + Date.now(),
      type: newItemType as JewelType,
      description: newItemDesc,
      weight: parseFloat(newItemWeight) || 0,
      karat: parseInt(newItemKarat) || 18,
      condition: newItemCondition,
      notes: newItemNotes,
      images: newItemImg.trim() ? [newItemImg.trim()] : []
    };
    const updatedItems = [...selectedLead.items, newItem];
    const updated = await onUpdateLead(selectedLead.id, { items: updatedItems });
    setSelectedLead(updated);
    
    // Reset inputs
    setNewItemDesc("");
    setNewItemWeight("");
    setNewItemNotes("");
    setNewItemImg("");
    if (showToast) {
      showToast("Peça adicionada com sucesso!", "success");
    }
  };

  // Add negotiation note in timeline
  const handleAddTimelineNote = async () => {
    if (!timelineNote.trim() || !selectedLead) return;
    const commentsCopy = [...(selectedLead.notes ? [selectedLead.notes] : []), timelineNote];
    const updated = await onUpdateLead(selectedLead.id, { notes: commentsCopy.join("\n\n---\n") });
    setSelectedLead(updated);
    setTimelineNote("");
  };

  return (
    <div className="space-y-6 animate-fade-in relative z-10">
      
      {/* Search Filters and Top Action Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] shadow-xs">
        <div className="flex flex-1 flex-wrap items-center gap-2 max-w-2xl">
          {/* Text input search */}
          <div className="relative flex-1 min-w-[200px]">
            <Search className="absolute left-3 top-2.5 text-slate-400" size={16} />
            <input 
              type="text"
              placeholder="Buscar cliente, telefone ou cidade..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 focus:outline-hidden focus:ring-2 focus:ring-amber-500 focus:border-transparent dark:text-slate-100 transition"
            />
          </div>

          {/* Selector Origin */}
          <div className="relative">
            <select
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value)}
              className="appearance-none pl-8 pr-8 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 focus:outline-hidden text-slate-700 dark:text-slate-300 font-semibold"
            >
              <option value="All">Todas as Origens</option>
              <option value="Facebook Ads">Facebook Ads</option>
              <option value="Instagram">Instagram</option>
              <option value="Google">Google</option>
              <option value="WhatsApp">WhatsApp</option>
              <option value="Indicação">Indicação</option>
              <option value="Site">Site</option>
              <option value="Outros">Outros</option>
            </select>
            <Filter className="absolute left-2.5 top-3 text-slate-400 pointer-events-none" size={12} />
          </div>
        </div>

        {/* Dynamic button trigger */}
        <button
          type="button"
          id="add-lead-btn"
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-xl text-xs font-bold leading-none flex items-center justify-center gap-1.5 shadow-md shadow-amber-500/10 cursor-pointer"
        >
          <Plus size={16} />
          <span>Cadastrar Novo Lead de Ouro</span>
        </button>
      </div>

      {/* Horizontal Scrollable Kanban Board */}
      <div className="flex gap-4 overflow-x-auto pb-4 select-none scrollbar-thin w-full flex-1">
        {columns.map((column) => {
          const colLeads = filteredLeads.filter(l => l.status === column);
          return (
            <div 
              key={column} 
              onDragOver={(e) => e.preventDefault()}
              onDrop={async (e) => {
                e.preventDefault();
                const leadId = e.dataTransfer.getData("text/plain");
                if (!leadId) return;
                const lead = leads.find((l) => l.id === leadId);
                if (lead && lead.status !== column) {
                  const targetResolution = column === "CONCLUÍDO" ? "Compra realizada" : undefined;
                  await onUpdateLead(lead.id, { status: column, resolution: targetResolution });
                  if (showToast) {
                    showToast(`Lead "${lead.name}" movido para ${column}!`, "success");
                  }
                }
              }}
              className={`kanban-column w-80 lg:flex-1 min-w-[280px] lg:max-w-sm rounded-2xl border border-slate-200 dark:border-slate-800/80 bg-slate-50/50 dark:bg-[#0f172a]/60 p-3 self-start flex flex-col h-[calc(100vh-245px)] min-h-[550px] border-t-4 ${getColumnColor(column)}`}
            >
              {/* Column Title Header */}
              <div className="flex items-center justify-between mb-3 px-1">
                <span className="font-bold text-xs text-slate-800 dark:text-slate-200">{column}</span>
                <span className="bg-slate-200/60 dark:bg-slate-800 text-slate-600 dark:text-slate-400 font-mono text-[9px] font-bold px-2 py-0.5 rounded-full">
                  {colLeads.length}
                </span>
              </div>

              {/* Lead cards scroll container */}
              <div className="space-y-3 overflow-y-auto flex-1 h-full pr-1">
                {colLeads.length === 0 ? (
                  <div className="py-8 text-center text-slate-400 text-[10px] italic border border-dashed border-slate-200/50 dark:border-slate-800/50 rounded-xl">
                    Nenhum lead nesta etapa
                  </div>
                ) : (
                  colLeads.map((lead) => {
                    const isConcluido = lead.status === "CONCLUÍDO";
                    const isCompraRealizada = lead.resolution === "Compra realizada";
                    const isPerdido = lead.resolution === "Perdido";
                    
                    const cardBorderBgClass = isConcluido
                      ? isCompraRealizada
                        ? "border-emerald-500/30 dark:border-emerald-500/20 bg-emerald-500/5 hover:border-emerald-500/60"
                        : "border-red-500/30 dark:border-red-500/20 bg-red-500/5 hover:border-red-500/60"
                      : "border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111827] hover:border-amber-500/50 dark:hover:border-amber-500/30 shadow-xs";

                    return (
                      <div
                        key={lead.id}
                        draggable={true}
                        onDragStart={(e) => {
                          e.dataTransfer.setData("text/plain", lead.id);
                          e.dataTransfer.effectAllowed = "move";
                        }}
                        onClick={() => setSelectedLead(lead)}
                        className={`p-3.5 rounded-xl border shadow-xs cursor-pointer hover:scale-[1.01] active:scale-[0.98] transition-all relative group ${cardBorderBgClass}`}
                      >
                        {/* Name & Origin Badge */}
                        <div className="flex items-start justify-between gap-1.5 mb-2">
                          <h4 className="font-bold text-xs text-slate-900 dark:text-slate-100 truncate group-hover:text-amber-500 dark:group-hover:text-amber-400 transition">
                            {lead.name}
                          </h4>
                          <div className="flex flex-col items-end gap-1 shrink-0">
                            <span className={`inline-block text-[8px] font-bold px-1.5 py-0.5 rounded border leading-none shrink-0 ${getSourceIconColor(lead.source)}`}>
                              {lead.source}
                            </span>
                            {isConcluido && (
                              <span className={`text-[8px] font-bold px-1 py-0.5 rounded leading-none shrink-0 uppercase border ${
                                isCompraRealizada 
                                  ? "bg-emerald-500/20 text-emerald-600 border-emerald-500/30 dark:text-emerald-400" 
                                  : "bg-red-500/20 text-red-600 border-red-500/30 dark:text-red-400"
                              }`}>
                                {lead.resolution || "Compra realizada"}
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Phone & Details */}
                        <p className="text-[10px] text-slate-500 font-mono mb-2">{lead.phone}</p>

                        {/* Items counter and visual weights summary */}
                        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 dark:border-slate-800/80 pt-2 text-[9px] font-semibold text-slate-400">
                          <span className="flex items-center gap-1">
                            <Paperclip size={10} />
                            <span>{lead.items.length} peça(s) ({lead.items.reduce((sum, i) => sum + i.weight, 0).toFixed(1)}g)</span>
                          </span>
                          
                          {/* Status directional arrows on card context */}
                          <div className="flex items-center gap-1 opacity-25 group-hover:opacity-100 transition">
                            <button
                              type="button"
                              title="Mover para Etapa Anterior"
                              onClick={(e) => { e.stopPropagation(); moveLeadStatus(lead, "prev"); }}
                              className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded text-slate-500"
                            >
                              <ArrowLeft size={10} />
                            </button>
                            <button
                              type="button"
                              title="Avançar Etapa"
                              onClick={(e) => { e.stopPropagation(); moveLeadStatus(lead, "next"); }}
                              className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded text-slate-500"
                            >
                              <ArrowRight size={10} />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* 1. SLIDE-OVER DETAILS PANEL (Drawer) */}
      {selectedLead && (
        <div className="fixed inset-0 overflow-hidden z-50 animate-fade-in">
          <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-xs transition-opacity" onClick={() => setSelectedLead(null)} />
          
          <div className="fixed inset-y-0 right-0 max-w-full pl-10 flex">
            <div className="w-screen max-w-2xl bg-white dark:bg-[#0f172a] h-full flex flex-col justify-between shadow-2xl relative border-l border-slate-200 dark:border-slate-800 text-xs">
              
              {/* Header */}
              <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-900/30">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="bg-amber-500 text-slate-950 font-bold px-2 py-0.5 rounded text-[9px] uppercase tracking-wider">Lead Ativo</span>
                    <span className="text-slate-400 font-mono text-[9px]">{selectedLead.id}</span>
                  </div>
                  <h3 className="text-md font-bold text-slate-900 dark:text-white uppercase leading-none">{selectedLead.name}</h3>
                </div>
                <button onClick={() => setSelectedLead(null)} className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 transition">
                  <X size={18} />
                </button>
              </div>

              {/* Tabs Navigation */}
              <div className="flex border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/10 p-1.5 gap-1.5">
                {(["resumo", "pecas", "avaliacao", "historico", "documentos"] as const).map((tb) => (
                  <button
                    key={tb}
                    type="button"
                    onClick={() => setActiveDrawerTab(tb)}
                    className={`flex-1 py-1.5 font-bold text-[10px] uppercase rounded-lg transition-all ${
                      activeDrawerTab === tb 
                        ? "bg-amber-500 text-slate-950 shadow-xs" 
                        : "text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800/50"
                    }`}
                  >
                    {tb}
                  </button>
                ))}
              </div>

              {/* Scrollable Contents Body */}
              <div className="flex-1 overflow-y-auto p-5 space-y-6">
                
                {/* 1. TAB: RESUMO */}
                {activeDrawerTab === "resumo" && (
                  <div className="space-y-6 animate-fade-in">
                    
                    {/* Header Action to Toggle Edit Mode */}
                    <div className="flex justify-between items-center bg-slate-50 dark:bg-slate-900/40 p-3 rounded-xl border border-slate-100 dark:border-slate-800/60">
                      <div>
                        <span className="font-bold text-slate-700 dark:text-slate-300 block uppercase text-[10px]">Dados Cadastrais do Lead</span>
                        <span className="font-mono text-[9px] text-slate-400">Origem: {selectedLead.source}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          if (isEditingLead) {
                            setIsEditingLead(false);
                          } else {
                            setEditLeadName(selectedLead.name || "");
                            setEditLeadPhone(selectedLead.phone || "");
                            setEditLeadWhatsapp(selectedLead.whatsapp || selectedLead.phone || "");
                            setEditLeadEmail(selectedLead.email || "");
                            setEditLeadCpf(selectedLead.cpf || "");
                            setEditLeadCity(selectedLead.city || "");
                            setEditLeadState(selectedLead.state || "");
                            setEditLeadSource(selectedLead.source || "Facebook Ads");
                            setIsEditingLead(true);
                          }
                        }}
                        className={`px-3 py-1.5 font-bold rounded-lg text-[10px] uppercase transition-all ${
                          isEditingLead 
                            ? "bg-slate-200 text-slate-700 hover:bg-slate-300 dark:bg-slate-800 dark:text-slate-300"
                            : "bg-amber-500 text-slate-950 hover:bg-amber-600 shadow-xs"
                        }`}
                      >
                        {isEditingLead ? "Cancelar" : "Editar Dados"}
                      </button>
                    </div>

                    {isEditingLead ? (
                      /* Editable Form Grid */
                      <div className="p-4 rounded-xl border border-amber-500/10 bg-amber-500/5 space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                          <div>
                            <label className="block text-[9px] uppercase font-bold text-slate-400 mb-1">Nome Completo *</label>
                            <input
                              type="text"
                              value={editLeadName}
                              onChange={(e) => setEditLeadName(e.target.value)}
                              className="w-full p-2 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-lg focus:outline-hidden font-bold text-slate-900 dark:text-white"
                            />
                          </div>
                          <div>
                            <label className="block text-[9px] uppercase font-bold text-slate-400 mb-1">Celular / WhatsApp *</label>
                            <input
                              type="text"
                              value={editLeadWhatsapp}
                              onChange={(e) => setEditLeadWhatsapp(e.target.value)}
                              className="w-full p-2 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-lg focus:outline-hidden font-mono text-slate-900 dark:text-white"
                            />
                          </div>
                          <div>
                            <label className="block text-[9px] uppercase font-bold text-slate-400 mb-1">Telefone Principal / Alternativo</label>
                            <input
                              type="text"
                              value={editLeadPhone}
                              onChange={(e) => setEditLeadPhone(e.target.value)}
                              className="w-full p-2 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-lg focus:outline-hidden font-mono text-slate-900 dark:text-white"
                            />
                          </div>
                          <div>
                            <label className="block text-[9px] uppercase font-bold text-slate-400 mb-1">E-mail Cadastrado</label>
                            <input
                              type="email"
                              value={editLeadEmail}
                              onChange={(e) => setEditLeadEmail(e.target.value)}
                              className="w-full p-2 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-lg focus:outline-hidden text-slate-900 dark:text-white"
                            />
                          </div>
                          <div>
                            <label className="block text-[9px] uppercase font-bold text-slate-400 mb-1">CPF do Titular</label>
                            <input
                              type="text"
                              value={editLeadCpf}
                              onChange={(e) => setEditLeadCpf(e.target.value)}
                              placeholder="000.000.000-00"
                              className="w-full p-2 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-lg focus:outline-hidden font-mono text-slate-900 dark:text-white"
                            />
                          </div>
                          <div>
                            <label className="block text-[9px] uppercase font-bold text-slate-400 mb-1">Origem de Captação</label>
                            <select
                              value={editLeadSource}
                              onChange={(e) => setEditLeadSource(e.target.value as LeadSource)}
                              className="w-full p-2 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-lg focus:outline-hidden font-bold text-slate-900 dark:text-white"
                            >
                              <option value="Facebook Ads">Facebook Ads</option>
                              <option value="Instagram">Instagram</option>
                              <option value="Google">Google</option>
                              <option value="WhatsApp">WhatsApp</option>
                              <option value="Indicação">Indicação</option>
                              <option value="Site">Site</option>
                              <option value="Outros">Outros</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-[9px] uppercase font-bold text-slate-400 mb-1">Cidade</label>
                            <input
                              type="text"
                              value={editLeadCity}
                              onChange={(e) => setEditLeadCity(e.target.value)}
                              className="w-full p-2 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-lg focus:outline-hidden font-semibold text-slate-900 dark:text-white"
                            />
                          </div>
                          <div>
                            <label className="block text-[9px] uppercase font-bold text-slate-400 mb-1">Estado (UF)</label>
                            <input
                              type="text"
                              maxLength={2}
                              value={editLeadState}
                              onChange={(e) => setEditLeadState(e.target.value.toUpperCase())}
                              className="w-full p-2 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-lg focus:outline-hidden font-mono text-slate-900 dark:text-white"
                            />
                          </div>
                        </div>

                        <div className="flex justify-end gap-2 pt-2 border-t border-slate-200 dark:border-slate-800/40">
                          <button
                            type="button"
                            onClick={() => setIsEditingLead(false)}
                            className="px-3 py-1.5 border border-slate-200 dark:border-slate-800 rounded-lg text-slate-600 dark:text-slate-300 font-bold hover:bg-slate-100 dark:hover:bg-slate-800"
                          >
                            Cancelar
                          </button>
                          <button
                            type="button"
                            onClick={handleSaveLeadEdits}
                            className="px-4 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-lg shadow-xs"
                          >
                            Salvar Alterações
                          </button>
                        </div>
                      </div>
                    ) : (
                      /* Static Contact Grid */
                      <div className="grid grid-cols-2 gap-4 p-4 rounded-xl border border-slate-200 dark:border-slate-800/60 bg-slate-50/40 dark:bg-slate-900/40">
                        <div>
                          <span className="text-slate-400 text-[10px] uppercase font-bold block mb-1">WhatsApp / Celular</span>
                          <span className="font-mono text-slate-800 dark:text-slate-300 font-bold block">{selectedLead.whatsapp || selectedLead.phone}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 text-[10px] uppercase font-bold block mb-1">E-mail Cadastrado</span>
                          <span className="text-slate-800 dark:text-slate-300 block truncate">{selectedLead.email || "Não informado"}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 text-[10px] uppercase font-bold block mb-1">CPF do Titular</span>
                          <span className="font-mono text-slate-800 dark:text-slate-300 block">{selectedLead.cpf || "Pendente"}</span>
                        </div>
                        <div>
                          <span className="text-slate-400 text-[10px] uppercase font-bold block mb-1">Localização</span>
                          <span className="text-slate-800 dark:text-slate-300 flex items-center gap-1 block">
                            <MapPin size={10} className="text-slate-400" />
                            <span>{selectedLead.city ? `${selectedLead.city} (${selectedLead.state})` : "Não informada"}</span>
                          </span>
                        </div>
                      </div>
                    )}

                    {/* Contact Shortcuts */}
                    <div className="grid grid-cols-2 gap-3">
                      <a
                        href={`tel:${(selectedLead.phone || "").replace(/\D/g, "")}`}
                        className="py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700/80 rounded-xl font-bold flex items-center justify-center gap-1.5 text-slate-700 dark:text-slate-300 transition"
                      >
                        <Phone size={13} className="text-blue-500" />
                        <span>Ligar ({selectedLead.phone})</span>
                      </a>
                      <a
                        href={`https://wa.me/55${(selectedLead.whatsapp || selectedLead.phone || "").replace(/\D/g, "")}`}
                        target="_blank"
                        referrerPolicy="no-referrer"
                        className="py-2.5 bg-emerald-500/10 hover:bg-emerald-500/15 rounded-xl font-bold flex items-center justify-center gap-1.5 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 transition"
                      >
                        <Smartphone size={13} className="text-emerald-500" />
                        <span>WhatsApp Link</span>
                      </a>
                    </div>

                    {/* Funnel Routing Stage */}
                    <div className="space-y-2">
                      <span className="text-slate-400 text-[10px] uppercase font-extrabold tracking-wide block">Fase Atual e Tramitação</span>
                      <div className="flex items-center gap-2">
                        <span className="px-3 py-1.5 font-bold rounded-lg border bg-amber-500/10 text-amber-500 border-amber-500/20 text-xs uppercase">
                          {selectedLead.status}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => moveLeadStatus(selectedLead, "prev")}
                            className="px-2.5 py-1.5 border border-slate-200 dark:border-slate-800 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 font-semibold"
                          >
                            Recuar Etapa
                          </button>
                          <button
                            type="button"
                            onClick={() => moveLeadStatus(selectedLead, "next")}
                            className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white font-bold rounded-lg"
                          >
                            Avançar Etapa
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Final Outcome Resolution selector if status is CONCLUÍDO */}
                    {selectedLead.status === "CONCLUÍDO" && (
                      <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2">
                        <span className="text-slate-400 text-[10px] uppercase font-bold block">Desfecho do Lead</span>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => onUpdateLead(selectedLead.id, { resolution: "Compra realizada" }).then(setSelectedLead)}
                            className={`flex-1 py-2 font-bold rounded-lg border text-center transition ${
                              selectedLead.resolution === "Compra realizada"
                                ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/30"
                                : "border-slate-200 dark:border-slate-800 text-slate-500"
                            }`}
                          >
                            Compra realizada
                          </button>
                          <button
                            type="button"
                            onClick={() => onUpdateLead(selectedLead.id, { resolution: "Perdido" }).then(setSelectedLead)}
                            className={`flex-1 py-1.5 font-bold rounded-lg border text-center transition ${
                              selectedLead.resolution === "Perdido"
                                ? "bg-red-500/10 text-red-500 border-red-500/30"
                                : "border-slate-200 dark:border-slate-800 text-slate-500"
                            }`}
                          >
                            Lead Perdido
                          </button>
                        </div>
                      </div>
                    )}

                    {/* Operational Action Buttons */}
                    <div className="grid grid-cols-2 gap-3 pt-2">
                      <button
                        type="button"
                        onClick={() => { onOpenEvaluation(selectedLead); }}
                        className="py-2.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-md shadow-amber-500/10"
                      >
                        <Calculator size={14} />
                        <span>Iniciar Avaliação Técnica</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => { onOpenPurchase(selectedLead); }}
                        className="py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-md shadow-emerald-500/10"
                      >
                        <Coins size={14} />
                        <span>Concluir Compra / Recibo</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* 2. TAB: PEÇAS (Cadastrar e gerenciar joias) */}
                {activeDrawerTab === "pecas" && (
                  <div className="space-y-4 animate-fade-in">
                    <div className="flex justify-between items-center bg-slate-50 dark:bg-slate-900/40 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
                      <div>
                        <span className="font-bold text-slate-700 dark:text-slate-300 block">Joias Cadastradas</span>
                        <span className="font-mono text-[9px] text-slate-400">Total: {selectedLead.items.reduce((sum, i) => sum + i.weight, 0).toFixed(1)}g cadastradas</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowAddItemForm(!showAddItemForm)}
                        className="px-2.5 py-1.5 bg-slate-900 text-white dark:bg-slate-800 font-bold rounded-lg hover:bg-slate-800"
                      >
                        {showAddItemForm ? "Cancelar" : "+ Nova Peça"}
                      </button>
                    </div>

                    {showAddItemForm && (
                      <div className="p-4 rounded-xl border border-amber-500/20 bg-amber-500/5 space-y-3 animate-fade-in text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[10px] text-slate-400 uppercase mb-1">Tipo de Peça</label>
                            <select
                              value={newItemType}
                              onChange={(e) => setNewItemType(e.target.value)}
                              className="w-full p-2 border border-slate-200 dark:border-slate-805 bg-white dark:bg-slate-950 rounded-lg text-xs"
                            >
                              {["Anel", "Brinco", "Aliança", "Cordão", "Pingente", "Pulseira", "Broche", "Barra", "Relógio", "Talheres", "Lote", "Outros"].map((t) => (
                                <option key={t} value={t}>{t}</option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label className="block text-[10px] text-slate-400 uppercase mb-1">Peso Bruto (g)</label>
                            <input
                              type="number"
                              step="0.01"
                              placeholder="0.00"
                              value={newItemWeight}
                              onChange={(e) => setNewItemWeight(e.target.value)}
                              className="w-full p-2 border border-slate-200 dark:border-slate-805 bg-white dark:bg-slate-950 rounded-lg text-xs"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-[10px] text-slate-400 uppercase mb-1">Descrição Técnica / Pureza</label>
                          <input
                            type="text"
                            placeholder="Ex: Aliança lisa larga sem gravação..."
                            value={newItemDesc}
                            onChange={(e) => setNewItemDesc(e.target.value)}
                            className="w-full p-2 border border-slate-200 dark:border-slate-805 bg-white dark:bg-slate-950 rounded-lg text-xs"
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                          <div>
                            <label className="block text-[10px] text-slate-400 uppercase mb-1">Teor (Kilates)</label>
                            <select
                              value={newItemKarat}
                              onChange={(e) => setNewItemKarat(e.target.value)}
                              className="w-full p-2 border border-slate-200 dark:border-slate-805 bg-white dark:bg-slate-950 rounded-lg text-xs"
                            >
                              <option value="24">24K (99.9%)</option>
                              <option value="22">22K (91.6%)</option>
                              <option value="18">18K (75.0%)</option>
                              <option value="14">14K (58.3%)</option>
                              <option value="10">10K (41.6%)</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-[10px] text-slate-400 uppercase mb-1">Estado de Conservação</label>
                            <select
                              value={newItemCondition}
                              onChange={(e) => setNewItemCondition(e.target.value)}
                              className="w-full p-2 border border-slate-200 dark:border-slate-805 bg-white dark:bg-slate-950 rounded-lg text-xs"
                            >
                              <option value="Excelente">Excelente</option>
                              <option value="Bom">Bom</option>
                              <option value="Regular">Regular</option>
                              <option value="Danificado">Danificado / Quebrado</option>
                            </select>
                          </div>
                        </div>

                        <div>
                          <label className="block text-[10px] text-slate-400 uppercase mb-1">Link de Imagem Ilustrativa (Opcional)</label>
                          <input
                            type="text"
                            placeholder="https://images.unsplash.com/..."
                            value={newItemImg}
                            onChange={(e) => setNewItemImg(e.target.value)}
                            className="w-full p-2 border border-slate-200 dark:border-slate-805 bg-white dark:bg-slate-950 rounded-lg text-xs"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] text-slate-400 uppercase mb-1">Anotações Internas</label>
                          <input
                            type="text"
                            placeholder="Garras frouxas, solda na base etc..."
                            value={newItemNotes}
                            onChange={(e) => setNewItemNotes(e.target.value)}
                            className="w-full p-2 border border-slate-200 dark:border-slate-805 bg-white dark:bg-slate-950 rounded-lg text-xs"
                          />
                        </div>

                        <button
                          type="button"
                          onClick={handleAddNewItemToLead}
                          className="w-full py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-lg transition text-xs"
                        >
                          Adicionar Peça à Fatura
                        </button>
                      </div>
                    )}

                    <div className="space-y-3">
                      {selectedLead.items.map((item) => (
                        <div key={item.id} className="p-4 rounded-xl border border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs flex items-start gap-4">
                          {item.images && item.images.length > 0 ? (
                            <div className="relative w-16 h-16 rounded-xl overflow-hidden shadow-xs cursor-pointer" onClick={() => setZoomImage(item.images[0])}>
                              <img src={item.images[0]} alt="" className="w-full h-full object-cover" />
                              <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition">
                                <Eye size={12} className="text-white" />
                              </div>
                            </div>
                          ) : (
                            <div className="w-16 h-16 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-xs font-bold text-slate-400 font-mono">
                              {item.karat}K
                            </div>
                          )}
                          <div className="flex-1">
                            <div className="flex items-center justify-between mb-1">
                              <span className="font-extrabold text-slate-900 dark:text-white">{item.type} — {item.description}</span>
                              <span className="text-amber-500 font-bold font-mono bg-amber-500/10 px-2 py-0.5 rounded">{item.karat}K ({item.weight.toFixed(1)}g)</span>
                            </div>
                            <p className="text-[11px] text-slate-500 italic mb-1">{item.notes || "Sem observações adicionais."}</p>
                            <div className="flex justify-between items-center pt-1">
                              <span className="inline-block px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[9px] font-bold text-slate-400">Estado: {item.condition}</span>
                              <button
                                type="button"
                                onClick={async () => {
                                  if (confirm("Remover esta peça?")) {
                                    const filtered = selectedLead.items.filter(it => it.id !== item.id);
                                    const updated = await onUpdateLead(selectedLead.id, { items: filtered });
                                    setSelectedLead(updated);
                                    if (showToast) showToast("Peça removida com sucesso!", "info");
                                  }
                                }}
                                className="text-red-500 hover:underline hover:text-red-600 font-bold text-[9px]"
                              >
                                Excluir
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 3. TAB: AVALIAÇÃO */}
                {activeDrawerTab === "avaliacao" && (
                  <div className="space-y-4 animate-fade-in">
                    <div className="flex justify-between items-center bg-slate-50 dark:bg-slate-900/40 p-3 rounded-xl border border-slate-100 dark:border-slate-800">
                      <div>
                        <span className="font-bold text-slate-700 dark:text-slate-300 block">Demonstrativo Técnico</span>
                        <span className="text-[10px] text-slate-400">Detalhamento de custos, fretes, margens e ofertas</span>
                      </div>
                    </div>

                    {selectedLead.evaluations && selectedLead.evaluations.length > 0 ? (
                      selectedLead.evaluations.map((ev: any) => (
                        <div key={ev.id} className="p-4 rounded-xl border border-slate-200 dark:border-slate-850 bg-slate-50/20 dark:bg-slate-900/10 space-y-3">
                          <div className="flex justify-between items-center border-b border-sidebar-border dark:border-slate-800 pb-2">
                            <span className="font-extrabold text-slate-805 dark:text-slate-200">Ref: {ev.id}</span>
                            <span className="text-[10px] text-slate-400 font-mono">{new Date(ev.createdAt).toLocaleDateString()} ás {new Date(ev.createdAt).toLocaleTimeString()}</span>
                          </div>
                          <div className="grid grid-cols-2 gap-4 text-[11px] font-semibold">
                            <div>
                              <span className="text-slate-400 block text-[9px] uppercase">Peso Avaliado</span>
                              <span className="text-slate-805 dark:text-slate-100">{ev.weight}g ({ev.karat}K | Teor: {ev.purity})</span>
                            </div>
                            <div>
                              <span className="text-slate-400 block text-[9px] uppercase">Cotação do Ouro Utilizado</span>
                              <span className="text-slate-805 dark:text-slate-100">R$ {ev.goldQuoteUsed?.toFixed(2)}/g</span>
                            </div>
                            <div>
                              <span className="text-slate-400 block text-[9px] uppercase">Margem & Taxa Operacional</span>
                              <span className="text-slate-805 dark:text-slate-100">Margem: {ev.marginPctUsed}% / Taxa: R$ {ev.operationalFeeUsed}/g</span>
                            </div>
                            <div>
                              <span className="text-slate-400 block text-[9px] uppercase">Custos / Valor Bruto de Amostra</span>
                              <span className="text-slate-805 dark:text-slate-100 font-mono font-bold">R$ {ev.metalValue?.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}</span>
                            </div>
                          </div>
                          
                          <div className="p-3 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl">
                            <span className="text-slate-400 block text-[9px] uppercase mb-1">Faixa de Ofertas Operacionais</span>
                            <div className="grid grid-cols-3 gap-2 text-center text-[10px] font-bold">
                              <div className="bg-slate-100 dark:bg-slate-900/60 p-2 rounded-lg">
                                <span className="text-[8px] text-slate-400 block uppercase">Min (Mesa)</span>
                                <span className="text-orange-500 font-mono">R$ {ev.calculatedMin?.toLocaleString("pt-BR", { maximumFractionDigits: 0 })}</span>
                              </div>
                              <div className="bg-amber-500/10 p-2 rounded-lg text-amber-500">
                                <span className="text-[8px] text-slate-400 block uppercase">Recomendado</span>
                                <span className="font-mono">R$ {ev.calculatedRecommended?.toLocaleString("pt-BR", { maximumFractionDigits: 0 })}</span>
                              </div>
                              <div className="bg-emerald-500/10 p-2 rounded-lg text-emerald-500">
                                <span className="text-[8px] text-slate-400 block uppercase">Limite Máximo</span>
                                <span className="font-mono">R$ {ev.calculatedMax?.toLocaleString("pt-BR", { maximumFractionDigits: 0 })}</span>
                              </div>
                            </div>
                          </div>

                          <div className="flex justify-between items-center pt-2">
                            <span className="text-slate-400 text-[10px]">Avaliador ID: {ev.evaluatorId || "u-evaluator"}</span>
                            <span className="px-3 py-1 bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 font-black rounded-lg">
                              Aprovado por: R$ {ev.finalOffer?.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                            </span>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="p-8 text-center text-slate-400 italic bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-dashed border-slate-200 dark:border-slate-800">
                        Nenhuma avaliação técnica emitida ainda. Vá até a aba "Resumo" e clique em "Iniciar Avaliação Técnica" para dar prosseguimento.
                      </div>
                    )}
                  </div>
                )}

                {/* 4. TAB: HISTÓRICO */}
                {activeDrawerTab === "historico" && (
                  <div className="space-y-4 animate-fade-in">
                    <span className="text-slate-400 text-[10px] uppercase font-extrabold tracking-wide block">Diário e Linha do Tempo</span>
                    
                    <div className="space-y-3">
                      <div className="space-y-2">
                        <textarea
                          value={timelineNote}
                          onChange={(e) => setTimelineNote(e.target.value)}
                          placeholder="Adicionar nota técnica ou andamento de negociação com este cliente..."
                          className="w-full p-3 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-xl focus:outline-hidden focus:ring-1 focus:ring-amber-500 font-semibold"
                          rows={3}
                        />
                        <button
                          type="button"
                          onClick={handleAddTimelineNote}
                          className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-700 dark:bg-slate-700 dark:hover:bg-slate-600 text-white rounded-lg font-bold"
                        >
                          Registrar Observação
                        </button>
                      </div>

                      <div className="bg-slate-50 dark:bg-slate-900/10 p-4 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 leading-relaxed text-slate-600 dark:text-slate-400 max-h-48 overflow-y-auto whitespace-pre-wrap font-mono text-[10.5px]">
                        {selectedLead.notes || "Nenhum histórico registrado ainda."}
                      </div>
                    </div>
                  </div>
                )}

                {/* 5. TAB: DOCUMENTOS */}
                {activeDrawerTab === "documentos" && (
                  <div className="space-y-4 animate-fade-in">
                    <span className="text-slate-400 text-[10px] uppercase font-extrabold tracking-wide block">RG, CPF e Contratos Assinados</span>
                    
                    {/* Drag-drop target container */}
                    <div
                      onDragEnter={handleDrag}
                      onDragOver={handleDrag}
                      onDragLeave={handleDrag}
                      onDrop={handleDrop}
                      onClick={triggerFileInput}
                      className={`border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition ${dragActive ? "border-amber-500 bg-amber-500/5" : "border-slate-200 dark:border-slate-800 hover:border-slate-400 bg-linear-to-b from-white to-slate-50 dark:from-slate-900/30 dark:to-slate-900/60"}`}
                    >
                      <input 
                        type="file" 
                        ref={fileInputRef}
                        onChange={handleFileChange}
                        className="hidden" 
                        accept="image/*,application/pdf"
                      />
                      <FileUp size={20} className="mx-auto text-slate-400 mb-1" />
                      <p className="font-bold text-slate-700 dark:text-slate-300">Arraste arquivos aqui ou clique para selecionar</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">Suporta RG, CPF, Contratos ou Comprovantes (PDF, JPG, PNG)</p>
                    </div>

                    {/* Documents list */}
                    {selectedLead.documents && selectedLead.documents.length > 0 ? (
                      <div className="space-y-2">
                        {selectedLead.documents.map((doc) => (
                          <div key={doc.id} className="p-3 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/20 dark:bg-slate-900/20 flex items-center justify-between shadow-xs">
                            <div className="flex items-center gap-2 min-w-0">
                              <FileText size={14} className="text-amber-500 shrink-0" />
                              <a href={doc.url} target="_blank" rel="noopener noreferrer" className="font-bold text-slate-800 dark:text-slate-205 hover:underline truncate text-xs">
                                {doc.name}
                              </a>
                            </div>
                            <button
                              type="button"
                              onClick={async () => {
                                const remain = selectedLead.documents.filter(d => d.id !== doc.id);
                                const updated = await onUpdateLead(selectedLead.id, { documents: remain });
                                setSelectedLead(updated);
                              }}
                              className="p-1 text-red-500/80 hover:text-red-500 hover:bg-red-500/5 rounded"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="p-8 text-center text-slate-400 italic bg-slate-50 dark:bg-slate-900/50 rounded-xl border border-dashed border-slate-200 dark:border-slate-800">
                        Nenhum documento anexado ainda.
                      </div>
                    )}
                  </div>
                )}

              </div>

              {/* Danger / Delete Lead */}
              <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/10 flex justify-between items-center">
                <span className="text-[10px] text-slate-405">Cuidado: esta ação é irreversível</span>
                <button
                  type="button"
                  onClick={async () => {
                    if (confirm(`Deseja mesmo remover o lead de ${selectedLead.name}?`)) {
                      await onDeleteLead(selectedLead.id);
                      setSelectedLead(null);
                    }
                  }}
                  className="px-3 py-1.5 border border-red-500/30 hover:border-red-500 text-red-500 font-bold rounded-lg flex items-center gap-1 transition"
                >
                  <Trash2 size={12} />
                  <span>Excluir Lead</span>
                </button>
              </div>

            </div>
          </div>
        </div>
      )}

      {/* 2. ADD LEAD POPUP DIALOG */}
      {showAddModal && (
        <div className="fixed inset-0 overflow-y-auto z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs" onClick={() => setShowAddModal(false)} />
          
          <div className="bg-white dark:bg-[#0f172a] rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xl relative w-full max-w-4xl lg:max-w-5xl overflow-hidden text-xs text-slate-800 dark:text-slate-200">
            <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex justify-between items-center bg-slate-50/50 dark:bg-slate-900/30">
              <h3 className="text-sm font-extrabold tracking-tight text-slate-900 dark:text-white uppercase">Novo Cadastro de Lead de Ouro</h3>
              <button onClick={() => setShowAddModal(false)} className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleCreateLeadSubmit} className="p-5 space-y-4 max-h-[85vh] overflow-y-auto">
              {/* Form Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Nome Completo do Cliente *</label>
                  <input
                    type="text"
                    required
                    value={newLeadForm.name}
                    onChange={(e) => setNewLeadForm({ ...newLeadForm, name: e.target.value })}
                    placeholder="Ex: João da Silva"
                    className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-xl focus:outline-hidden font-bold text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Celular / WhatsApp *</label>
                  <input
                    type="text"
                    required
                    value={newLeadForm.whatsapp}
                    onChange={(e) => setNewLeadForm({ ...newLeadForm, whatsapp: e.target.value })}
                    placeholder="Ex: (11) 99999-8888"
                    className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-xl focus:outline-hidden font-mono text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Telefone Principal / Alternativo</label>
                  <input
                    type="text"
                    value={newLeadForm.phone}
                    onChange={(e) => setNewLeadForm({ ...newLeadForm, phone: e.target.value })}
                    placeholder="Ex: (11) 5000-4000"
                    className="w-full p-2.5 border border-slate-200 dark:border-slate-900 bg-slate-50 dark:bg-slate-900 rounded-xl focus:outline-hidden font-mono text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">E-mail Cadastrado (Opcional)</label>
                  <input
                    type="email"
                    value={newLeadForm.email}
                    onChange={(e) => setNewLeadForm({ ...newLeadForm, email: e.target.value })}
                    placeholder="Ex: joao@gmail.com"
                    className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-xl focus:outline-hidden text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">CPF do Titular (Opcional)</label>
                  <input
                    type="text"
                    value={newLeadForm.cpf}
                    onChange={(e) => setNewLeadForm({ ...newLeadForm, cpf: e.target.value })}
                    placeholder="000.000.000-00"
                    className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-xl focus:outline-hidden font-mono text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Origem de Captação *</label>
                  <select
                    value={newLeadForm.source}
                    onChange={(e) => setNewLeadForm({ ...newLeadForm, source: e.target.value as LeadSource })}
                    className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-xl focus:outline-hidden font-bold text-slate-900 dark:text-white"
                  >
                    <option value="Facebook Ads">Facebook Ads</option>
                    <option value="Instagram">Instagram</option>
                    <option value="Google">Google</option>
                    <option value="WhatsApp">WhatsApp</option>
                    <option value="Indicação">Indicação</option>
                    <option value="Site">Site</option>
                    <option value="Outros">Outros</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Cidade</label>
                  <input
                    type="text"
                    value={newLeadForm.city}
                    onChange={(e) => setNewLeadForm({ ...newLeadForm, city: e.target.value })}
                    placeholder="Ex: São Paulo"
                    className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-xl focus:outline-hidden font-semibold text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Estado (UF)</label>
                  <input
                    type="text"
                    maxLength={2}
                    value={newLeadForm.state}
                    onChange={(e) => setNewLeadForm({ ...newLeadForm, state: e.target.value.toUpperCase() })}
                    placeholder="Ex: SP"
                    className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-xl focus:outline-hidden font-mono text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              {/* Add Pieces Nested Form section */}
              <div className="p-4 rounded-xl border border-amber-500/20 bg-amber-500/5 space-y-3">
                <span className="font-bold text-xs text-amber-500 flex items-center gap-1">
                  <Calculator size={14} />
                  <span>Descritivo de Peças de Ouro e Joias</span>
                </span>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div>
                    <label className="block text-[9px] uppercase font-bold text-slate-500 mb-1">Tipo de Peça</label>
                    <select
                      value={newItemForm.type}
                      onChange={(e) => setNewItemForm({ ...newItemForm, type: e.target.value as JewelType })}
                      className="w-full p-2 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-lg text-[11px]"
                    >
                      <option value="Anel">Anel</option>
                      <option value="Aliança">Aliança</option>
                      <option value="Cordão">Cordão</option>
                      <option value="Pulseira">Pulseira</option>
                      <option value="Pingente">Pingente</option>
                      <option value="Brinco">Brinco</option>
                      <option value="Relógio">Relógio</option>
                      <option value="Lote">Lote</option>
                      <option value="Outros">Outras Peças</option>
                    </select>
                  </div>
                  <div className="col-span-2 md:col-span-1">
                    <label className="block text-[9px] uppercase font-bold text-slate-500 mb-1">Descrição Comercial</label>
                    <input
                      type="text"
                      value={newItemForm.description}
                      onChange={(e) => setNewItemForm({ ...newItemForm, description: e.target.value })}
                      placeholder="Ex: Aliança lisa grossa"
                      className="w-full p-2 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-lg text-[11px]"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] uppercase font-bold text-slate-500 mb-1">Peso Aferido (g)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={newItemForm.weight}
                      onChange={(e) => setNewItemForm({ ...newItemForm, weight: Number(e.target.value) })}
                      className="w-full p-2 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-lg text-[11px] font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] uppercase font-bold text-slate-500 mb-1">Quilatagem (K)</label>
                    <select
                      value={newItemForm.karat}
                      onChange={(e) => setNewItemForm({ ...newItemForm, karat: Number(e.target.value) })}
                      className="w-full p-2 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 rounded-lg text-[11px] font-mono"
                    >
                      <option value={24}>24K (Puro — 99.9%)</option>
                      <option value={22}>22K (Moeda — 91.6%)</option>
                      <option value={18}>18K (Padrão — 75.0%)</option>
                      <option value={14}>14K (Médio — 58.3%)</option>
                      <option value={10}>10K (Baixo — 41.6%)</option>
                    </select>
                  </div>
                </div>

                {/* Sub-component to upload images of the piece */}
                <div className="bg-white/40 dark:bg-slate-900/40 p-3 rounded-xl border border-slate-200/50 dark:border-slate-800/80 space-y-2 mt-2">
                  <div className="flex justify-between items-center">
                    <span className="block text-[10px] uppercase font-bold text-slate-400">Fotos desta Peça</span>
                    <span className="text-[9px] text-slate-500 font-medium">Insira fotos para documentar a análise espectral/visual</span>
                  </div>
                  
                  <div className="flex gap-3 items-center">
                    {/* Add Photo triggers file upload */}
                    <label className="flex flex-col items-center justify-center border-2 border-dashed border-slate-200 hover:border-amber-500 dark:border-slate-800 dark:hover:border-amber-500 bg-white dark:bg-slate-900 rounded-xl p-2.5 w-24 h-20 cursor-pointer transition text-center shrink-0 shadow-xs">
                      <Plus size={16} className="text-amber-500 mb-1" />
                      <span className="text-[9px] font-bold text-slate-700 dark:text-slate-300">Escolher</span>
                      <span className="text-[7.5px] text-slate-400">Máx. 3MB</span>
                      <input
                        type="file"
                        multiple
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          if (e.target.files) {
                            Array.from(e.target.files).forEach((file: any) => {
                              const r = new FileReader();
                              r.onloadend = () => {
                                if (typeof r.result === "string") {
                                  setNewItemForm((prev) => ({
                                    ...prev,
                                    images: [...(prev.images || []), r.result as string]
                                  }));
                                }
                              };
                              r.readAsDataURL(file);
                            });
                          }
                        }}
                      />
                    </label>

                    {/* horizontal image thumbnail ribbon */}
                    <div className="flex-1 flex gap-2 overflow-x-auto py-1 scrollbar-thin max-w-full">
                      {newItemForm.images && newItemForm.images.length > 0 ? (
                        newItemForm.images.map((img, idx) => (
                          <div key={idx} className="relative w-20 h-20 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800 shrink-0 group shadow-md">
                            <img src={img} className="w-full h-full object-cover" alt={`Peça temporária ${idx}`} referrerPolicy="no-referrer" />
                            <button
                              type="button"
                              onClick={() => {
                                setNewItemForm((prev) => ({
                                  ...prev,
                                  images: prev.images.filter((_, i) => i !== idx)
                                }));
                              }}
                              className="absolute inset-0 bg-red-600/80 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white text-[9px] font-bold transition-all"
                            >
                              Excluir
                            </button>
                          </div>
                        ))
                      ) : (
                        <div className="flex flex-col justify-center h-20 px-2 text-slate-400 dark:text-slate-500 italic text-[10px] select-none">
                          Nenhuma imagem anexada. Suba fotos reais para facilitar a avaliação do avaliador.
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex justify-end pt-1">
                  <button
                    type="button"
                    onClick={handleAddPieceToForm}
                    className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-lg text-[10px]"
                  >
                    Adicionar Peça a Lista
                  </button>
                </div>

                {/* Form listed items preview */}
                {newLeadForm.items.length > 0 && (
                  <div className="bg-white dark:bg-slate-950 p-2.5 rounded-lg border border-amber-500/10 space-y-1.5 max-h-48 overflow-y-auto">
                    {newLeadForm.items.map((it, idx) => (
                      <div key={idx} className="flex justify-between items-center text-[11px] border-b border-slate-50 dark:border-slate-900/60 pb-1.5 pt-0.5">
                        <div className="flex items-center gap-3 min-w-0">
                          {/* Render peace thumbnail */}
                          {it.images && it.images.length > 0 ? (
                            <div className="flex gap-1 shrink-0">
                              {it.images.map((img, iIndex) => (
                                <img 
                                  key={iIndex} 
                                  src={img} 
                                  className="w-10 h-10 rounded-md object-cover border border-slate-100 dark:border-slate-800 shadow-xs" 
                                  alt="Foto da peça" 
                                  referrerPolicy="no-referrer"
                                />
                              ))}
                            </div>
                          ) : (
                            <div className="w-10 h-10 rounded-md bg-slate-100 dark:bg-slate-900 flex items-center justify-center border border-slate-200 dark:border-slate-800 text-[8px] text-slate-400 shrink-0 font-medium font-serif italic">
                              Sem foto
                            </div>
                          )}
                          <div className="truncate">
                            <span className="font-extrabold text-slate-800 dark:text-slate-200 block">
                              {idx+1}. {it.type} ({it.karat}K) - {it.description}
                            </span>
                            <span className="text-[10px] text-slate-400 font-mono">
                              Peso: <span className="font-bold text-amber-500">{it.weight}g</span>
                            </span>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemovePieceFromForm(idx)}
                          className="text-red-500 hover:bg-red-500/5 px-2.5 py-1 rounded-lg text-[10px] font-bold border border-transparent hover:border-red-500/10 transition"
                        >
                          Remover
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-[10px] uppercase font-bold text-slate-400 mb-1">Notas Iniciais do Lead</label>
                <textarea
                  value={newLeadForm.notes}
                  onChange={(e) => setNewLeadForm({ ...newLeadForm, notes: e.target.value })}
                  placeholder="Ex: Cliente negociando valor sentimental e prefere pagamento por Pix imediato"
                  className="w-full p-2.5 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-xl focus:outline-hidden font-semibold"
                  rows={2}
                />
              </div>

              <div className="border-t border-slate-100 dark:border-slate-800 pt-4 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 border border-slate-200 dark:border-slate-800 rounded-xl font-bold hover:bg-slate-50 hover:text-slate-900 transition"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-xl"
                >
                  Cadastrar Lead Integro
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 3. LIGHTBOX IMAGE ZOOM MODAL */}
      {zoomImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fade-in">
          <button onClick={() => setZoomImage(null)} className="absolute top-4 right-4 p-2 bg-slate-900/60 rounded-full hover:bg-slate-800 text-white transition">
            <X size={20} />
          </button>
          <img src={zoomImage} alt="Visualização Detalhada da Joia" className="max-w-full max-h-[85vh] rounded-2xl object-contain shadow-2xl" />
        </div>
      )}

    </div>
  );
}
