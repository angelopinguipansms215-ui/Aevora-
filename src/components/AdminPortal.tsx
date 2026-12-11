import { useCallback, useEffect, useState, type FormEvent } from 'react';
import type { Session } from '@supabase/supabase-js';
import {
  AlertCircle,
  ArrowLeft,
  Award,
  Briefcase,
  CheckCircle2,
  CreditCard,
  FileEdit,
  Film,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  Lock,
  LogOut,
  Megaphone,
  Menu,
  MessageCircle,
  MessageSquareQuote,
  Phone,
  Settings,
  Shield,
  ShieldAlert,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react';
import {
  fetchAdminUsers,
  fetchAuditLogs,
  fetchBusinessDiagnostics,
  fetchCampaignEventCounts,
  fetchCampaigns,
  fetchContactRequestsFromSupabase,
  fetchCvApplications,
  fetchMediaAssets,
  getCurrentAdminProfile,
  isSupabaseConfigured,
  saveSiteConfigToSupabase,
  supabase,
} from '../lib/supabase';
import type {
  AdminUserRecord,
  AuditLogEntry,
  CampaignEventStats,
  CampaignItem,
  MediaAsset,
  SiteContent,
  StoredBusinessDiagnostic,
  StoredContactRequest,
  StoredCvApplication,
} from '../types/aevora';
import { AevoraLogo } from './AevoraLogo';
import { AdminDashboard } from './admin/AdminDashboard';
import { AdminMediaManager } from './admin/AdminMediaManager';
import { AdminCampaignManager } from './admin/AdminCampaignManager';
import { AdminCvManager } from './admin/AdminCvManager';
import { AdminDiagnosticManager } from './admin/AdminDiagnosticManager';
import { AdminRequestsCenter } from './admin/AdminRequestsCenter';
import { AdminSettingsAndUsers } from './admin/AdminSettingsAndUsers';

interface AdminPortalProps {
  siteContent: SiteContent;
  onUpdateSiteContent: (updated: SiteContent) => void;
  onBackToSite: () => void;
}

type SidebarSectionId =
  | 'dashboard'
  | 'pages'
  | 'images'
  | 'videos'
  | 'banners'
  | 'campaigns'
  | 'cv_room'
  | 'diagnostics'
  | 'requests'
  | 'whatsapp'
  | 'services'
  | 'testimonials'
  | 'contacts'
  | 'payments'
  | 'general'
  | 'users';

const SIDEBAR_ITEMS: { id: SidebarSectionId; label: string; icon: typeof LayoutDashboard }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'pages', label: 'Gestão de páginas', icon: FileEdit },
  { id: 'images', label: 'Galeria de imagens', icon: ImageIcon },
  { id: 'videos', label: 'Biblioteca de vídeos', icon: Film },
  { id: 'banners', label: 'Banners e publicidade', icon: Sparkles },
  { id: 'campaigns', label: 'Gestão de campanhas', icon: Megaphone },
  { id: 'cv_room', label: 'Sala de CV — AEVORA Jobs', icon: Award },
  { id: 'diagnostics', label: 'Diagnóstico comercial', icon: Briefcase },
  { id: 'requests', label: 'Pedidos recebidos', icon: Inbox },
  { id: 'whatsapp', label: 'Central WhatsApp', icon: MessageCircle },
  { id: 'services', label: 'Serviços', icon: Wrench },
  { id: 'testimonials', label: 'Depoimentos', icon: MessageSquareQuote },
  { id: 'contacts', label: 'Contactos', icon: Phone },
  { id: 'payments', label: 'Pagamentos', icon: CreditCard },
  { id: 'general', label: 'Configurações gerais', icon: Settings },
  { id: 'users', label: 'Utilizadores e permissões', icon: Shield },
];

export function AdminPortal({
  siteContent,
  onUpdateSiteContent,
  onBackToSite,
}: AdminPortalProps) {
  const [session, setSession] = useState<Session | null>(null);
  const [checkingSession, setCheckingSession] = useState(isSupabaseConfigured);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [signingIn, setSigningIn] = useState(false);

  const [activeNav, setActiveNav] = useState<SidebarSectionId>('dashboard');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const [draft, setDraft] = useState<SiteContent>(siteContent);
  const [savingConfig, setSavingConfig] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const [loadingData, setLoadingData] = useState(false);
  const [mediaAssets, setMediaAssets] = useState<MediaAsset[]>([]);
  const [campaigns, setCampaigns] = useState<CampaignItem[]>([]);
  const [campaignStats, setCampaignStats] = useState<Record<string, CampaignEventStats>>({});
  const [cvApps, setCvApps] = useState<StoredCvApplication[]>([]);
  const [diagnostics, setDiagnostics] = useState<StoredBusinessDiagnostic[]>([]);
  const [contactRequests, setContactRequests] = useState<StoredContactRequest[]>([]);
  const [adminUsers, setAdminUsers] = useState<AdminUserRecord[]>([]);
  const [currentProfile, setCurrentProfile] = useState<AdminUserRecord | null>(null);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);

  useEffect(() => {
    setDraft(siteContent);
  }, [siteContent]);

  useEffect(() => {
    if (!supabase) {
      setCheckingSession(false);
      return;
    }

    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setCheckingSession(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });

    return () => subscription.unsubscribe();
  }, []);

  const loadAllAdminData = useCallback(async () => {
    if (!session) return;
    setLoadingData(true);

    const [
      mediaRes,
      campRes,
      statsRes,
      cvRes,
      diagRes,
      reqRes,
      usersRes,
      profileRes,
      logsRes,
    ] = await Promise.all([
      fetchMediaAssets(false),
      fetchCampaigns(false),
      fetchCampaignEventCounts(),
      fetchCvApplications(),
      fetchBusinessDiagnostics(),
      fetchContactRequestsFromSupabase(),
      fetchAdminUsers(),
      getCurrentAdminProfile(),
      fetchAuditLogs(),
    ]);

    setMediaAssets(mediaRes);
    setCampaigns(campRes);
    setCampaignStats(statsRes);
    setCvApps(cvRes.data);
    setDiagnostics(diagRes.data);
    setContactRequests(reqRes.data);
    setAdminUsers(usersRes);
    setCurrentProfile(profileRes);
    setAuditLogs(logsRes);
    setLoadingData(false);
  }, [session]);

  useEffect(() => {
    if (session) {
      loadAllAdminData();
    }
  }, [session, loadAllAdminData]);

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    if (!supabase) return;

    setAuthError(null);
    setSigningIn(true);

    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    setSigningIn(false);

    if (error) {
      if (error.message.toLowerCase().includes('email not confirmed')) {
        setAuthError(
          'Conta ainda não confirmada no Supabase Authentication (ative "Auto Confirm User" em Users).'
        );
      } else {
        setAuthError('Credenciais inválidas ou acesso não autorizado.');
      }
    }
  };

  const handleSignOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setSession(null);
  };

  const handleSaveConfig = async () => {
    setSavingConfig(true);
    setSaveMessage(null);
    setSaveError(null);

    const result = await saveSiteConfigToSupabase(draft);
    setSavingConfig(false);

    if (!result.ok) {
      setSaveError(result.error || 'Não foi possível guardar as alterações.');
      return;
    }

    onUpdateSiteContent(draft);
    setSaveMessage('Configurações publicadas e registadas na auditoria.');
    await loadAllAdminData();
  };

  if (checkingSession) {
    return (
      <div className="min-h-screen bg-[#06142E] text-white flex items-center justify-center p-6">
        <p className="text-sm text-slate-300">A verificar sessão autenticada...</p>
      </div>
    );
  }

  // Strict Auth Gate (never allows unauthenticated access)
  if (!isSupabaseConfigured || !session) {
    return (
      <div className="min-h-screen bg-[#06142E] text-white flex flex-col justify-between p-6">
        <div className="max-w-7xl w-full mx-auto flex items-center justify-between">
          <AevoraLogo logoUrl={siteContent.media.logoUrl} tone="on-dark" />
          <button
            type="button"
            onClick={onBackToSite}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-200 hover:text-white border border-white/15 rounded-md transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Voltar ao website</span>
          </button>
        </div>

        <div className="max-w-md w-full mx-auto my-12 bg-white text-slate-900 rounded-xl border border-slate-200 p-8 shadow-2xl">
          <div className="w-11 h-11 rounded-lg bg-[#06142E] text-[#DDB457] flex items-center justify-center mb-5">
            <Lock className="w-5 h-5" aria-hidden="true" />
          </div>

          <h1 className="font-display text-2xl font-bold text-[#06142E]">
            AEVORA Control Center
          </h1>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            Acesso privado ao painel administrativo, sala de CV, diagnósticos comerciais, central WhatsApp e gestão multimédia.
          </p>

          {!isSupabaseConfigured ? (
            <div className="mt-6 p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-3 text-sm text-slate-700">
              <div className="flex items-start gap-2.5">
                <ShieldAlert className="w-5 h-5 text-[#A87E26] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-[#06142E]">
                    Integração Supabase pendente de configuração
                  </p>
                  <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                    Configure as variáveis <code className="font-mono text-[#06142E]">VITE_SUPABASE_URL</code> e <code className="font-mono text-[#06142E]">VITE_SUPABASE_ANON_KEY</code> e aplique o esquema <code className="font-mono text-[#06142E]">supabase/schema.sql</code> para ativar a autenticação e os buckets privados.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={handleLogin} className="mt-6 space-y-4">
              <div>
                <label htmlFor="admin-email" className="block text-sm font-semibold text-[#06142E] mb-1">
                  E-mail institucional
                </label>
                <input
                  id="admin-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#06142E]"
                  placeholder="equipa@aevora.ao"
                />
              </div>

              <div>
                <label htmlFor="admin-password" className="block text-sm font-semibold text-[#06142E] mb-1">
                  Palavra-passe
                </label>
                <input
                  id="admin-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md focus:outline-none focus:border-[#06142E]"
                />
              </div>

              {authError && (
                <p className="text-xs text-red-700 flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{authError}</span>
                </p>
              )}

              <button
                type="submit"
                disabled={signingIn}
                className="w-full py-3 px-4 text-sm font-semibold text-white bg-[#06142E] hover:bg-[#0C2147] rounded-md transition-colors disabled:opacity-60"
              >
                {signingIn ? 'A autenticar...' : 'Entrar no Control Center'}
              </button>
            </form>
          )}
        </div>

        <p className="text-center text-xs text-slate-400">
          AEVORA Control Center · Acesso protegido por Supabase Auth & RLS
        </p>
      </div>
    );
  }

  const activeLabel = SIDEBAR_ITEMS.find((i) => i.id === activeNav)?.label || 'Dashboard';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-68 bg-[#06142E] text-white border-r border-white/10 shrink-0">
        <div className="h-16 px-5 flex items-center border-b border-white/10">
          <AevoraLogo logoUrl={draft.media.logoUrl} tone="on-dark" />
        </div>

        <nav className="flex-1 overflow-y-auto p-3 space-y-1" aria-label="Menu administrativo">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeNav === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveNav(item.id);
                  setSaveMessage(null);
                  setSaveError(null);
                }}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-xs font-medium rounded-md transition-colors text-left ${
                  isActive
                    ? 'bg-[#C89B3C] text-[#06142E] font-semibold'
                    : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/10 text-xs text-slate-300 space-y-1">
          <p className="font-semibold text-white truncate">
            {currentProfile?.full_name || session.user.email}
          </p>
          <p className="text-[11px] text-[#DDB457]">
            {currentProfile?.role ? `Perfil: ${currentProfile.role}` : 'Sessão autenticada'}
          </p>
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-72 bg-[#06142E] text-white flex flex-col h-full">
            <div className="h-16 px-5 flex items-center justify-between border-b border-white/10">
              <AevoraLogo logoUrl={draft.media.logoUrl} tone="on-dark" />
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(false)}
                className="p-2 text-slate-300 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 overflow-y-auto p-3 space-y-1">
              {SIDEBAR_ITEMS.map((item) => {
                const Icon = item.icon;
                const isActive = activeNav === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setActiveNav(item.id);
                      setMobileSidebarOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-xs font-medium rounded-md text-left ${
                      isActive
                        ? 'bg-[#C89B3C] text-[#06142E] font-semibold'
                        : 'text-slate-300 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
          <div
            className="flex-1 bg-black/60"
            onClick={() => setMobileSidebarOpen(false)}
          />
        </div>
      )}

      {/* Main Content Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-8 flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              className="lg:hidden p-2 rounded-md text-slate-600 hover:bg-slate-100"
              aria-label="Abrir menu administrativo"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="text-sm text-slate-500 truncate">
              <span>AEVORA Control Center</span>
              <span className="mx-2">/</span>
              <span className="font-semibold text-[#06142E]">{activeLabel}</span>
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={onBackToSite}
              className="px-3.5 py-2 text-xs font-semibold text-[#06142E] border border-slate-300 hover:bg-slate-100 rounded-md whitespace-nowrap"
            >
              Ver website
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#06142E] hover:bg-[#0C2147] rounded-md whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5 text-[#DDB457]" />
              <span className="hidden sm:inline">Terminar sessão</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-7xl w-full mx-auto space-y-6">
          {saveMessage && (
            <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-900 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{saveMessage}</span>
            </div>
          )}

          {saveError && (
            <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-sm text-red-900 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{saveError}</span>
            </div>
          )}

          {activeNav === 'dashboard' && (
            <AdminDashboard
              cvApps={cvApps}
              diagnostics={diagnostics}
              contactRequests={contactRequests}
              campaigns={campaigns}
              auditLogs={auditLogs}
              loading={loadingData}
              onNavigateTab={(tab) => setActiveNav(tab as SidebarSectionId)}
            />
          )}

          {(activeNav === 'images' || activeNav === 'videos') && (
            <AdminMediaManager
              mediaType={activeNav === 'images' ? 'image' : 'video'}
              assets={mediaAssets}
              onRefresh={loadAllAdminData}
            />
          )}

          {(activeNav === 'banners' || activeNav === 'campaigns') && (
            <AdminCampaignManager
              mode={activeNav === 'banners' ? 'banners' : 'campaigns'}
              campaigns={campaigns}
              eventStats={campaignStats}
              onRefresh={loadAllAdminData}
            />
          )}

          {activeNav === 'cv_room' && (
            <AdminCvManager
              applications={cvApps}
              managerEmail={session.user.email || 'Gestor'}
              onRefresh={loadAllAdminData}
            />
          )}

          {activeNav === 'diagnostics' && (
            <AdminDiagnosticManager
              diagnostics={diagnostics}
              services={draft.services}
              managerEmail={session.user.email || 'Gestor'}
              onRefresh={loadAllAdminData}
            />
          )}

          {(activeNav === 'requests' || activeNav === 'whatsapp') && (
            <AdminRequestsCenter
              mode={activeNav === 'whatsapp' ? 'whatsapp' : 'requests'}
              cvApps={cvApps}
              diagnostics={diagnostics}
              contactRequests={contactRequests}
              managerWhatsappNumber={draft.contact.whatsappNumber}
              onRefresh={loadAllAdminData}
              onOpenDetailTab={(tab) => setActiveNav(tab)}
            />
          )}

          {(activeNav === 'pages' ||
            activeNav === 'services' ||
            activeNav === 'testimonials' ||
            activeNav === 'contacts' ||
            activeNav === 'payments' ||
            activeNav === 'general' ||
            activeNav === 'users') && (
            <AdminSettingsAndUsers
              mode={activeNav}
              draft={draft}
              onChangeDraft={setDraft}
              onSaveSiteContent={handleSaveConfig}
              saving={savingConfig}
              adminUsers={adminUsers}
              auditLogs={auditLogs}
              onRefreshUsers={loadAllAdminData}
            />
          )}
        </main>
      </div>
    </div>
  );
}
