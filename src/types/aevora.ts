export type ServiceCategory =
  | 'all'
  | 'strategy'
  | 'technology'
  | 'marketing'
  | 'people';

export interface ServiceItem {
  id: string;
  number: string;
  title: string;
  category: Exclude<ServiceCategory, 'all'>;
  iconName:
    | 'Megaphone'
    | 'Globe'
    | 'Cpu'
    | 'TrendingUp'
    | 'Users'
    | 'Palette'
    | 'Target'
    | 'Briefcase'
    | 'Video'
    | 'FolderKanban';
  description: string;
  benefits: string[];
  whatsappMessage: string;
}

export interface PillarItem {
  number: string;
  title: string;
  description: string;
}

export interface ProcessStep {
  number: string;
  title: string;
  description: string;
}

export interface TestimonialItem {
  id: string;
  authorName: string;
  role: string;
  company: string;
  quote: string;
  publishedAt: string;
}

export interface ContactInfo {
  location: string;
  phoneDisplay: string;
  phoneHref: string;
  whatsappNumber: string;
  whatsappUrl: string;
  instagramUrl: string;
  facebookUrl: string;
  linkedinUrl: string;
  youtubeUrl: string;
  institutionalEmail: string;
}

export interface BankInfo {
  sectionTitle: string;
  sectionSubtitle: string;
  bankName: string;
  accountHolder: string;
  ibanRaw: string;
  ibanFormatted: string;
  currencyNote: string;
  instructions: string[];
  receiptWhatsappText: string;
}

export interface SiteMedia {
  logoUrl: string | null;
  heroImageUrl: string;
  aboutImageUrl: string;
  jobsImageUrl: string;
  techImageUrl: string;
}

export interface SeoConfig {
  title: string;
  description: string;
  keywords: string;
}

export interface LegalConfig {
  privacyPolicy: string[];
  termsAndConditions: string[];
  dataRetentionPolicy: string;
}

export interface DiagnosticFormSettings {
  enableInvestmentRange: boolean;
  investmentRanges: string[];
}

export interface SiteContent {
  brandName: string;
  brandSignature: string;
  slogan: string;
  heroTitle: string;
  heroSubtitle: string;
  aboutTitle: string;
  aboutParagraphs: string[];
  mission: string;
  vision: string;
  values: string[];
  servicesTitle: string;
  servicesSubtitle: string;
  processTitle: string;
  jobsBadge: string;
  jobsTitle: string;
  jobsSubtitle: string;
  jobsDescription: string;
  jobsServices: string[];
  jobsCtaLabel: string;
  jobsNotice: string;
  whyTitle: string;
  whyDifferentiators: string[];
  ctaTitle: string;
  ctaDescription: string;
  ctaButtonLabel: string;
  contactFormTitle: string;
  pillars: PillarItem[];
  processSteps: ProcessStep[];
  services: ServiceItem[];
  testimonials: TestimonialItem[];
  contact: ContactInfo;
  bankInfo: BankInfo;
  media: SiteMedia;
  seo: SeoConfig;
  legal: LegalConfig;
  diagnosticSettings: DiagnosticFormSettings;
}

export interface ContactRequestPayload {
  fullName: string;
  companyName: string;
  phone: string;
  email?: string;
  service: string;
  needDescription: string;
  category?: string;
}

export interface StoredContactRequest extends ContactRequestPayload {
  id: string;
  reference_code?: string;
  created_at: string;
  status: string;
  internal_notes?: string;
}

// Módulo 2 — Biblioteca Multimédia
export type MediaCategory =
  | 'Institucional'
  | 'Serviços'
  | 'AEVORA Jobs'
  | 'Publicidade'
  | 'Eventos'
  | 'Portefólio';

export interface MediaAsset {
  id: string;
  type: 'image' | 'video';
  category: MediaCategory;
  title: string;
  description: string;
  file_path: string;
  public_url: string;
  display_order: number;
  is_published: boolean;
  mime_type: string;
  file_size: number;
  created_at: string;
}

// Módulo 3 — Campanhas e Banners
export type CampaignPlacement =
  | 'hero'
  | 'services'
  | 'aevora_jobs'
  | 'diagnostic'
  | 'promotional';

export interface CampaignItem {
  id: string;
  title: string;
  description: string;
  media_type: 'image' | 'video';
  media_url: string;
  cta_label: string;
  target_url: string;
  placement: CampaignPlacement;
  starts_at: string;
  ends_at: string;
  is_active: boolean;
  created_at: string;
}

export interface CampaignEventStats {
  views: number;
  clicks: number;
}

// Módulo 4 & 7 — AEVORA Jobs Entrevista e Gestão de CV
export type CvApplicationStatus =
  | 'Novo pedido'
  | 'Em análise'
  | 'Informação adicional necessária'
  | 'Em preparação'
  | 'Aguardando aprovação'
  | 'Concluído'
  | 'Cancelado';

export interface ExperienceEntry {
  id: string;
  company: string;
  role: string;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  responsibilities: string;
  achievements: string;
  tools: string;
}

export interface CvInterviewAnswers {
  biggestAchievement: string;
  problemsSolved: string;
  assumedResponsibilities: string;
  strengths: string;
  skillsToDevelop: string;
  reasonForChange: string;
}

export interface CvApplicationPayload {
  fullName: string;
  phone: string;
  email: string;
  location: string;
  age?: string;
  ageJustification?: string;
  targetRole: string;
  professionalArea: string;
  targetSector: string;
  targetLocation: string;
  availability: string;
  educationLevel: string;
  institution: string;
  courses: string;
  certifications: string;
  additionalTraining: string;
  experiences: ExperienceEntry[];
  technicalSkills: string;
  softSkills: string;
  languages: string;
  computerTools: string;
  otherQualifications: string;
  interviewAnswers: CvInterviewAnswers;
  cvFilePath: string;
  certificatePaths: string[];
  otherDocPaths: string[];
  consentAccepted: boolean;
}

export interface StoredCvApplication {
  id: string;
  reference_code: string;
  full_name: string;
  phone: string;
  email: string;
  location: string;
  age?: string;
  age_justification?: string;
  target_role: string;
  professional_area: string;
  target_sector: string;
  target_location: string;
  availability: string;
  education_level: string;
  institution: string;
  courses: string;
  certifications: string;
  additional_training: string;
  experiences: ExperienceEntry[];
  technical_skills: string;
  soft_skills: string;
  languages: string;
  computer_tools: string;
  other_qualifications: string;
  interview_answers: CvInterviewAnswers;
  cv_file_path: string;
  certificate_paths: string[];
  other_doc_paths: string[];
  consent_accepted: boolean;
  consent_timestamp: string;
  status: CvApplicationStatus;
  internal_notes: string;
  contracted_services: string;
  prepared_response: string;
  repositioned_cv_notes: string;
  final_cv_path: string | null;
  delivery_approved: boolean;
  approved_by: string | null;
  approved_at: string | null;
  created_at: string;
  updated_at: string;
}

// Módulo 5 & 8 — Diagnóstico Empresarial e Propostas
export type DiagnosticStatus =
  | 'Novo diagnóstico'
  | 'Em análise'
  | 'Contacto necessário'
  | 'Preparação da proposta'
  | 'Proposta enviada'
  | 'Negociação'
  | 'Convertido em cliente'
  | 'Não avançou';

export interface BusinessDiagnosticPayload {
  companyName: string;
  responsibleName: string;
  phone: string;
  email: string;
  location: string;
  sector: string;
  companySize: string;
  digitalPresence: {
    hasWebsite: string;
    hasFacebook: string;
    hasInstagram: string;
    hasLinkedin: string;
    runsDigitalAds: string;
    onlinePresentation: string;
  };
  commercialDev: {
    clientAcquisitionMethod: string;
    hasSalesTeam: string;
    hasOrganizedSalesProcess: string;
    usesCrm: string;
    mainSalesDifficulties: string;
  };
  operationsTech: {
    manualProcesses: string;
    digitalToolsUsed: string;
    needsAutomation: string;
    documentOrganization: string;
  };
  hrInfo: {
    employeeCount: string;
    hasHrDepartment: string;
    needsRecruitment: string;
    needsAdminOrganization: string;
  };
  objectives: {
    topThreeChallenges: string;
    desiredResults: string;
    interestedServices: string[];
    currentPriority: string;
    desiredStartTimeframe: string;
    estimatedInvestmentRange?: string;
  };
  consentAccepted: boolean;
}

export interface StoredBusinessDiagnostic {
  id: string;
  reference_code: string;
  company_name: string;
  responsible_name: string;
  phone: string;
  email: string;
  location: string;
  sector: string;
  company_size: string;
  digital_presence: BusinessDiagnosticPayload['digitalPresence'];
  commercial_dev: BusinessDiagnosticPayload['commercialDev'];
  operations_tech: BusinessDiagnosticPayload['operationsTech'];
  hr_info: BusinessDiagnosticPayload['hrInfo'];
  objectives: BusinessDiagnosticPayload['objectives'];
  consent_accepted: boolean;
  consent_timestamp: string;
  status: DiagnosticStatus;
  internal_analysis: string;
  recommended_services: string[];
  proposed_investment: string;
  commercial_conditions: string;
  proposal_pdf_path: string | null;
  proposal_approved: boolean;
  approved_by: string | null;
  approved_at: string | null;
  created_at: string;
  updated_at: string;
}

// Módulo 1 & 10 — RBAC & Auditoria
export type AdminRole =
  | 'super_admin'
  | 'gestor'
  | 'editor'
  | 'consultor_rh'
  | 'consultor_comercial';

export interface AdminUserRecord {
  id: string;
  user_id?: string | null;
  email: string;
  full_name: string;
  role: AdminRole;
  is_active: boolean;
  created_at: string;
}

export interface AuditLogEntry {
  id: string;
  actor_email: string;
  action: string;
  entity_type: string;
  entity_id: string;
  details: Record<string, unknown>;
  created_at: string;
}
