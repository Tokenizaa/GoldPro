/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { 
  Lead, 
  UserProfile, 
  GoldQuote, 
  Evaluation, 
  SystemSettings, 
  InventoryItem, 
  FinancialEntry, 
  Task, 
  AuditLog, 
  SystemNotification,
  Purchase
} from "../types";

export class ApiService {
  private static async request<T>(url: string, options?: RequestInit): Promise<T> {
    const headers = {
      "Content-Type": "application/json",
      ...(options?.headers || {}),
    };

    const res = await fetch(url, {
      ...options,
      headers,
    });

    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      throw new Error(errBody.error || `Falha na requisição: ${res.statusText}`);
    }

    return res.json() as Promise<T>;
  }

  // Auth Operations
  static async getSession(): Promise<UserProfile | null> {
    try {
      const data = await this.request<{ session: UserProfile | null }>("/api/session");
      return data.session;
    } catch {
      return null;
    }
  }

  static async login(email: string): Promise<UserProfile> {
    const data = await this.request<{ success: boolean; session: UserProfile }>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email }),
    });
    return data.session;
  }

  static async logout(): Promise<void> {
    await this.request<{ success: boolean }>("/api/auth/logout", {
      method: "POST",
    });
  }

  static async register(name: string, email: string, role: string): Promise<UserProfile> {
    const data = await this.request<{ success: boolean; profile: UserProfile }>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify({ name, email, role }),
    });
    return data.profile;
  }

  static async getProfiles(): Promise<UserProfile[]> {
    return this.request<UserProfile[]>("/api/profiles");
  }

  // System Settings
  static async getSettings(): Promise<SystemSettings> {
    return this.request<SystemSettings>("/api/settings");
  }

  static async updateSettings(settings: Partial<SystemSettings>): Promise<SystemSettings> {
    return this.request<SystemSettings>("/api/settings", {
      method: "PUT",
      body: JSON.stringify(settings),
    });
  }

  // Leads CRM Operations
  static async getLeads(): Promise<Lead[]> {
    return this.request<Lead[]>("/api/leads");
  }

  static async createLead(leadData: Partial<Lead>): Promise<Lead> {
    return this.request<Lead>("/api/leads", {
      method: "POST",
      body: JSON.stringify(leadData),
    });
  }

  static async addLead(leadData: Partial<Lead>): Promise<Lead> {
    return this.createLead(leadData);
  }

  static async updateLead(id: string, leadData: Partial<Lead>): Promise<Lead> {
    return this.request<Lead>(`/api/leads/${id}`, {
      method: "PUT",
      body: JSON.stringify(leadData),
    });
  }

  static async deleteLead(id: string): Promise<void> {
    await this.request<void>(`/api/leads/${id}`, {
      method: "DELETE",
    });
  }

  // Gold Quotes
  static async getQuotes(): Promise<GoldQuote[]> {
    return this.request<GoldQuote[]>("/api/quotes");
  }

  static async getGoldQuotes(): Promise<GoldQuote[]> {
    return this.getQuotes();
  }

  static async addQuote(value24K: number): Promise<GoldQuote> {
    return this.request<GoldQuote>("/api/quotes", {
      method: "POST",
      body: JSON.stringify({ valuePerGram24K: value24K }),
    });
  }

  static async addGoldQuote(value24K: number): Promise<GoldQuote> {
    return this.addQuote(value24K);
  }

  // Technical Evaluations
  static async evaluateItem(evaluationData: {
    leadId: string;
    itemId: string;
    weight: number;
    karat: number;
    goldQuoteUsed: number;
    marginPctUsed: number;
    operationalFeeUsed: number;
    notes?: string;
  }): Promise<Evaluation> {
    return this.request<Evaluation>("/api/evaluate", {
      method: "POST",
      body: JSON.stringify(evaluationData),
    });
  }

  static async addEvaluation(evaluationData: any): Promise<Evaluation> {
    return this.evaluateItem(evaluationData);
  }

  // Gold Purchases & Closing Deals
  static async getPurchases(): Promise<Purchase[]> {
    return this.request<Purchase[]>("/api/purchases");
  }

  static async createPurchase(purchaseData: {
    leadId: string;
    customerName?: string;
    customerCpf?: string;
    totalPaid: number;
    paymentMethod: string;
    responsibleName?: string;
    itemsSummary?: string;
  }): Promise<{ success: boolean; purchase: any }> {
    return this.request<{ success: boolean; purchase: any }>("/api/purchases", {
      method: "POST",
      body: JSON.stringify(purchaseData),
    });
  }

  static async addPurchase(purchaseData: any): Promise<{ success: boolean; purchase: any }> {
    return this.createPurchase(purchaseData);
  }

  // Gold Stock Inventory
  static async getInventory(): Promise<InventoryItem[]> {
    return this.request<InventoryItem[]>("/api/inventory");
  }

  static async updateInventoryStatus(id: string, status: InventoryItem["status"]): Promise<InventoryItem> {
    return this.request<InventoryItem>(`/api/inventory/${id}`, {
      method: "PUT",
      body: JSON.stringify({ status }),
    });
  }

  // Financial Ledger
  static async getFinanceEntries(): Promise<FinancialEntry[]> {
    return this.request<FinancialEntry[]>("/api/finance");
  }

  static async getFinancialEntries(): Promise<FinancialEntry[]> {
    return this.getFinanceEntries();
  }

  static async createFinanceEntry(entry: {
    type: string;
    category: string;
    amount: number;
    description: string;
  }): Promise<FinancialEntry> {
    return this.request<FinancialEntry>("/api/finance", {
      method: "POST",
      body: JSON.stringify(entry),
    });
  }

  static async addFinancialEntry(entry: any): Promise<FinancialEntry> {
    return this.createFinanceEntry(entry);
  }

  // Tasks Dashboard
  static async getTasks(): Promise<Task[]> {
    return this.request<Task[]>("/api/tasks");
  }

  static async createTask(taskData: Partial<Task>): Promise<Task> {
    return this.request<Task>("/api/tasks", {
      method: "POST",
      body: JSON.stringify(taskData),
    });
  }

  static async addTask(taskData: any): Promise<Task> {
    return this.createTask(taskData);
  }

  static async updateTask(id: string, taskData: Partial<Task> & { commentText?: string }): Promise<Task> {
    return this.request<Task>(`/api/tasks/${id}`, {
      method: "PUT",
      body: JSON.stringify(taskData),
    });
  }

  static async deleteTask(id: string): Promise<void> {
    await this.request<void>(`/api/tasks/${id}`, {
      method: "DELETE",
    });
  }

  // System Notifications
  static async getNotifications(): Promise<SystemNotification[]> {
    return this.request<SystemNotification[]>("/api/notifications");
  }

  static async readAllNotifications(): Promise<void> {
    await this.request<void>("/api/notifications/read-all", {
      method: "POST",
    });
  }

  static async markNotificationAsRead(id: string): Promise<void> {
    await this.readAllNotifications();
  }

  // Audit Logs
  static async getAuditLogs(): Promise<AuditLog[]> {
    return this.request<AuditLog[]>("/api/audit");
  }

  // AI evaluation suggestion (Powered by server-side Gemini 3.5 Flash)
  static async requestAIEvaluation(params: {
    itemDescription: string;
    weight: number;
    karat: number;
    currentQuote: number;
  }): Promise<{ suggestion: string }> {
    return this.request<{ suggestion: string }>("/api/ai/evaluate-suggest", {
      method: "POST",
      body: JSON.stringify(params),
    });
  }

  // Database & Migrations Management
  static async getDatabaseStatus(): Promise<{
    configured: boolean;
    url: string;
    key: string;
    appliedMigrations: any[];
    envStatus: string;
    connectionTest: string;
  }> {
    return this.request<any>("/api/db/status");
  }

  static async testDatabaseConnection(): Promise<{
    success: boolean;
    status: string;
    message: string;
  }> {
    return this.request<any>("/api/db/test-connection", {
      method: "POST"
    });
  }

  static async getMigrationDetails(): Promise<{
    fileName: string;
    filePath: string;
    content: string;
    sections: any[];
  }> {
    return this.request<any>("/api/db/migration-details");
  }

  static async applyMigrations(): Promise<{
    success: boolean;
    record: any;
    logs: string[];
  }> {
    return this.request<any>("/api/db/apply-migrations", {
      method: "POST"
    });
  }
}
