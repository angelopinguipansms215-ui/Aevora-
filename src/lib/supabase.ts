import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type {
  AdminUserRecord,
  AuditLogEntry,
  BusinessDiagnosticPayload,
  CampaignEventStats,
  CampaignItem,
  ContactRequestPayload,
  CvApplicationPayload,
  MediaAsset,
  MediaCategory,
  SiteContent,
  StoredBusinessDiagnostic,
  StoredContactRequest,
  StoredCvApplication,
} from '../types/aevora';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim() || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY?.trim() || '';

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase: SupabaseClient | null = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    })
  : null;

// --- Segurança, Validação e Protecção contra Submissões Abusivas ---

export function sanitizeExternalUrl(url: string): string {
  const trimmed = url.trim();
  if (!trimmed) return '#contactos';
  if (trimmed.startsWith('#') || trimmed.startsWith('/')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:' || parsed.protocol === 'mailto:' || parsed.protocol === 'tel:') {
      return parsed.toString();
    }
    return '#contactos';
  } catch {
    return '#contactos';
  }
}

export function generateReferenceCode(prefix: 'CV' | 'DG' | 'CT'): string {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randPart = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `AEV-${prefix}-${datePart}-${randPart}`;
}

export function validateUploadFile(
  file: File,
  kind: 'image' | 'video' | 'document'
): { valid: boolean; error?: string } {
  const ext = file.name.split('.').pop()?.toLowerCase() || '';

  if (kind === 'image') {
    const allowedMime = ['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml'];
    const allowedExt = ['jpg', 'jpeg', 'png', 'webp', 'svg'];
    if (!allowedMime.includes(file.type) && !allowedExt.includes(ext)) {
      return { valid: false, error: 'Formato de imagem inválido. Utilize JPG, PNG, WebP ou SVG.' };
    }
    if (file.size > 10 * 1024 * 1024) {
      return { valid: false, error: 'A imagem não pode ultrapassar 10 MB.' };
    }
    return { valid: true };
  }

  if (kind === 'video') {
    const allowedMime = ['video/mp4', 'video/webm', 'video/quicktime'];
    const allowedExt = ['mp4', 'webm', 'mov'];
    if (!allowedMime.includes(file.type) && !allowedExt.includes(ext)) {
      return { valid: false, error: 'Formato de vídeo inválido. Utilize MP4, WebM ou MOV.' };
    }
    if (file.size > 80 * 1024 * 1024) {
      return { valid: false, error: 'O vídeo não pode ultrapassar 80 MB.' };
    }
    return { valid: true };
  }

  // Documentos confidenciais (CVs, Certificados, Propostas PDF)
  const allowedDocMime = [
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ];
  const allowedDocExt = ['pdf', 'docx'];
  if (!allowedDocMime.includes(file.type) && !allowedDocExt.includes(ext)) {
    return { valid: false, error: 'Formato de documento inválido. Utilize apenas PDF ou DOCX.' };
  }
  if (file.size > 15 * 1024 * 1024) {
    return { valid: false, error: 'O documento não pode ultrapassar 15 MB.' };
  }
  return { valid: true };
}

const SUBMISSION_TIMESTAMPS: Record<string, number> = {};

export function checkSubmissionCooldown(key: string, cooldownMs = 15000): boolean {
  const now = Date.now();
  const last = SUBMISSION_TIMESTAMPS[key] || 0;
  if (now - last < cooldownMs) {
    return false;
  }
  SUBMISSION_TIMESTAMPS[key] = now;
  return true;
}

// --- Auditoria Administrativa ---

export async function logAdminAction(
  action: string,
  entityType: string,
  entityId: string,
  details: Record<string, unknown> = {}
): Promise<void> {
  if (!supabase) return;
  const { data } = await supabase.auth.getSession();
  const actorEmail = data.session?.user?.email;
  if (!actorEmail) return;

  await supabase.from('audit_logs').insert({
    actor_email: actorEmail,
    action,
    entity_type: entityType,
    entity_id: entityId,
    details,
  });
}

export async function fetchAuditLogs(): Promise<AuditLogEntry[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('audit_logs')
    .select('id, actor_email, action, entity_type, entity_id, details, created_at')
    .order('created_at', { ascending: false })
    .limit(30);

  if (error || !data) return [];
  return data as AuditLogEntry[];
}

// --- Configurações Gerais e Conteúdos do Website ---

export async function fetchSiteConfigFromSupabase(): Promise<Partial<SiteContent> | null> {
  if (!supabase) return null;

  try {
    const { data, error } = await supabase
      .from('site_settings')
      .select('content')
      .eq('id', 'aevora_main')
      .maybeSingle();

    if (error || !data?.content) {
      return null;
    }

    return data.content as Partial<SiteContent>;
  } catch {
    return null;
  }
}

export async function saveSiteConfigToSupabase(content: SiteContent): Promise<{ ok: boolean; error?: string }> {
  if (!supabase) {
    return { ok: false, error: 'Supabase não configurado.' };
  }

  const { data: sessionData } = await supabase.auth.getSession();
  if (!sessionData.session) {
    return { ok: false, error: 'Sessão administrativa autenticada necessária.' };
  }

  const { error } = await supabase.from('site_settings').upsert(
    {
      id: 'aevora_main',
      content,
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'id' }
  );

  if (error) {
    return { ok: false, error: error.message };
  }

  await logAdminAction('Atualização de configurações institucionais', 'site_settings', 'aevora_main');
  return { ok: true };
}

export async function uploadBrandAssetToSupabase(
  file: File,
  folder: 'logos' | 'photos' | 'banners' | 'videos'
): Promise<{ publicUrl: string | null; filePath?: string; error?: string }> {
  if (!supabase) {
    return { publicUrl: null, error: 'Supabase não configurado.' };
  }

  const kind = folder === 'videos' ? 'video' : 'image';
  const check = validateUploadFile(file, kind);
  if (!check.valid) {
    return { publicUrl: null, error: check.error };
  }

  const { data: sessionData } = await supabase.auth.getSession();
  if (!sessionData.session) {
    return { publicUrl: null, error: 'Autenticação necessária.' };
  }

  const ext = file.name.split('.').pop()?.toLowerCase() || (kind === 'video' ? 'mp4' : 'png');
  const filePath = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from('aevora-assets')
    .upload(filePath, file, { upsert: true });

  if (uploadError) {
    return { publicUrl: null, error: uploadError.message };
  }

  const { data } = supabase.storage.from('aevora-assets').getPublicUrl(filePath);
  return { publicUrl: data.publicUrl, filePath };
}

// --- Módulo 2: Biblioteca Multimédia ---

export async function fetchMediaAssets(onlyPublished = false): Promise<MediaAsset[]> {
  if (!supabase) return [];
  let query = supabase
    .from('media_assets')
    .select('*')
    .order('display_order', { ascending: true })
    .order('created_at', { ascending: false });

  if (onlyPublished) {
    query = query.eq('is_published', true);
  }

  const { data, error } = await query;
  if (error || !data) return [];
  return data as MediaAsset[];
}

export async function createMediaAsset(params: {
  file: File;
  type: 'image' | 'video';
  category: MediaCategory;
  title: string;
  description: string;
  display_order: number;
  is_published: boolean;
}): Promise<{ data?: MediaAsset; error?: string }> {
  if (!supabase) return { error: 'Supabase não configurado.' };

  const validation = validateUploadFile(params.file, params.type);
  if (!validation.valid) return { error: validation.error };

  const uploadRes = await uploadBrandAssetToSupabase(
    params.file,
    params.type === 'video' ? 'videos' : 'photos'
  );
  if (!uploadRes.publicUrl || !uploadRes.filePath) {
    return { error: uploadRes.error || 'Erro ao carregar ficheiro.' };
  }

  const { data, error } = await supabase
    .from('media_assets')
    .insert({
      type: params.type,
      category: params.category,
      title: params.title.trim(),
      description: params.description.trim(),
      file_path: uploadRes.filePath,
      public_url: uploadRes.publicUrl,
      display_order: params.display_order,
      is_published: params.is_published,
      mime_type: params.file.type || '',
      file_size: params.file.size,
    })
    .select()
    .single();

  if (error) return { error: error.message };
  await logAdminAction('Carregamento multimédia', 'media_assets', String(data.id), { title: params.title });
  return { data: data as MediaAsset };
}

export async function updateMediaAsset(
  id: string,
  updates: Partial<Pick<MediaAsset, 'title' | 'description' | 'category' | 'display_order' | 'is_published' | 'file_path' | 'public_url' | 'mime_type' | 'file_size'>>
): Promise<{ ok: boolean; error?: string }> {
  if (!supabase) return { ok: false, error: 'Supabase não configurado.' };
  const { error } = await supabase.from('media_assets').update(updates).eq('id', id);
  if (error) return { ok: false, error: error.message };
  await logAdminAction('Edição multimédia', 'media_assets', id, updates);
  return { ok: true };
}

export async function deleteMediaAsset(asset: MediaAsset): Promise<{ ok: boolean; error?: string }> {
  if (!supabase) return { ok: false, error: 'Supabase não configurado.' };
  if (asset.file_path) {
    await supabase.storage.from('aevora-assets').remove([asset.file_path]);
  }
  const { error } = await supabase.from('media_assets').delete().eq('id', asset.id);
  if (error) return { ok: false, error: error.message };
  await logAdminAction('Eliminação multimédia', 'media_assets', asset.id, { title: asset.title });
  return { ok: true };
}

// --- Módulo 3: Campanhas e Banners + Eventos Reais ---

export async function fetchCampaigns(onlyActiveScheduled = false): Promise<CampaignItem[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('campaigns')
    .select('*')
    .order('created_at', { ascending: false });

  if (error || !data) return [];
  const list = data as CampaignItem[];

  if (!onlyActiveScheduled) return list;

  const now = Date.now();
  return list.filter((c) => {
    if (!c.is_active) return false;
    const start = new Date(c.starts_at).getTime();
    const end = new Date(c.ends_at).getTime();
    return (!Number.isNaN(start) ? now >= start : true) && (!Number.isNaN(end) ? now <= end : true);
  });
}

export async function upsertCampaign(
  campaign: Omit<CampaignItem, 'id' | 'created_at'> & { id?: string }
): Promise<{ data?: CampaignItem; error?: string }> {
  if (!supabase) return { error: 'Supabase não configurado.' };

  const payload = {
    ...(campaign.id ? { id: campaign.id } : {}),
    title: campaign.title.trim(),
    description: campaign.description.trim(),
    media_type: campaign.media_type,
    media_url: sanitizeExternalUrl(campaign.media_url),
    cta_label: campaign.cta_label.trim() || 'Saber mais',
    target_url: sanitizeExternalUrl(campaign.target_url),
    placement: campaign.placement,
    starts_at: campaign.starts_at,
    ends_at: campaign.ends_at,
    is_active: campaign.is_active,
  };

  const { data, error } = await supabase
    .from('campaigns')
    .upsert(payload)
    .select()
    .single();

  if (error) return { error: error.message };
  await logAdminAction(
    campaign.id ? 'Atualização de campanha' : 'Criação de campanha',
    'campaigns',
    String(data.id),
    { title: campaign.title }
  );
  return { data: data as CampaignItem };
}

export async function deleteCampaign(id: string): Promise<{ ok: boolean; error?: string }> {
  if (!supabase) return { ok: false, error: 'Supabase não configurado.' };
  const { error } = await supabase.from('campaigns').delete().eq('id', id);
  if (error) return { ok: false, error: error.message };
  await logAdminAction('Eliminação de campanha', 'campaigns', id);
  return { ok: true };
}

export async function recordCampaignEvent(campaignId: string, eventType: 'view' | 'click'): Promise<void> {
  if (!supabase) return;
  await supabase.from('campaign_events').insert({
    campaign_id: campaignId,
    event_type: eventType,
  });
}

export async function fetchCampaignEventCounts(): Promise<Record<string, CampaignEventStats>> {
  if (!supabase) return {};
  const { data, error } = await supabase
    .from('campaign_events')
    .select('campaign_id, event_type');

  if (error || !data) return {};
  const stats: Record<string, CampaignEventStats> = {};
  for (const row of data) {
    const cid = String(row.campaign_id);
    if (!stats[cid]) stats[cid] = { views: 0, clicks: 0 };
    if (row.event_type === 'view') stats[cid].views += 1;
    if (row.event_type === 'click') stats[cid].clicks += 1;
  }
  return stats;
}

// --- Armazenamento Privado (CVs, Certificados, Propostas PDF) ---

export async function uploadPrivateDocument(
  file: File,
  folder: 'cv-uploads' | 'cv-finals' | 'proposals'
): Promise<{ filePath: string | null; error?: string }> {
  if (!supabase) {
    return { filePath: null, error: 'Backend Supabase não configurado para armazenamento seguro.' };
  }

  const check = validateUploadFile(file, 'document');
  if (!check.valid) return { filePath: null, error: check.error };

  const ext = file.name.split('.').pop()?.toLowerCase() || 'pdf';
  const safeBase = file.name
    .replace(/\.[^/.]+$/, '')
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    .slice(0, 32);
  const filePath = `${folder}/${Date.now()}-${safeBase}.${ext}`;

  const { error } = await supabase.storage
    .from('aevora-private-docs')
    .upload(filePath, file, { upsert: false });

  if (error) {
    return { filePath: null, error: error.message };
  }

  return { filePath };
}

export async function createPrivateSignedUrl(
  filePath: string,
  expiresInSeconds = 300
): Promise<{ signedUrl: string | null; error?: string }> {
  if (!supabase) return { signedUrl: null, error: 'Supabase não configurado.' };

  const { data: sessionData } = await supabase.auth.getSession();
  if (!sessionData.session) {
    return { signedUrl: null, error: 'Acesso autenticado obrigatório para abrir documentos.' };
  }

  const { data, error } = await supabase.storage
    .from('aevora-private-docs')
    .createSignedUrl(filePath, expiresInSeconds);

  if (error || !data?.signedUrl) {
    return { signedUrl: null, error: error?.message || 'Não foi possível gerar link temporário.' };
  }

  return { signedUrl: data.signedUrl };
}

// --- Módulo 4 & 7: Sala de Entrevista & Gestão de CVs ---

export async function submitCvApplication(
  payload: CvApplicationPayload
): Promise<{ ok: boolean; referenceCode?: string; error?: string }> {
  if (!supabase) {
    return {
      ok: false,
      error:
        'A base de dados segura (Supabase) ainda não está configurada neste ambiente para guardar currículos privados.',
    };
  }

  if (!payload.consentAccepted) {
    return { ok: false, error: 'O consentimento informado é obrigatório.' };
  }

  if (!checkSubmissionCooldown('cv_application')) {
    return { ok: false, error: 'Aguarde alguns segundos antes de enviar nova submissão.' };
  }

  const referenceCode = generateReferenceCode('CV');

  const { error } = await supabase.from('cv_applications').insert({
    reference_code: referenceCode,
    full_name: payload.fullName.trim(),
    phone: payload.phone.trim(),
    email: payload.email.trim(),
    location: payload.location.trim(),
    age: payload.age?.trim() || null,
    age_justification: payload.ageJustification?.trim() || null,
    target_role: payload.targetRole.trim(),
    professional_area: payload.professionalArea.trim(),
    target_sector: payload.targetSector.trim(),
    target_location: payload.targetLocation.trim(),
    availability: payload.availability.trim(),
    education_level: payload.educationLevel.trim(),
    institution: payload.institution.trim(),
    courses: payload.courses.trim(),
    certifications: payload.certifications.trim(),
    additional_training: payload.additionalTraining.trim(),
    experiences: payload.experiences,
    technical_skills: payload.technicalSkills.trim(),
    soft_skills: payload.softSkills.trim(),
    languages: payload.languages.trim(),
    computer_tools: payload.computerTools.trim(),
    other_qualifications: payload.otherQualifications.trim(),
    interview_answers: payload.interviewAnswers,
    cv_file_path: payload.cvFilePath,
    certificate_paths: payload.certificatePaths,
    other_doc_paths: payload.otherDocPaths,
    consent_accepted: true,
    consent_timestamp: new Date().toISOString(),
    status: 'Novo pedido',
  });

  if (error) return { ok: false, error: error.message };
  return { ok: true, referenceCode };
}

export async function fetchCvApplications(): Promise<{
  data: StoredCvApplication[];
  error?: string;
}> {
  if (!supabase) return { data: [], error: 'Supabase não configurado.' };
  const { data, error } = await supabase
    .from('cv_applications')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) return { data: [], error: error.message };
  return { data: (data || []) as StoredCvApplication[] };
}

export async function updateCvApplication(
  id: string,
  updates: Partial<StoredCvApplication>
): Promise<{ ok: boolean; error?: string }> {
  if (!supabase) return { ok: false, error: 'Supabase não configurado.' };
  const { error } = await supabase
    .from('cv_applications')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id);

  if (error) return { ok: false, error: error.message };
  await logAdminAction('Atualização de ficha de candidato', 'cv_applications', id, {
    status: updates.status,
    delivery_approved: updates.delivery_approved,
  });
  return { ok: true };
}

// --- Módulo 5 & 8: Diagnóstico Empresarial & Propostas ---

export async function submitBusinessDiagnostic(
  payload: BusinessDiagnosticPayload
): Promise<{ ok: boolean; referenceCode?: string; error?: string }> {
  if (!supabase) {
    return {
      ok: false,
      error:
        'A base de dados segura (Supabase) ainda não está configurada neste ambiente para registar diagnósticos empresariais.',
    };
  }

  if (!payload.consentAccepted) {
    return { ok: false, error: 'A autorização de tratamento de dados é obrigatória.' };
  }

  if (!checkSubmissionCooldown('business_diagnostic')) {
    return { ok: false, error: 'Aguarde alguns segundos antes de enviar novo diagnóstico.' };
  }

  const referenceCode = generateReferenceCode('DG');

  const { error } = await supabase.from('business_diagnostics').insert({
    reference_code: referenceCode,
    company_name: payload.companyName.trim(),
    responsible_name: payload.responsibleName.trim(),
    phone: payload.phone.trim(),
    email: payload.email.trim(),
    location: payload.location.trim(),
    sector: payload.sector.trim(),
    company_size: payload.companySize.trim(),
    digital_presence: payload.digitalPresence,
    commercial_dev: payload.commercialDev,
    operations_tech: payload.operationsTech,
    hr_info: payload.hrInfo,
    objectives: payload.objectives,
    consent_accepted: true,
    consent_timestamp: new Date().toISOString(),
    status: 'Novo diagnóstico',
  });

  if (error) return { ok: false, error: error.message };
  return { ok: true, referenceCode };
}

export async function fetchBusinessDiagnostics(): Promise<{
  data: StoredBusinessDiagnostic[];
  error?: string;
}> {
  if (!supabase) return { data: [], error: 'Supabase não configurado.' };
  const { data, error } = await supabase
    .from('business_diagnostics')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) return { data: [], error: error.message };
  return { data: (data || []) as StoredBusinessDiagnostic[] };
}

export async function updateBusinessDiagnostic(
  id: string,
  updates: Partial<StoredBusinessDiagnostic>
): Promise<{ ok: boolean; error?: string }> {
  if (!supabase) return { ok: false, error: 'Supabase não configurado.' };
  const { error } = await supabase
    .from('business_diagnostics')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id);

  if (error) return { ok: false, error: error.message };
  await logAdminAction('Atualização de diagnóstico empresarial', 'business_diagnostics', id, {
    status: updates.status,
    proposal_approved: updates.proposal_approved,
  });
  return { ok: true };
}

// --- Contactos e Solicitações Gerais ---

export async function submitContactRequestToSupabase(
  payload: ContactRequestPayload
): Promise<{ ok: boolean; referenceCode?: string; error?: string }> {
  if (!supabase) {
    return { ok: false, error: 'Backend Supabase não configurado.' };
  }

  if (!checkSubmissionCooldown('contact_request', 8000)) {
    return { ok: false, error: 'Aguarde alguns segundos antes de enviar outra solicitação.' };
  }

  const referenceCode = generateReferenceCode('CT');

  const { error } = await supabase.from('contact_requests').insert({
    reference_code: referenceCode,
    full_name: payload.fullName.trim(),
    company_name: payload.companyName.trim(),
    phone: payload.phone.trim(),
    email: payload.email?.trim() || null,
    service: payload.service,
    need_description: payload.needDescription.trim(),
    category: payload.category || 'Proposta Comercial',
    status: 'Novo pedido',
  });

  if (error) {
    return { ok: false, error: error.message };
  }

  return { ok: true, referenceCode };
}

export async function fetchContactRequestsFromSupabase(): Promise<{
  data: StoredContactRequest[];
  error?: string;
}> {
  if (!supabase) {
    return { data: [], error: 'Supabase não configurado.' };
  }

  const { data: sessionData } = await supabase.auth.getSession();
  if (!sessionData.session) {
    return { data: [], error: 'Autenticação necessária.' };
  }

  const { data, error } = await supabase
    .from('contact_requests')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    return { data: [], error: error.message };
  }

  const mapped: StoredContactRequest[] = (data || []).map((row) => ({
    id: String(row.id),
    reference_code: row.reference_code ? String(row.reference_code) : undefined,
    fullName: String(row.full_name || ''),
    companyName: String(row.company_name || ''),
    phone: String(row.phone || ''),
    email: row.email ? String(row.email) : undefined,
    service: String(row.service || ''),
    needDescription: String(row.need_description || ''),
    category: row.category ? String(row.category) : 'Proposta Comercial',
    created_at: String(row.created_at || ''),
    status: row.status ? String(row.status) : 'Novo pedido',
    internal_notes: row.internal_notes ? String(row.internal_notes) : '',
  }));

  return { data: mapped };
}

export async function updateContactRequest(
  id: string,
  updates: { status?: string; internal_notes?: string }
): Promise<{ ok: boolean; error?: string }> {
  if (!supabase) return { ok: false, error: 'Supabase não configurado.' };
  const { error } = await supabase.from('contact_requests').update(updates).eq('id', id);
  if (error) return { ok: false, error: error.message };
  await logAdminAction('Atualização de solicitação geral', 'contact_requests', id, updates);
  return { ok: true };
}

// --- Utilizadores e Permissões (RBAC) ---

export async function getCurrentAdminProfile(): Promise<AdminUserRecord | null> {
  if (!supabase) return null;
  const { data: sessionData } = await supabase.auth.getSession();
  const user = sessionData.session?.user;
  if (!user?.email) return null;

  const { data, error } = await supabase
    .from('admin_users')
    .select('*')
    .ilike('email', user.email)
    .maybeSingle();

  if (error || !data) return null;
  return data as AdminUserRecord;
}

export async function fetchAdminUsers(): Promise<AdminUserRecord[]> {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('admin_users')
    .select('*')
    .order('created_at', { ascending: false });

  if (error || !data) return [];
  return data as AdminUserRecord[];
}

export async function upsertAdminUser(
  record: Omit<AdminUserRecord, 'id' | 'created_at'> & { id?: string }
): Promise<{ ok: boolean; error?: string }> {
  if (!supabase) return { ok: false, error: 'Supabase não configurado.' };
  const { error } = await supabase.from('admin_users').upsert({
    ...(record.id ? { id: record.id } : {}),
    email: record.email.trim().toLowerCase(),
    full_name: record.full_name.trim(),
    role: record.role,
    is_active: record.is_active,
  });

  if (error) return { ok: false, error: error.message };
  await logAdminAction('Gestão de utilizador administrativo', 'admin_users', record.email, {
    role: record.role,
    is_active: record.is_active,
  });
  return { ok: true };
}
