-- =============================================================================
-- GOLDCRM PRO — CONFIGURAÇÃO COMPLETA DE SEGURANÇA E POLÍTICAS RLS (SUPABASE)
-- =============================================================================
-- Este arquivo SQL implementa toda a arquitetura de banco de dados relacional,
-- tabelas, triggers de sincronização autenticada, perfis RBAC e as regras
-- estritas de Row Level Security (RLS) para o Supabase.
--
-- Perfis Operacionais Suportados:
--   1. admin_master : Acesso irrestrito de leitura, gravação e auditoria.
--   2. gerente      : Acesso tático de escrita, movimentação e cotação.
--   3. comprador    : Foco em negociação, leads e fechamento de compras de ouro.
--   4. avaliador    : Foco em especificações técnicas de quilates, teor e laudos.
--   5. financeiro   : Foco em lançamentos de caixa, liquidações e fluxo operativo.
--   6. atendente    : Foco em triagem, captação, novos leads e tarefas básicas.
-- =============================================================================

-- -------------------------------------------------------------------------
-- 1. TIPOS CUSTOMIZADOS E ENUMS
-- -------------------------------------------------------------------------
CREATE TYPE user_role AS ENUM ('admin_master', 'gerente', 'comprador', 'avaliador', 'financeiro', 'atendente');
CREATE TYPE lead_status AS ENUM ('Novo Lead', 'Aguardando Fotos', 'Fotos Recebidas', 'Em Avaliação', 'Oferta Apresentada', 'Em Negociação', 'Compra Confirmada', 'Recusado', 'Arquivado');
CREATE TYPE inventory_status AS ENUM ('Disponível', 'Em Processamento', 'Mesa de Fundição', 'Refinado', 'Revendido', 'Melted');
CREATE TYPE finance_type AS ENUM ('Compra', 'Despesa', 'Receita', 'Aporte');

-- -------------------------------------------------------------------------
-- 2. TABELA DE PERFIS (Sincronizada com Auth do Supabase)
-- -------------------------------------------------------------------------
CREATE TABLE public.profiles (
    id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    role user_role NOT NULL DEFAULT 'atendente',
    active BOOLEAN NOT NULL DEFAULT TRUE,
    avatar_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

-- Habilitar RLS na tabela de perfis
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

-- -------------------------------------------------------------------------
-- 3. PROVEDOR OPERATIVO DE CONFIGURAÇÕES MESA DE OURO
-- -------------------------------------------------------------------------
CREATE TABLE public.settings (
    id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1), -- Garante registro único global
    company_name TEXT NOT NULL DEFAULT 'GoldCRM Pro S/A',
    cnpj TEXT NOT NULL DEFAULT '12.345.678/0001-90',
    company_logo_url TEXT,
    min_margin_pct NUMERIC(5,2) NOT NULL DEFAULT 15.00,
    ideal_margin_pct NUMERIC(5,2) NOT NULL DEFAULT 25.00,
    max_margin_pct NUMERIC(5,2) NOT NULL DEFAULT 40.00,
    operational_fee_pct NUMERIC(5,2) NOT NULL DEFAULT 4.50,
    financial_fee_pct NUMERIC(5,2) NOT NULL DEFAULT 2.50,
    gold_baseline_price_24k NUMERIC(10,2) NOT NULL DEFAULT 395.50,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;

-- -------------------------------------------------------------------------
-- 4. PIPELINE DE LEADS E PEÇAS DE OURO
-- -------------------------------------------------------------------------
CREATE TABLE public.leads (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    name TEXT NOT NULL,
    phone TEXT NOT NULL,
    whatsapp TEXT,
    email TEXT,
    cpf TEXT,
    city TEXT,
    state TEXT,
    source TEXT DEFAULT 'Site',
    notes TEXT,
    status lead_status NOT NULL DEFAULT 'Novo Lead',
    assigned_user_id UUID REFERENCES public.profiles(id) ON DELETE SET NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;

-- Sub-itens de ouro associados aos leads
CREATE TABLE public.lead_items (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    lead_id UUID REFERENCES public.leads(id) ON DELETE CASCADE NOT NULL,
    type TEXT NOT NULL, -- ex: 'Corrente', 'Anel', 'Lote Ouro'
    description TEXT NOT NULL,
    weight NUMERIC(10,2) NOT NULL,
    karat INTEGER NOT NULL DEFAULT 18,
    purity NUMERIC(4,3) NOT NULL DEFAULT 0.750,
    condition TEXT DEFAULT 'Bom',
    notes TEXT,
    images TEXT[] DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

ALTER TABLE public.lead_items ENABLE ROW LEVEL SECURITY;

-- -------------------------------------------------------------------------
-- 5. HISTÓRICO DE COTAÇÕES DE OURO (MESA DE CÂMBIO)
-- -------------------------------------------------------------------------
CREATE TABLE public.gold_quotes (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    value_per_gram_24k NUMERIC(10,2) NOT NULL,
    value_per_gram_18k NUMERIC(10,2) NOT NULL,
    value_per_gram_14k NUMERIC(10,2) NOT NULL,
    value_per_gram_10k NUMERIC(10,2) NOT NULL,
    updated_by_name TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

ALTER TABLE public.gold_quotes ENABLE ROW LEVEL SECURITY;

-- -------------------------------------------------------------------------
-- 6. AVALIAÇÕES OPERACIONAIS TÉCNICAS
-- -------------------------------------------------------------------------
CREATE TABLE public.evaluations (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    lead_id UUID REFERENCES public.leads(id) ON DELETE CASCADE NOT NULL,
    item_id UUID REFERENCES public.lead_items(id) ON DELETE CASCADE NOT NULL,
    weight NUMERIC(10,2) NOT NULL,
    karat INTEGER NOT NULL,
    purity NUMERIC(4,3) NOT NULL,
    gold_quote_used NUMERIC(10,2) NOT NULL,
    margin_pct_used NUMERIC(5,2) NOT NULL,
    operational_fee_used NUMERIC(5,2) NOT NULL,
    metal_value NUMERIC(10,2) NOT NULL,
    calculated_min NUMERIC(10,2) NOT NULL,
    calculated_recommended NUMERIC(10,2) NOT NULL,
    calculated_max NUMERIC(10,2) NOT NULL,
    final_offer NUMERIC(10,2) NOT NULL,
    notes TEXT,
    evaluator_id UUID REFERENCES public.profiles(id) DEFAULT auth.uid(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

ALTER TABLE public.evaluations ENABLE ROW LEVEL SECURITY;

-- -------------------------------------------------------------------------
-- 7. CONTRATOS DE COMPRAS CONCLUÍDAS (CASH OUT)
-- -------------------------------------------------------------------------
CREATE TABLE public.purchases (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    lead_id UUID REFERENCES public.leads(id) ON DELETE RESTRICT NOT NULL,
    customer_name TEXT NOT NULL,
    customer_cpf TEXT NOT NULL,
    total_paid NUMERIC(12,2) NOT NULL,
    payment_method TEXT NOT NULL,
    responsible_id UUID REFERENCES public.profiles(id) NOT NULL,
    responsible_name TEXT NOT NULL,
    items_summary TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

ALTER TABLE public.purchases ENABLE ROW LEVEL SECURITY;

-- -------------------------------------------------------------------------
-- 8. ESTOQUE E COFRE DE METAIS PRECIOSOS (INVENTORY)
-- -------------------------------------------------------------------------
CREATE TABLE public.inventory (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    purchase_id UUID REFERENCES public.purchases(id) ON DELETE SET NULL,
    lead_id UUID REFERENCES public.leads(id) ON DELETE SET NULL,
    type TEXT NOT NULL,
    description TEXT NOT NULL,
    weight NUMERIC(10,2) NOT NULL,
    karat INTEGER NOT NULL,
    purity NUMERIC(4,3) NOT NULL,
    acquisition_cost NUMERIC(12,2) NOT NULL,
    status inventory_status NOT NULL DEFAULT 'Disponível',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

ALTER TABLE public.inventory ENABLE ROW LEVEL SECURITY;

-- -------------------------------------------------------------------------
-- 9. JORNAL FINANCEIRO (ENTRADAS, SAÍDAS E FLUXO DE CAIXA)
-- -------------------------------------------------------------------------
CREATE TABLE public.financial_entries (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    type finance_type NOT NULL,
    category TEXT NOT NULL,
    amount NUMERIC(12,2) NOT NULL,
    description TEXT,
    reference_id UUID, -- Conecta com compra_id ou estoque_id
    user_id UUID REFERENCES public.profiles(id) DEFAULT auth.uid(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

ALTER TABLE public.financial_entries ENABLE ROW LEVEL SECURITY;

-- -------------------------------------------------------------------------
-- 10. TAREFAS INTEGRADAS DO TIME
-- -------------------------------------------------------------------------
CREATE TABLE public.tasks (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    due_date DATE,
    priority TEXT DEFAULT 'Média',
    status TEXT DEFAULT 'Pendente',
    responsible_id UUID REFERENCES public.profiles(id) ON DELETE CASCADE NOT NULL,
    responsible_name TEXT NOT NULL,
    lead_id UUID REFERENCES public.leads(id) ON DELETE SET NULL,
    comments JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

ALTER TABLE public.tasks ENABLE ROW LEVEL SECURITY;

-- -------------------------------------------------------------------------
-- 11. REGISTRO DE AUDITORIA OPERACIONAL (AUDIT LOGS)
-- -------------------------------------------------------------------------
CREATE TABLE public.audit_logs (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    action TEXT NOT NULL,
    details TEXT NOT NULL,
    user_id UUID REFERENCES public.profiles(id),
    user_name TEXT,
    user_role TEXT,
    ip TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc'::text, NOW()) NOT NULL
);

ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;


-- =============================================================================
-- DECLARAÇÃO DAS POLÍTICAS DE RLS (ROW LEVEL SECURITY) COMPLETA
-- =============================================================================

-- Função auxiliar interna para obter a role atual do remetente autenticado
CREATE OR REPLACE FUNCTION public.get_current_user_role()
RETURNS user_role AS $$
  SELECT role FROM public.profiles WHERE id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER;


-- -------------------------------------------------------------------------
-- POLÍTICAS: PROFILES
-- -------------------------------------------------------------------------
-- Qualquer operador logado pode ler perfis para atribuições.
CREATE POLICY "Leitura de perfis habilitada para autenticados" 
    ON public.profiles FOR SELECT 
    USING (auth.role() = 'authenticated');

-- Apenas Admin Master ou Gerente pode reconfigurar ou cadastrar perfis diretamente.
CREATE POLICY "Admin/Manager escreve perfis" 
    ON public.profiles FOR ALL 
    USING (public.get_current_user_role() IN ('admin_master', 'gerente'));


-- -------------------------------------------------------------------------
-- POLÍTICAS: SETTINGS
-- -------------------------------------------------------------------------
-- Toda a equipe autenticada precisa ver as regras de margem de oferta e cotação de baseline.
CREATE POLICY "Mesa de ouro lê configurações globais" 
    ON public.settings FOR SELECT 
    USING (auth.role() = 'authenticated');

-- Apenas Admin e Gerente atualizam taxas operativas e baseline.
CREATE POLICY "Admin/Manager reconfigura mesa de ouro" 
    ON public.settings FOR UPDATE 
    USING (public.get_current_user_role() IN ('admin_master', 'gerente'));


-- -------------------------------------------------------------------------
-- POLÍTICAS: LEADS E ITENS DO PIPELINE
-- -------------------------------------------------------------------------
-- Todos os membros autenticados lêem e inserem no CRM de Leads.
CREATE POLICY "Mesa lê todos os leads" 
    ON public.leads FOR SELECT 
    USING (auth.role() = 'authenticated');

CREATE POLICY "Mesa insere novos leads" 
    ON public.leads FOR INSERT 
    WITH CHECK (auth.role() = 'authenticated');

-- Modificação é liberada para toda a equipe que executa a triagem, exceto financeiro que é focado em caixa.
CREATE POLICY "Operadores atualizam dados dos leads" 
    ON public.leads FOR UPDATE 
    USING (public.get_current_user_role() != 'financeiro');

-- Exclusão física de registros é restrita ao Admin Master ou Gerenciamento.
CREATE POLICY "Exclusão de leads restrita à chefia" 
    ON public.leads FOR DELETE 
    USING (public.get_current_user_role() IN ('admin_master', 'gerente'));

-- Políticas para itens de ouro do lead (lead_items)
CREATE POLICY "Leitura de itens de metal liberada" 
    ON public.lead_items FOR SELECT 
    USING (auth.role() = 'authenticated');

CREATE POLICY "Inserção de itens de metal liberada" 
    ON public.lead_items FOR INSERT 
    WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Alteração de itens de metal liberada" 
    ON public.lead_items FOR UPDATE 
    USING (public.get_current_user_role() != 'financeiro');

CREATE POLICY "Exclusão de itens de metal liberada para chefia" 
    ON public.lead_items FOR DELETE 
    USING (public.get_current_user_role() IN ('admin_master', 'gerente'));


-- -------------------------------------------------------------------------
-- POLÍTICAS: HISTÓRICO DE COTAÇÕES
-- -------------------------------------------------------------------------
-- Qualquer operador precisa ler a mesa de câmbio.
CREATE POLICY "Ver cotações do dia" 
    ON public.gold_quotes FOR SELECT 
    USING (auth.role() = 'authenticated');

-- Apenas o Avaliador, Administrador Master ou Gerente estabelece nova cotação baseline.
CREATE POLICY "Avaliador/Admin/Gerente estabelece nova cotação" 
    ON public.gold_quotes FOR INSERT 
    WITH CHECK (public.get_current_user_role() IN ('admin_master', 'gerente', 'avaliador'));


-- -------------------------------------------------------------------------
-- POLÍTICAS: AVALIAÇÕES OPERACIONAIS TÉCNICAS
-- -------------------------------------------------------------------------
-- Qualquer operador operativo logado visualiza laudos técnicos de ouro.
CREATE POLICY "Visualizar laudos de avaliação" 
    ON public.evaluations FOR SELECT 
    USING (auth.role() = 'authenticated');

-- Somente Perfis de Precisão (Avaliador, Gerente ou Admin) produzem laudos de laia e quilates.
CREATE POLICY "Precisão escreve avaliações" 
    ON public.evaluations FOR INSERT 
    WITH CHECK (public.get_current_user_role() IN ('admin_master', 'gerente', 'avaliador'));


-- -------------------------------------------------------------------------
-- POLÍTICAS: CONTRATOS DE COMPRAS REALIZADAS (CASH OUT)
-- -------------------------------------------------------------------------
-- Protege informações sensíveis de contratos fechados. Visível apenas por Admin, Gerente, Comprador e Financeiro.
-- Atendentes e avaliadores corporativos puros não veem o diário de fechamentos consolidados.
CREATE POLICY "Acesso restrito ao diário de fechamentos" 
    ON public.purchases FOR SELECT 
    USING (public.get_current_user_role() IN ('admin_master', 'gerente', 'comprador', 'financeiro'));

-- Apenas o Comprador Especialista, Gerente, ou Admin pode registrar um fechamento.
CREATE POLICY "Registro de compras restrito aos fechadores" 
    ON public.purchases FOR INSERT 
    WITH CHECK (public.get_current_user_role() IN ('admin_master', 'gerente', 'comprador'));


-- -------------------------------------------------------------------------
-- POLÍTICAS: ESTOQUE E COFRE DE METAIS PRECIOSOS (INVENTORY)
-- -------------------------------------------------------------------------
-- Toda a equipe operacional pode monitorar as gramas do estoque.
CREATE POLICY "Auditar gramas do estoque" 
    ON public.inventory FOR SELECT 
    USING (auth.role() = 'authenticated');

-- Adições no estoque ocorrem por fluxo transacional de compra (Compradores, Gerentes, Admins).
CREATE POLICY "Gatilho de entrada no estoque" 
    ON public.inventory FOR INSERT 
    WITH CHECK (public.get_current_user_role() IN ('admin_master', 'gerente', 'comprador'));

-- Baixa de inventário (Venda, Refino, Fundição) é restrita a Admin Master ou Gerenciamento.
CREATE POLICY "Baixa no estoque restrita à chefia" 
    ON public.inventory FOR UPDATE 
    USING (public.get_current_user_role() IN ('admin_master', 'gerente'));


-- -------------------------------------------------------------------------
-- POLÍTICAS: JORNAL FINANCEIRO (FLUXO DE CAIXA)
-- -------------------------------------------------------------------------
-- Apenas Finanças, Gerente e Admin veem despesas operacionais da corporação.
CREATE POLICY "Finanças visualiza fluxo de caixa" 
    ON public.financial_entries FOR SELECT 
    USING (public.get_current_user_role() IN ('admin_master', 'gerente', 'financeiro'));

-- Gravações manuais e provisões no diário.
CREATE POLICY "Finanças registra fluxo de caixa" 
    ON public.financial_entries FOR INSERT 
    WITH CHECK (public.get_current_user_role() IN ('admin_master', 'gerente', 'financeiro'));


-- -------------------------------------------------------------------------
-- POLÍTICAS: TAREFAS INTEGRADAS DO TIME
-- -------------------------------------------------------------------------
-- Operadores lêem e agem em cima das tarefas corporativas atribuídas a qualquer membro.
CREATE POLICY "Equipe visualiza tarefas corporativas" 
    ON public.tasks FOR SELECT 
    USING (auth.role() = 'authenticated');

CREATE POLICY "Equipe cria tarefas" 
    ON public.tasks FOR INSERT 
    WITH CHECK (auth.role() = 'authenticated');

CREATE POLICY "Equipe atualiza tarefas" 
    ON public.tasks FOR UPDATE 
    USING (auth.role() = 'authenticated');

CREATE POLICY "Admin/Manager ou duto da tarefa exclui tarefas" 
    ON public.tasks FOR DELETE 
    USING (
        public.get_current_user_role() IN ('admin_master', 'gerente') 
        OR public.id::text = auth.uid()::text
    );


-- -------------------------------------------------------------------------
-- POLÍTICAS: REGISTRO DE AUDITORIA OPERACIONAL (AUDIT LOGS)
-- -------------------------------------------------------------------------
-- Protegido ao extremo. Apenas os diretores e compliance (Admin Master ou Gerente) podem auditar logs.
CREATE POLICY "Leitura de logs restrita ao compliance" 
    ON public.audit_logs FOR SELECT 
    USING (public.get_current_user_role() IN ('admin_master', 'gerente'));

-- A inserção automática é liberada para qualquer ação do sistema autenticado.
CREATE POLICY "Gravação automática de auditoria" 
    ON public.audit_logs FOR INSERT 
    WITH CHECK (auth.role() = 'authenticated');


-- =============================================================================
-- TRGGER AUTOMÁTICO: SYNC AUTH.USERS PARA PUBLIC.PROFILES
-- =============================================================================
-- Esse trigger garante que, sempre que um usuário se cadastrar pelo Supabase Auth,
-- seu perfil público correspondente seja criado de forma íntegra e segura.

CREATE OR REPLACE FUNCTION public.handle_new_user_signup()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, name, email, role, active, avatar_url)
  VALUES (
    new.id,
    COALESCE(new.raw_user_meta_data->>'name', 'Novo Profissional'),
    new.email,
    COALESCE((new.raw_user_meta_data->>'role')::user_role, 'atendente'::user_role),
    TRUE,
    COALESCE(new.raw_user_meta_data->>'avatar_url', 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&q=80')
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user_signup();
