/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'admin_master' | 'gerente' | 'comprador' | 'avaliador' | 'financeiro' | 'atendente';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarUrl?: string;
  active: boolean;
}

export type LeadStatus = 'NOVOS LEADS' | 'EM ANÁLISE' | 'NEGOCIAÇÃO' | 'CONCLUÍDO';

export type LeadSource = 'Facebook Marketplace' | 'Facebook Ads' | 'Instagram' | 'Google' | 'Indicação' | 'WhatsApp' | 'Site' | 'Outros';

export type JewelType = 'Anel' | 'Aliança' | 'Cordão' | 'Pulseira' | 'Pingente' | 'Brinco' | 'Relógio' | 'Lote' | 'Outros';

export interface JewelryItem {
  id: string;
  leadId: string;
  type: JewelType;
  description: string;
  weight: number; // in grams
  karat: number;  // e.g. 24, 22, 18, 14, 10
  purity: number; // calculated percentage (e.g. 0.750 for 18K)
  condition: 'Novo' | 'Excelente' | 'Bom' | 'Desgastado' | 'Danificado';
  notes?: string;
  images: string[]; // Base64 or URL
}

export interface Evaluation {
  id: string;
  leadId: string;
  itemId: string;
  weight: number;
  karat: number;
  purity: number;
  goldQuoteUsed: number; // gold price per gram in BRL used
  marginPctUsed: number; // company margin percentage used
  operationalFeeUsed: number; // operational fee subtracted
  metalValue: number; // weight * purity * goldQuoteUsed
  calculatedMin: number;
  calculatedRecommended: number;
  calculatedMax: number;
  finalOffer: number;
  notes?: string;
  createdAt: string;
  evaluatorId: string;
}

export interface GoldQuote {
  id: string;
  valuePerGram24K: number; // baseline
  valuePerGram18K: number;
  valuePerGram14K: number;
  valuePerGram10K: number;
  updatedBy: string;
  createdAt: string;
}

export interface Lead {
  id: string;
  name: string;
  phone: string;
  whatsapp: string;
  email: string;
  cpf: string;
  city: string;
  state: string;
  source: LeadSource;
  notes: string;
  status: LeadStatus;
  resolution?: 'Compra realizada' | 'Perdido';
  createdAt: string;
  assignedUserId?: string; // Comprador/Avaliador responsavel
  items: JewelryItem[];
  evaluations: Evaluation[];
  documents: { id: string; name: string; type: string; url: string }[];
}

export interface Negotiation {
  id: string;
  leadId: string;
  createdAt: string;
  userId: string;
  userName: string;
  message: string;
  counterProposalAmount?: number;
  status: 'Pendente' | 'Aceita' | 'Recusada';
}

export interface Purchase {
  id: string;
  leadId: string;
  customerName: string;
  customerCpf: string;
  totalPaid: number;
  paymentMethod: 'PIX' | 'TED' | 'Dinheiro' | 'Transferência';
  createdAt: string;
  responsibleId: string;
  responsibleName: string;
  status: 'Concluída' | 'Cancelada';
  itemsSummary: string;
}

export interface InventoryItem {
  id: string;
  purchaseId: string;
  leadId: string;
  type: JewelType;
  description: string;
  weight: number;
  karat: number;
  purity: number;
  acquisitionCost: number;
  status: 'Disponível' | 'Fundido' | 'Revendido' | 'Baixado';
  createdAt: string;
}

export interface FinancialEntry {
  id: string;
  type: 'Receita' | 'Despesa' | 'Compra';
  category: string;
  amount: number;
  description: string;
  referenceId?: string; // purchase id or lead id
  createdAt: string;
  userId: string;
  paymentMethod?: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  priority: 'Baixa' | 'Média' | 'Alta';
  status: 'Pendente' | 'Em Andamento' | 'Concluída';
  responsibleId: string;
  responsibleName: string;
  leadId?: string;
  comments: { userId: string; userName: string; text: string; createdAt: string }[];
  createdAt: string;
}

export interface SystemNotification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  read: boolean;
  createdAt: string;
  recipientId?: string; // if targeted, else broadcast
}

export interface AuditLog {
  id: string;
  action: string;
  details: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  ip: string;
  createdAt: string;
}

export interface SystemSettings {
  companyName: string;
  cnpj: string;
  companyLogoUrl?: string;
  minMarginPct: number;
  idealMarginPct: number;
  maxMarginPct: number;
  operationalFeePct: number;
  financialFeePct: number;
  goldBaselinePrice24K: number; // standard BRL cotação
  whatsappGreetingTemplate?: string;
  receiptObservationDisclaimer?: string;
}
