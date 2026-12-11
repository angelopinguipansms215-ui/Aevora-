-- AEVORA CONTROL CENTER — Esquema Completo Supabase (Base de Dados, RLS, RBAC e Storage)
-- Execute este ficheiro no SQL Editor do seu projeto Supabase.

create extension if not exists pgcrypto;

-- 1. UTILIZADORES E PERMISSÕES (RBAC)
create table if not exists public.admin_users (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references auth.users(id) on delete set null,
  email text unique not null,
  full_name text not null,
  role text not null check (role in ('super_admin', 'gestor', 'editor', 'consultor_rh', 'consultor_comercial')),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.admin_users enable row level security;

-- Funções auxiliares de verificação de permissão (evita recursão de RLS)
create or replace function public.is_aevora_staff()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from public.admin_users
    where is_active = true
      and (
        user_id = auth.uid()
        or lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
      )
  );
$$;

create or replace function public.has_aevora_role(allowed_roles text[])
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from public.admin_users
    where is_active = true
      and role = any(allowed_roles)
      and (
        user_id = auth.uid()
        or lower(email) = lower(coalesce(auth.jwt() ->> 'email', ''))
      )
  );
$$;

create policy "Equipa pode consultar lista de utilizadores"
  on public.admin_users for select
  to authenticated
  using (public.is_aevora_staff());

create policy "Apenas super_admin gere utilizadores"
  on public.admin_users for all
  to authenticated
  using (public.has_aevora_role(array['super_admin']))
  with check (public.has_aevora_role(array['super_admin']));

-- 2. CONFIGURAÇÕES GERAIS E CONTEÚDOS DO WEBSITE
create table if not exists public.site_settings (
  id text primary key,
  content jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.site_settings enable row level security;

create policy "Leitura pública das configurações institucionais"
  on public.site_settings for select
  using (true);

create policy "Equipa autorizada atualiza configurações"
  on public.site_settings for all
  to authenticated
  using (public.has_aevora_role(array['super_admin', 'gestor', 'editor']))
  with check (public.has_aevora_role(array['super_admin', 'gestor', 'editor']));

-- 3. BIBLIOTECA MULTIMÉDIA (FOTOGRAFIAS E VÍDEOS)
create table if not exists public.media_assets (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('image', 'video')),
  category text not null check (category in ('Institucional', 'Serviços', 'AEVORA Jobs', 'Publicidade', 'Eventos', 'Portefólio')),
  title text not null,
  description text not null default '',
  file_path text not null,
  public_url text not null,
  display_order integer not null default 0,
  is_published boolean not null default false,
  mime_type text not null default '',
  file_size bigint not null default 0,
  created_at timestamptz not null default now()
);

alter table public.media_assets enable row level security;

create policy "Leitura pública de multimédia publicada"
  on public.media_assets for select
  using (is_published = true or public.is_aevora_staff());

create policy "Gestão autenticada de multimédia"
  on public.media_assets for all
  to authenticated
  using (public.has_aevora_role(array['super_admin', 'gestor', 'editor']))
  with check (public.has_aevora_role(array['super_admin', 'gestor', 'editor']));

-- 4. PUBLICIDADE, BANNERS E EVENTOS REAIS
create table if not exists public.campaigns (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  media_type text not null check (media_type in ('image', 'video')),
  media_url text not null,
  cta_label text not null default 'Saber mais',
  target_url text not null default '#contactos',
  placement text not null check (placement in ('hero', 'services', 'aevora_jobs', 'diagnostic', 'promotional')),
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.campaign_events (
  id uuid primary key default gen_random_uuid(),
  campaign_id uuid not null references public.campaigns(id) on delete cascade,
  event_type text not null check (event_type in ('view', 'click')),
  created_at timestamptz not null default now()
);

alter table public.campaigns enable row level security;
alter table public.campaign_events enable row level security;

create policy "Leitura pública de campanhas activas e equipa"
  on public.campaigns for select
  using (is_active = true or public.is_aevora_staff());

create policy "Gestão autenticada de campanhas"
  on public.campaigns for all
  to authenticated
  using (public.has_aevora_role(array['super_admin', 'gestor', 'editor']))
  with check (public.has_aevora_role(array['super_admin', 'gestor', 'editor']));

create policy "Registo público de eventos reais de campanha"
  on public.campaign_events for insert
  to anon, authenticated
  with check (true);

create policy "Leitura autenticada de eventos de campanha"
  on public.campaign_events for select
  to authenticated
  using (public.is_aevora_staff());

-- 5. SALA DE ENTREVISTA E GESTÃO DE CV — AEVORA JOBS
create table if not exists public.cv_applications (
  id uuid primary key default gen_random_uuid(),
  reference_code text unique not null,
  full_name text not null,
  phone text not null,
  email text not null,
  location text not null,
  age text,
  age_justification text,
  target_role text not null,
  professional_area text not null,
  target_sector text not null,
  target_location text not null,
  availability text not null,
  education_level text not null,
  institution text not null,
  courses text not null default '',
  certifications text not null default '',
  additional_training text not null default '',
  experiences jsonb not null default '[]'::jsonb,
  technical_skills text not null default '',
  soft_skills text not null default '',
  languages text not null default '',
  computer_tools text not null default '',
  other_qualifications text not null default '',
  interview_answers jsonb not null default '{}'::jsonb,
  cv_file_path text not null,
  certificate_paths jsonb not null default '[]'::jsonb,
  other_doc_paths jsonb not null default '[]'::jsonb,
  consent_accepted boolean not null default false check (consent_accepted = true),
  consent_timestamp timestamptz not null default now(),
  status text not null default 'Novo pedido' check (status in (
    'Novo pedido',
    'Em análise',
    'Informação adicional necessária',
    'Em preparação',
    'Aguardando aprovação',
    'Concluído',
    'Cancelado'
  )),
  internal_notes text not null default '',
  contracted_services text not null default '',
  prepared_response text not null default '',
  repositioned_cv_notes text not null default '',
  final_cv_path text,
  delivery_approved boolean not null default false,
  approved_by text,
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.cv_applications enable row level security;

create policy "Submissão pública da entrevista AEVORA Jobs"
  on public.cv_applications for insert
  to anon, authenticated
  with check (consent_accepted = true);

create policy "Consulta e gestão autenticada de CVs"
  on public.cv_applications for select
  to authenticated
  using (public.has_aevora_role(array['super_admin', 'gestor', 'consultor_rh']));

create policy "Atualização autenticada de CVs"
  on public.cv_applications for update
  to authenticated
  using (public.has_aevora_role(array['super_admin', 'gestor', 'consultor_rh']))
  with check (public.has_aevora_role(array['super_admin', 'gestor', 'consultor_rh']));

create policy "Eliminação autenticada de CVs (política de retenção)"
  on public.cv_applications for delete
  to authenticated
  using (public.has_aevora_role(array['super_admin', 'gestor']));

-- 6. DIAGNÓSTICO EMPRESARIAL E PROPOSTAS COMERCIAIS
create table if not exists public.business_diagnostics (
  id uuid primary key default gen_random_uuid(),
  reference_code text unique not null,
  company_name text not null,
  responsible_name text not null,
  phone text not null,
  email text not null,
  location text not null,
  sector text not null,
  company_size text not null,
  digital_presence jsonb not null default '{}'::jsonb,
  commercial_dev jsonb not null default '{}'::jsonb,
  operations_tech jsonb not null default '{}'::jsonb,
  hr_info jsonb not null default '{}'::jsonb,
  objectives jsonb not null default '{}'::jsonb,
  consent_accepted boolean not null default false check (consent_accepted = true),
  consent_timestamp timestamptz not null default now(),
  status text not null default 'Novo diagnóstico' check (status in (
    'Novo diagnóstico',
    'Em análise',
    'Contacto necessário',
    'Preparação da proposta',
    'Proposta enviada',
    'Negociação',
    'Convertido em cliente',
    'Não avançou'
  )),
  internal_analysis text not null default '',
  recommended_services jsonb not null default '[]'::jsonb,
  proposed_investment text not null default '',
  commercial_conditions text not null default '',
  proposal_pdf_path text,
  proposal_approved boolean not null default false,
  approved_by text,
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.business_diagnostics enable row level security;

create policy "Submissão pública de diagnóstico empresarial"
  on public.business_diagnostics for insert
  to anon, authenticated
  with check (consent_accepted = true);

create policy "Consulta autenticada de diagnósticos"
  on public.business_diagnostics for select
  to authenticated
  using (public.has_aevora_role(array['super_admin', 'gestor', 'consultor_comercial']));

create policy "Atualização autenticada de diagnósticos e propostas"
  on public.business_diagnostics for update
  to authenticated
  using (public.has_aevora_role(array['super_admin', 'gestor', 'consultor_comercial']))
  with check (public.has_aevora_role(array['super_admin', 'gestor', 'consultor_comercial']));

create policy "Eliminação autenticada de diagnósticos"
  on public.business_diagnostics for delete
  to authenticated
  using (public.has_aevora_role(array['super_admin', 'gestor']));

-- 7. SOLICITAÇÕES GERAIS E CONTACTOS
create table if not exists public.contact_requests (
  id uuid primary key default gen_random_uuid(),
  reference_code text,
  full_name text not null,
  company_name text not null,
  phone text not null,
  email text,
  service text not null,
  need_description text not null,
  category text not null default 'Proposta Comercial',
  status text not null default 'Novo pedido',
  internal_notes text not null default '',
  created_at timestamptz not null default now()
);

alter table public.contact_requests enable row level security;

create policy "Envio público de solicitações"
  on public.contact_requests for insert
  to anon, authenticated
  with check (true);

create policy "Leitura autenticada de solicitações"
  on public.contact_requests for select
  to authenticated
  using (public.is_aevora_staff());

create policy "Atualização autenticada de solicitações"
  on public.contact_requests for update
  to authenticated
  using (public.is_aevora_staff())
  with check (public.is_aevora_staff());

-- 8. REGISTO DE AUDITORIA ADMINISTRATIVA
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_email text not null,
  action text not null,
  entity_type text not null,
  entity_id text not null,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

alter table public.audit_logs enable row level security;

create policy "Equipa autenticada regista auditoria"
  on public.audit_logs for insert
  to authenticated
  with check (public.is_aevora_staff());

create policy "Gestores e super_admin consultam auditoria"
  on public.audit_logs for select
  to authenticated
  using (public.has_aevora_role(array['super_admin', 'gestor']));

-- 9. BUCKETS DE ARMAZENAMENTO (PÚBLICO PARA MEDIA & PRIVADO PARA DOCUMENTOS CONFIDENCIAIS)
insert into storage.buckets (id, name, public)
values ('aevora-assets', 'aevora-assets', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('aevora-private-docs', 'aevora-private-docs', false)
on conflict (id) do nothing;

-- Políticas de Storage: aevora-assets (imagens, vídeos, logótipo, banners públicos)
create policy "Leitura pública de media institucional"
  on storage.objects for select
  using (bucket_id = 'aevora-assets');

create policy "Equipa autorizada gere ficheiros públicos"
  on storage.objects for all
  to authenticated
  using (bucket_id = 'aevora-assets' and public.has_aevora_role(array['super_admin', 'gestor', 'editor']))
  with check (bucket_id = 'aevora-assets' and public.has_aevora_role(array['super_admin', 'gestor', 'editor']));

-- Políticas de Storage: aevora-private-docs (PRIVADO: CVs, Certificados e Propostas PDF)
-- Visitantes só podem enviar documentos para a pasta de entrada (cv-uploads/); nunca podem listar ou ler ficheiros privados.
create policy "Candidatos enviam documentos privados na submissão"
  on storage.objects for insert
  to anon, authenticated
  with check (
    bucket_id = 'aevora-private-docs'
    and name like 'cv-uploads/%'
  );

create policy "Apenas equipa autenticada lê e gere documentos privados"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'aevora-private-docs'
    and public.has_aevora_role(array['super_admin', 'gestor', 'consultor_rh', 'consultor_comercial'])
  );

create policy "Apenas equipa autenticada envia/elimina documentos privados finais"
  on storage.objects for all
  to authenticated
  using (
    bucket_id = 'aevora-private-docs'
    and public.has_aevora_role(array['super_admin', 'gestor', 'consultor_rh', 'consultor_comercial'])
  )
  with check (
    bucket_id = 'aevora-private-docs'
    and public.has_aevora_role(array['super_admin', 'gestor', 'consultor_rh', 'consultor_comercial'])
  );

-- Nota inicial de arranque: após criar o primeiro utilizador no Supabase Auth,
-- insira-o na tabela public.admin_users como 'super_admin' para ativar todas as permissões:
-- insert into public.admin_users (email, full_name, role) values ('seu-email@aevora.ao', 'Administrador AEVORA', 'super_admin');
