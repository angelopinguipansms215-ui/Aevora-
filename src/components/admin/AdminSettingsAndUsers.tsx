import { useState, type ChangeEvent } from 'react';
import { Image as ImageIcon, Plus, Save, Shield, Trash2 } from 'lucide-react';
import {
  uploadBrandAssetToSupabase,
  upsertAdminUser,
} from '../../lib/supabase';
import type {
  AdminRole,
  AdminUserRecord,
  AuditLogEntry,
  ServiceItem,
  SiteContent,
  TestimonialItem,
} from '../../types/aevora';
import { AevoraLogo } from '../AevoraLogo';

export type SettingsTabMode =
  | 'pages'
  | 'services'
  | 'testimonials'
  | 'contacts'
  | 'payments'
  | 'general'
  | 'users';

interface AdminSettingsAndUsersProps {
  mode: SettingsTabMode;
  draft: SiteContent;
  onChangeDraft: (next: SiteContent) => void;
  onSaveSiteContent: () => Promise<void>;
  saving: boolean;
  adminUsers: AdminUserRecord[];
  auditLogs: AuditLogEntry[];
  onRefreshUsers: () => Promise<void>;
}

const ROLE_OPTIONS: { value: AdminRole; label: string }[] = [
  { value: 'super_admin', label: 'Super Administrador (acesso total)' },
  { value: 'gestor', label: 'Gestor Geral (aprovações e equipa)' },
  { value: 'editor', label: 'Editor de Conteúdos & Campanhas' },
  { value: 'consultor_rh', label: 'Consultor RH / AEVORA Jobs' },
  { value: 'consultor_comercial', label: 'Consultor Comercial / Diagnósticos' },
];

export function AdminSettingsAndUsers({
  mode,
  draft,
  onChangeDraft,
  onSaveSiteContent,
  saving,
  adminUsers,
  auditLogs,
  onRefreshUsers,
}: AdminSettingsAndUsersProps) {
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserName, setNewUserName] = useState('');
  const [newUserRole, setNewUserRole] = useState<AdminRole>('gestor');
  const [userFeedback, setUserFeedback] = useState<string | null>(null);
  const [userError, setUserError] = useState<string | null>(null);

  const handleLogoUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingLogo(true);
    const res = await uploadBrandAssetToSupabase(file, 'logos');
    setUploadingLogo(false);
    if (res.publicUrl) {
      onChangeDraft({
        ...draft,
        media: { ...draft.media, logoUrl: res.publicUrl },
      });
    }
  };

  const handleAddService = () => {
    const nextNum = String(draft.services.length + 1).padStart(2, '0');
    const item: ServiceItem = {
      id: `servico-${Date.now()}`,
      number: nextNum,
      title: 'Novo Serviço AEVORA',
      category: 'strategy',
      iconName: 'Briefcase',
      description: 'Descrição do serviço.',
      benefits: ['Benefício principal.'],
      whatsappMessage: 'Olá, equipa AEVORA! Gostaria de solicitar informações sobre este serviço.',
    };
    onChangeDraft({ ...draft, services: [...draft.services, item] });
  };

  const handleAddTestimonial = () => {
    const item: TestimonialItem = {
      id: `testemunho-${Date.now()}`,
      authorName: '',
      role: '',
      company: '',
      quote: '',
      publishedAt: new Date().toISOString().slice(0, 10),
    };
    onChangeDraft({ ...draft, testimonials: [...draft.testimonials, item] });
  };

  const handleAddAdminUser = async () => {
    if (!newUserEmail.trim() || !newUserName.trim()) {
      setUserError('Preencha o nome completo e e-mail do utilizador.');
      return;
    }
    setUserError(null);
    setUserFeedback(null);
    const res = await upsertAdminUser({
      email: newUserEmail,
      full_name: newUserName,
      role: newUserRole,
      is_active: true,
    });
    if (!res.ok) {
      setUserError(res.error || 'Não foi possível adicionar utilizador.');
      return;
    }
    setNewUserEmail('');
    setNewUserName('');
    setUserFeedback('Permissão registada. Certifique-se de que a conta existe também no Supabase Auth.');
    await onRefreshUsers();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#06142E]">
            {mode === 'pages' && 'Gestão de Páginas e Conteúdos'}
            {mode === 'services' && 'Gestão de Serviços'}
            {mode === 'testimonials' && 'Depoimentos Reais'}
            {mode === 'contacts' && 'Contactos e Redes Sociais'}
            {mode === 'payments' && 'Pagamentos e Dados Bancários'}
            {mode === 'general' && 'Configurações Gerais, SEO e Políticas'}
            {mode === 'users' && 'Utilizadores, Permissões e Auditoria'}
          </h2>
        </div>

        {mode !== 'users' && (
          <button
            type="button"
            onClick={onSaveSiteContent}
            disabled={saving || uploadingLogo}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#06142E] bg-[#C89B3C] hover:bg-[#DDB457] rounded-md disabled:opacity-60 whitespace-nowrap"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'A guardar...' : 'Guardar alterações'}</span>
          </button>
        )}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 space-y-6">
        {mode === 'pages' && (
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-[#06142E] mb-1">
                Título Principal (Hero)
              </label>
              <input
                type="text"
                value={draft.heroTitle}
                onChange={(e) => onChangeDraft({ ...draft, heroTitle: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-[#06142E] mb-1">
                Subtítulo Principal (Hero)
              </label>
              <textarea
                rows={3}
                value={draft.heroSubtitle}
                onChange={(e) => onChangeDraft({ ...draft, heroSubtitle: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-sm font-semibold text-[#06142E] mb-1">
                Título Sobre Nós
              </label>
              <input
                type="text"
                value={draft.aboutTitle}
                onChange={(e) => onChangeDraft({ ...draft, aboutTitle: e.target.value })}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-[#06142E] mb-1">Missão</label>
                <textarea
                  rows={2}
                  value={draft.mission}
                  onChange={(e) => onChangeDraft({ ...draft, mission: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#06142E] mb-1">Visão</label>
                <textarea
                  rows={2}
                  value={draft.vision}
                  onChange={(e) => onChangeDraft({ ...draft, vision: e.target.value })}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md"
                />
              </div>
            </div>
            <div className="pt-4 border-t border-slate-200 space-y-4">
              <h3 className="font-display text-base font-bold text-[#06142E]">Secção AEVORA Jobs</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  type="text"
                  value={draft.jobsTitle}
                  onChange={(e) => onChangeDraft({ ...draft, jobsTitle: e.target.value })}
                  className="px-3.5 py-2 text-sm border border-slate-300 rounded-md"
                />
                <input
                  type="text"
                  value={draft.jobsCtaLabel}
                  onChange={(e) => onChangeDraft({ ...draft, jobsCtaLabel: e.target.value })}
                  className="px-3.5 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>
              <textarea
                rows={2}
                value={draft.jobsNotice}
                onChange={(e) => onChangeDraft({ ...draft, jobsNotice: e.target.value })}
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md"
              />
            </div>
          </div>
        )}

        {mode === 'services' && (
          <div className="space-y-5">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleAddService}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#06142E] rounded-md"
              >
                <Plus className="w-4 h-4" />
                <span>Adicionar serviço</span>
              </button>
            </div>
            {draft.services.map((svc, idx) => (
              <div key={svc.id} className="p-4 rounded-lg border border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#A87E26] tabular-nums">
                    Serviço {svc.number}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      onChangeDraft({
                        ...draft,
                        services: draft.services.filter((s) => s.id !== svc.id),
                      })
                    }
                    className="text-xs text-red-700 hover:underline inline-flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Remover</span>
                  </button>
                </div>
                <input
                  type="text"
                  value={svc.title}
                  onChange={(e) => {
                    const next = [...draft.services];
                    next[idx] = { ...svc, title: e.target.value };
                    onChangeDraft({ ...draft, services: next });
                  }}
                  className="w-full px-3 py-2 text-sm font-semibold border border-slate-300 rounded-md"
                />
                <textarea
                  rows={2}
                  value={svc.description}
                  onChange={(e) => {
                    const next = [...draft.services];
                    next[idx] = { ...svc, description: e.target.value };
                    onChangeDraft({ ...draft, services: next });
                  }}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>
            ))}
          </div>
        )}

        {mode === 'testimonials' && (
          <div className="space-y-5">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleAddTestimonial}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#06142E] rounded-md"
              >
                <Plus className="w-4 h-4" />
                <span>Adicionar testemunho real</span>
              </button>
            </div>
            {draft.testimonials.length === 0 ? (
              <p className="text-sm text-slate-500">
                Ainda não existem testemunhos publicados. Registe apenas depoimentos reais e verificados.
              </p>
            ) : (
              draft.testimonials.map((t, idx) => (
                <div key={t.id} className="p-4 rounded-lg border border-slate-200 space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      placeholder="Nome"
                      value={t.authorName}
                      onChange={(e) => {
                        const next = [...draft.testimonials];
                        next[idx] = { ...t, authorName: e.target.value };
                        onChangeDraft({ ...draft, testimonials: next });
                      }}
                      className="px-3 py-2 text-sm border border-slate-300 rounded-md"
                    />
                    <input
                      type="text"
                      placeholder="Cargo"
                      value={t.role}
                      onChange={(e) => {
                        const next = [...draft.testimonials];
                        next[idx] = { ...t, role: e.target.value };
                        onChangeDraft({ ...draft, testimonials: next });
                      }}
                      className="px-3 py-2 text-sm border border-slate-300 rounded-md"
                    />
                    <input
                      type="text"
                      placeholder="Empresa"
                      value={t.company}
                      onChange={(e) => {
                        const next = [...draft.testimonials];
                        next[idx] = { ...t, company: e.target.value };
                        onChangeDraft({ ...draft, testimonials: next });
                      }}
                      className="px-3 py-2 text-sm border border-slate-300 rounded-md"
                    />
                  </div>
                  <textarea
                    rows={2}
                    placeholder="Depoimento autorizado"
                    value={t.quote}
                    onChange={(e) => {
                      const next = [...draft.testimonials];
                      next[idx] = { ...t, quote: e.target.value };
                      onChangeDraft({ ...draft, testimonials: next });
                    }}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                  />
                </div>
              ))
            )}
          </div>
        )}

        {mode === 'contacts' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {(
              [
                { key: 'location', label: 'Localização' },
                { key: 'phoneDisplay', label: 'Telefone apresentado' },
                { key: 'whatsappNumber', label: 'WhatsApp do gestor (apenas dígitos)' },
                { key: 'institutionalEmail', label: 'E-mail institucional' },
                { key: 'instagramUrl', label: 'URL Instagram' },
                { key: 'facebookUrl', label: 'URL Facebook' },
                { key: 'linkedinUrl', label: 'URL LinkedIn' },
                { key: 'youtubeUrl', label: 'URL YouTube' },
              ] as const
            ).map((field) => (
              <div key={field.key}>
                <label className="block text-sm font-semibold text-[#06142E] mb-1">
                  {field.label}
                </label>
                <input
                  type="text"
                  value={draft.contact[field.key]}
                  onChange={(e) =>
                    onChangeDraft({
                      ...draft,
                      contact: { ...draft.contact, [field.key]: e.target.value },
                    })
                  }
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>
            ))}
          </div>
        )}

        {mode === 'payments' && (
          <div className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-semibold text-[#06142E] mb-1">Banco</label>
                <input
                  type="text"
                  value={draft.bankInfo.bankName}
                  onChange={(e) =>
                    onChangeDraft({
                      ...draft,
                      bankInfo: { ...draft.bankInfo, bankName: e.target.value },
                    })
                  }
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#06142E] mb-1">
                  Titular da Conta
                </label>
                <input
                  type="text"
                  value={draft.bankInfo.accountHolder}
                  onChange={(e) =>
                    onChangeDraft({
                      ...draft,
                      bankInfo: { ...draft.bankInfo, accountHolder: e.target.value },
                    })
                  }
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#06142E] mb-1">
                  IBAN Formatado
                </label>
                <input
                  type="text"
                  value={draft.bankInfo.ibanFormatted}
                  onChange={(e) =>
                    onChangeDraft({
                      ...draft,
                      bankInfo: { ...draft.bankInfo, ibanFormatted: e.target.value },
                    })
                  }
                  className="w-full px-3.5 py-2 text-sm font-mono border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#06142E] mb-1">
                  IBAN (sem pontuação para cópia)
                </label>
                <input
                  type="text"
                  value={draft.bankInfo.ibanRaw}
                  onChange={(e) =>
                    onChangeDraft({
                      ...draft,
                      bankInfo: { ...draft.bankInfo, ibanRaw: e.target.value },
                    })
                  }
                  className="w-full px-3.5 py-2 text-sm font-mono border border-slate-300 rounded-md"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-[#06142E] mb-1">
                Moeda e condições
              </label>
              <input
                type="text"
                value={draft.bankInfo.currencyNote}
                onChange={(e) =>
                  onChangeDraft({
                    ...draft,
                    bankInfo: { ...draft.bankInfo, currencyNote: e.target.value },
                  })
                }
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md"
              />
            </div>
          </div>
        )}

        {mode === 'general' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-6 pb-6 border-b border-slate-200">
              <div className="p-4 rounded-lg bg-[#06142E]">
                <AevoraLogo logoUrl={draft.media.logoUrl} tone="on-dark" showSignature={true} />
              </div>
              <div className="space-y-2">
                <label className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#06142E] rounded-md cursor-pointer">
                  <ImageIcon className="w-4 h-4 text-[#DDB457]" />
                  <span>{uploadingLogo ? 'A carregar...' : 'Substituir logótipo oficial'}</span>
                  <input type="file" accept="image/*" className="sr-only" onChange={handleLogoUpload} />
                </label>
                {draft.media.logoUrl && (
                  <button
                    type="button"
                    onClick={() =>
                      onChangeDraft({ ...draft, media: { ...draft.media, logoUrl: null } })
                    }
                    className="block text-xs text-red-700 hover:underline"
                  >
                    Restaurar logótipo vetorial padrão
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-[#06142E] mb-1">
                  Nome da empresa
                </label>
                <input
                  type="text"
                  value={draft.brandName}
                  onChange={(e) => onChangeDraft({ ...draft, brandName: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-[#06142E] mb-1">Slogan</label>
                <input
                  type="text"
                  value={draft.slogan}
                  onChange={(e) => onChangeDraft({ ...draft, slogan: e.target.value })}
                  className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md"
                />
              </div>
            </div>

            <div className="space-y-3 pt-4 border-t border-slate-200">
              <h3 className="font-display text-base font-bold text-[#06142E]">SEO</h3>
              <input
                type="text"
                value={draft.seo.title}
                onChange={(e) =>
                  onChangeDraft({ ...draft, seo: { ...draft.seo, title: e.target.value } })
                }
                placeholder="Título SEO"
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md"
              />
              <textarea
                rows={2}
                value={draft.seo.description}
                onChange={(e) =>
                  onChangeDraft({
                    ...draft,
                    seo: { ...draft.seo, description: e.target.value },
                  })
                }
                placeholder="Meta descrição SEO"
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md"
              />
            </div>

            <div className="space-y-3 pt-4 border-t border-slate-200">
              <h3 className="font-display text-base font-bold text-[#06142E]">
                Política de Privacidade, Termos e Retenção de Dados
              </h3>
              <label className="block text-xs font-semibold text-slate-600">
                Política de Privacidade (um parágrafo por linha)
              </label>
              <textarea
                rows={4}
                value={draft.legal.privacyPolicy.join('\n')}
                onChange={(e) =>
                  onChangeDraft({
                    ...draft,
                    legal: {
                      ...draft.legal,
                      privacyPolicy: e.target.value.split('\n').filter(Boolean),
                    },
                  })
                }
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md"
              />
              <label className="block text-xs font-semibold text-slate-600">
                Termos e Condições (um parágrafo por linha)
              </label>
              <textarea
                rows={4}
                value={draft.legal.termsAndConditions.join('\n')}
                onChange={(e) =>
                  onChangeDraft({
                    ...draft,
                    legal: {
                      ...draft.legal,
                      termsAndConditions: e.target.value.split('\n').filter(Boolean),
                    },
                  })
                }
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md"
              />
              <label className="block text-xs font-semibold text-slate-600">
                Política de conservação e eliminação de dados
              </label>
              <textarea
                rows={2}
                value={draft.legal.dataRetentionPolicy}
                onChange={(e) =>
                  onChangeDraft({
                    ...draft,
                    legal: { ...draft.legal, dataRetentionPolicy: e.target.value },
                  })
                }
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-md"
              />
            </div>
          </div>
        )}

        {mode === 'users' && (
          <div className="space-y-8">
            <div className="space-y-4">
              <h3 className="font-display text-base font-bold text-[#06142E] flex items-center gap-2">
                <Shield className="w-4 h-4 text-[#A87E26]" />
                <span>Adicionar ou atualizar permissão de equipa</span>
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <input
                  type="text"
                  placeholder="Nome completo"
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  className="px-3 py-2 text-sm border border-slate-300 rounded-md"
                />
                <input
                  type="email"
                  placeholder="E-mail Supabase Auth"
                  value={newUserEmail}
                  onChange={(e) => setNewUserEmail(e.target.value)}
                  className="px-3 py-2 text-sm border border-slate-300 rounded-md"
                />
                <select
                  value={newUserRole}
                  onChange={(e) => setNewUserRole(e.target.value as AdminRole)}
                  className="px-3 py-2 text-sm border border-slate-300 rounded-md bg-white"
                >
                  {ROLE_OPTIONS.map((r) => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={handleAddAdminUser}
                  className="px-4 py-2 text-sm font-semibold text-white bg-[#06142E] hover:bg-[#0C2147] rounded-md"
                >
                  Atribuir permissão
                </button>
              </div>
              {userError && <p className="text-xs text-red-700">{userError}</p>}
              {userFeedback && <p className="text-xs text-emerald-700">{userFeedback}</p>}
            </div>

            <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
              {adminUsers.length === 0 ? (
                <p className="p-4 text-sm text-slate-500">
                  Nenhum utilizador listado na tabela admin_users ainda.
                </p>
              ) : (
                adminUsers.map((u) => (
                  <div key={u.id} className="p-4 flex flex-wrap items-center justify-between gap-3 text-sm">
                    <div>
                      <p className="font-semibold text-[#06142E]">{u.full_name}</p>
                      <p className="text-xs text-slate-500">
                        {u.email} · Função: <strong className="text-[#A87E26]">{u.role}</strong>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        upsertAdminUser({
                          id: u.id,
                          email: u.email,
                          full_name: u.full_name,
                          role: u.role,
                          is_active: !u.is_active,
                        }).then(onRefreshUsers)
                      }
                      className={`px-3 py-1 text-xs font-semibold rounded border ${
                        u.is_active
                          ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                          : 'bg-slate-100 border-slate-200 text-slate-600'
                      }`}
                    >
                      {u.is_active ? 'Activo' : 'Desactivado'}
                    </button>
                  </div>
                ))
              )}
            </div>

            <div className="pt-4 border-t border-slate-200">
              <h3 className="font-display text-base font-bold text-[#06142E] mb-3">
                Registo de Auditoria Administrativa ({auditLogs.length})
              </h3>
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg max-h-72 overflow-y-auto">
                {auditLogs.map((log) => (
                  <div key={log.id} className="p-3 text-xs flex flex-wrap items-center justify-between gap-2">
                    <span>
                      <strong className="text-[#06142E]">{log.action}</strong> ({log.entity_type})
                    </span>
                    <span className="text-slate-500 tabular-nums">
                      {log.actor_email} · {new Date(log.created_at).toLocaleString('pt-PT')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
