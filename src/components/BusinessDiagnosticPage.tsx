import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Info,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import { isSupabaseConfigured, submitBusinessDiagnostic } from '../lib/supabase';
import type {
  BusinessDiagnosticPayload,
  DiagnosticFormSettings,
  ServiceItem,
} from '../types/aevora';
import { AevoraLogo } from './AevoraLogo';

interface BusinessDiagnosticPageProps {
  logoUrl?: string | null;
  services: ServiceItem[];
  diagnosticSettings: DiagnosticFormSettings;
  onBackToSite: () => void;
}

const DRAFT_KEY = 'aevora_business_diagnostic_draft_v1';

const STEP_LABELS = [
  'Identificação',
  'Presença Digital',
  'Comercial',
  'Operações & TI',
  'Recursos Humanos',
  'Objectivos',
  'Submissão',
];

const INITIAL_DIAGNOSTIC: BusinessDiagnosticPayload = {
  companyName: '',
  responsibleName: '',
  phone: '',
  email: '',
  location: '',
  sector: '',
  companySize: 'Pequena (2–20 colaboradores)',
  digitalPresence: {
    hasWebsite: 'Não',
    hasFacebook: 'Não',
    hasInstagram: 'Não',
    hasLinkedin: 'Não',
    runsDigitalAds: 'Não',
    onlinePresentation: '',
  },
  commercialDev: {
    clientAcquisitionMethod: '',
    hasSalesTeam: 'Não',
    hasOrganizedSalesProcess: 'Não',
    usesCrm: 'Não',
    mainSalesDifficulties: '',
  },
  operationsTech: {
    manualProcesses: '',
    digitalToolsUsed: '',
    needsAutomation: 'Sim, parcialmente',
    documentOrganization: '',
  },
  hrInfo: {
    employeeCount: '',
    hasHrDepartment: 'Não',
    needsRecruitment: 'Não',
    needsAdminOrganization: 'Não',
  },
  objectives: {
    topThreeChallenges: '',
    desiredResults: '',
    interestedServices: [],
    currentPriority: 'Média — Próximos 30 a 60 dias',
    desiredStartTimeframe: 'Nos próximos 30 dias',
    estimatedInvestmentRange: 'A definir após diagnóstico',
  },
  consentAccepted: false,
};

export function BusinessDiagnosticPage({
  logoUrl,
  services,
  diagnosticSettings,
  onBackToSite,
}: BusinessDiagnosticPageProps) {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<BusinessDiagnosticPayload>(() => {
    try {
      const saved = localStorage.getItem(DRAFT_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<BusinessDiagnosticPayload>;
        return {
          ...INITIAL_DIAGNOSTIC,
          ...parsed,
          digitalPresence: {
            ...INITIAL_DIAGNOSTIC.digitalPresence,
            ...(parsed.digitalPresence || {}),
          },
          commercialDev: {
            ...INITIAL_DIAGNOSTIC.commercialDev,
            ...(parsed.commercialDev || {}),
          },
          operationsTech: {
            ...INITIAL_DIAGNOSTIC.operationsTech,
            ...(parsed.operationsTech || {}),
          },
          hrInfo: {
            ...INITIAL_DIAGNOSTIC.hrInfo,
            ...(parsed.hrInfo || {}),
          },
          objectives: {
            ...INITIAL_DIAGNOSTIC.objectives,
            ...(parsed.objectives || {}),
          },
          consentAccepted: false,
        };
      }
    } catch {
      // Ignore
    }
    return INITIAL_DIAGNOSTIC;
  });

  const [stepError, setStepError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(form));
    } catch {
      // Ignore
    }
  }, [form]);

  const validateStep = (): string | null => {
    if (step === 0) {
      if (!form.companyName.trim() || !form.responsibleName.trim()) {
        return 'Indique o nome da empresa e o nome do responsável.';
      }
      if (form.phone.replace(/[^\d]/g, '').length < 9) {
        return 'Indique um telefone de contacto válido.';
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
        return 'Indique um endereço de e-mail válido.';
      }
      if (!form.location.trim() || !form.sector.trim()) {
        return 'Indique a localização e o sector de actividade.';
      }
    }

    if (step === 2) {
      if (!form.commercialDev.clientAcquisitionMethod.trim()) {
        return 'Descreva brevemente como a empresa conquista novos clientes.';
      }
    }

    if (step === 3) {
      if (!form.operationsTech.manualProcesses.trim()) {
        return 'Indique que processos são atualmente executados de forma manual.';
      }
    }

    if (step === 4) {
      if (!form.hrInfo.employeeCount.trim()) {
        return 'Indique quantos colaboradores a empresa possui atualmente.';
      }
    }

    if (step === 5) {
      if (!form.objectives.topThreeChallenges.trim() || !form.objectives.desiredResults.trim()) {
        return 'Descreva os principais desafios e os resultados pretendidos pela empresa.';
      }
    }

    return null;
  };

  const handleNext = () => {
    const err = validateStep();
    if (err) {
      setStepError(err);
      return;
    }
    setStepError(null);
    setStep((s) => Math.min(s + 1, STEP_LABELS.length - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBack = () => {
    setStepError(null);
    setStep((s) => Math.max(s - 1, 0));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const toggleInterestedService = (serviceTitle: string) => {
    setForm((prev) => {
      const exists = prev.objectives.interestedServices.includes(serviceTitle);
      return {
        ...prev,
        objectives: {
          ...prev.objectives,
          interestedServices: exists
            ? prev.objectives.interestedServices.filter((s) => s !== serviceTitle)
            : [...prev.objectives.interestedServices, serviceTitle],
        },
      };
    });
  };

  const handleSubmit = async () => {
    setStepError(null);
    if (!form.consentAccepted) {
      setStepError('É necessário autorizar o tratamento dos dados antes de submeter.');
      return;
    }

    setSubmitting(true);
    const res = await submitBusinessDiagnostic(form);
    setSubmitting(false);

    if (!res.ok) {
      setStepError(res.error || 'Não foi possível registar o diagnóstico empresarial.');
      return;
    }

    try {
      localStorage.removeItem(DRAFT_KEY);
    } catch {
      // Ignore
    }
    setSubmittedRef(res.referenceCode || 'REGISTADO');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <header className="bg-[#06142E] text-white border-b border-white/10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBackToSite}
            className="focus-visible:outline-2 focus-visible:outline-[#C89B3C] rounded"
          >
            <AevoraLogo logoUrl={logoUrl} tone="on-dark" />
          </button>

          <button
            type="button"
            onClick={onBackToSite}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-medium text-slate-200 hover:text-white border border-white/15 rounded-md transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Voltar ao website</span>
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-10 sm:py-14">
        <div className="mb-8">
          <p className="text-xs font-semibold tracking-wider uppercase text-[#A87E26] mb-2">
            Diagnóstico Empresarial AEVORA
          </p>
          <h1 className="font-display text-2xl sm:text-4xl font-bold text-[#06142E] leading-tight">
            Vamos identificar oportunidades de crescimento para a sua empresa.
          </h1>
          <p className="mt-3 text-base text-slate-600 max-w-3xl leading-relaxed">
            Responda ao nosso diagnóstico empresarial e permita que a AEVORA compreenda os desafios do seu negócio.
          </p>
        </div>

        {submittedRef ? (
          <div className="bg-white rounded-xl border border-slate-200 p-8 sm:p-10 space-y-6">
            <div className="w-12 h-12 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <CheckCircle2 className="w-7 h-7" aria-hidden="true" />
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#A87E26] tabular-nums">
                Diagnóstico registado · {submittedRef}
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold text-[#06142E]">
                Diagnóstico empresarial recebido com sucesso.
              </h2>
              <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                A equipa consultiva da AEVORA irá analisar cuidadosamente as respostas da {form.companyName} para estruturar uma proposta comercial adequada à realidade do seu negócio e entrará em contacto consigo.
              </p>
            </div>

            <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 flex items-start gap-3">
              <Info className="w-4 h-4 text-[#A87E26] shrink-0 mt-0.5" aria-hidden="true" />
              <p className="text-xs text-slate-600 leading-relaxed">
                Todas as propostas comerciais são preparadas e validadas por um gestor após análise técnica do diagnóstico submetido.
              </p>
            </div>

            <button
              type="button"
              onClick={onBackToSite}
              className="px-6 py-3 text-sm font-semibold text-white bg-[#06142E] hover:bg-[#0C2147] rounded-md transition-colors"
            >
              Regressar ao website
            </button>
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="bg-[#06142E] text-white px-6 py-5 border-b border-white/10">
              <div className="flex items-center justify-between text-xs text-slate-300 mb-3">
                <span className="font-semibold text-[#DDB457] tabular-nums">
                  Etapa {step + 1} de {STEP_LABELS.length} · {STEP_LABELS[step]}
                </span>
                <span className="tabular-nums">
                  {Math.round(((step + 1) / STEP_LABELS.length) * 100)}% concluído
                </span>
              </div>

              <div className="w-full h-1.5 bg-white/15 rounded-full overflow-hidden">
                <div
                  className="h-full bg-[#C89B3C] transition-transform duration-200"
                  style={{ width: `${((step + 1) / STEP_LABELS.length) * 100}%` }}
                />
              </div>

              <div className="hidden md:grid grid-cols-7 gap-2 mt-4">
                {STEP_LABELS.map((label, idx) => (
                  <button
                    key={label}
                    type="button"
                    disabled={idx > step}
                    onClick={() => idx <= step && setStep(idx)}
                    className={`text-left text-[11px] font-medium truncate py-1 border-b-2 transition-colors ${
                      idx === step
                        ? 'text-[#DDB457] border-[#C89B3C]'
                        : idx < step
                          ? 'text-slate-200 border-white/30 hover:text-white cursor-pointer'
                          : 'text-slate-500 border-transparent cursor-not-allowed'
                    }`}
                  >
                    {idx + 1}. {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-6 sm:p-9 space-y-6">
              {step === 0 && (
                <div className="space-y-5">
                  <h2 className="font-display text-xl font-bold text-[#06142E]">
                    Etapa 1 — Identificação da Empresa
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm font-semibold text-[#06142E] mb-1.5">
                        Nome da empresa <span className="text-red-600">*</span>
                      </label>
                      <input
                        type="text"
                        value={form.companyName}
                        onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-[#06142E] mb-1.5">
                        Nome do responsável <span className="text-red-600">*</span>
                      </label>
                      <input
                        type="text"
                        value={form.responsibleName}
                        onChange={(e) => setForm({ ...form, responsibleName: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-[#06142E] mb-1.5">
                        Telefone <span className="text-red-600">*</span>
                      </label>
                      <input
                        type="tel"
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md tabular-nums"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-[#06142E] mb-1.5">
                        E-mail <span className="text-red-600">*</span>
                      </label>
                      <input
                        type="email"
                        value={form.email}
                        onChange={(e) => setForm({ ...form, email: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-[#06142E] mb-1.5">
                        Localização <span className="text-red-600">*</span>
                      </label>
                      <input
                        type="text"
                        value={form.location}
                        onChange={(e) => setForm({ ...form, location: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md"
                        placeholder="Ex.: Luanda"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-[#06142E] mb-1.5">
                        Sector de actividade <span className="text-red-600">*</span>
                      </label>
                      <input
                        type="text"
                        value={form.sector}
                        onChange={(e) => setForm({ ...form, sector: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md"
                        placeholder="Ex.: Comércio, Logística, Saúde, Tecnologia"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-sm font-semibold text-[#06142E] mb-1.5">
                        Dimensão da empresa
                      </label>
                      <select
                        value={form.companySize}
                        onChange={(e) => setForm({ ...form, companySize: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md bg-white"
                      >
                        <option value="Microempresa / Empreendedor individual">Microempresa / Empreendedor individual</option>
                        <option value="Pequena (2–20 colaboradores)">Pequena (2–20 colaboradores)</option>
                        <option value="Média (21–100 colaboradores)">Média (21–100 colaboradores)</option>
                        <option value="Grande (+100 colaboradores)">Grande (+100 colaboradores)</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {step === 1 && (
                <div className="space-y-5">
                  <h2 className="font-display text-xl font-bold text-[#06142E]">
                    Etapa 2 — Presença Digital
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {(
                      [
                        { key: 'hasWebsite', label: 'Possui website?' },
                        { key: 'hasFacebook', label: 'Possui Facebook?' },
                        { key: 'hasInstagram', label: 'Possui Instagram?' },
                        { key: 'hasLinkedin', label: 'Possui LinkedIn?' },
                        { key: 'runsDigitalAds', label: 'Faz publicidade digital?' },
                      ] as const
                    ).map((q) => (
                      <div key={q.key}>
                        <label className="block text-sm font-semibold text-[#06142E] mb-1.5">
                          {q.label}
                        </label>
                        <select
                          value={form.digitalPresence[q.key]}
                          onChange={(e) =>
                            setForm((prev) => ({
                              ...prev,
                              digitalPresence: {
                                ...prev.digitalPresence,
                                [q.key]: e.target.value,
                              },
                            }))
                          }
                          className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md bg-white"
                        >
                          <option value="Sim">Sim</option>
                          <option value="Não">Não</option>
                          <option value="Em desenvolvimento">Em desenvolvimento</option>
                        </select>
                      </div>
                    ))}
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-[#06142E] mb-1.5">
                      Como apresenta os produtos e serviços online?
                    </label>
                    <textarea
                      rows={3}
                      value={form.digitalPresence.onlinePresentation}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          digitalPresence: {
                            ...prev.digitalPresence,
                            onlinePresentation: e.target.value,
                          },
                        }))
                      }
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md"
                      placeholder="Ex.: Catálogo em PDF, redes sociais, WhatsApp Business, website..."
                    />
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-5">
                  <h2 className="font-display text-xl font-bold text-[#06142E]">
                    Etapa 3 — Desenvolvimento Comercial
                  </h2>
                  <div>
                    <label className="block text-sm font-semibold text-[#06142E] mb-1.5">
                      Como conquista novos clientes? <span className="text-red-600">*</span>
                    </label>
                    <textarea
                      rows={2}
                      value={form.commercialDev.clientAcquisitionMethod}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          commercialDev: {
                            ...prev.commercialDev,
                            clientAcquisitionMethod: e.target.value,
                          },
                        }))
                      }
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    {(
                      [
                        { key: 'hasSalesTeam', label: 'Tem equipa comercial?' },
                        { key: 'hasOrganizedSalesProcess', label: 'Tem processo organizado de vendas?' },
                        { key: 'usesCrm', label: 'Utiliza CRM?' },
                      ] as const
                    ).map((q) => (
                      <div key={q.key}>
                        <label className="block text-sm font-semibold text-[#06142E] mb-1.5">
                          {q.label}
                        </label>
                        <select
                          value={form.commercialDev[q.key]}
                          onChange={(e) =>
                            setForm((prev) => ({
                              ...prev,
                              commercialDev: {
                                ...prev.commercialDev,
                                [q.key]: e.target.value,
                              },
                            }))
                          }
                          className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md bg-white"
                        >
                          <option value="Sim">Sim</option>
                          <option value="Não">Não</option>
                          <option value="Parcialmente">Parcialmente</option>
                        </select>
                      </div>
                    ))}
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-[#06142E] mb-1.5">
                      Quais são as maiores dificuldades para conquistar clientes?
                    </label>
                    <textarea
                      rows={3}
                      value={form.commercialDev.mainSalesDifficulties}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          commercialDev: {
                            ...prev.commercialDev,
                            mainSalesDifficulties: e.target.value,
                          },
                        }))
                      }
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md"
                    />
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-5">
                  <h2 className="font-display text-xl font-bold text-[#06142E]">
                    Etapa 4 — Operações e Tecnologia
                  </h2>
                  <div>
                    <label className="block text-sm font-semibold text-[#06142E] mb-1.5">
                      Que processos são executados manualmente? <span className="text-red-600">*</span>
                    </label>
                    <textarea
                      rows={2}
                      value={form.operationsTech.manualProcesses}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          operationsTech: {
                            ...prev.operationsTech,
                            manualProcesses: e.target.value,
                          },
                        }))
                      }
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md"
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm font-semibold text-[#06142E] mb-1.5">
                        Utiliza ferramentas digitais? Quais?
                      </label>
                      <input
                        type="text"
                        value={form.operationsTech.digitalToolsUsed}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            operationsTech: {
                              ...prev.operationsTech,
                              digitalToolsUsed: e.target.value,
                            },
                          }))
                        }
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-[#06142E] mb-1.5">
                        Tem necessidade de automatização?
                      </label>
                      <select
                        value={form.operationsTech.needsAutomation}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            operationsTech: {
                              ...prev.operationsTech,
                              needsAutomation: e.target.value,
                            },
                          }))
                        }
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md bg-white"
                      >
                        <option value="Sim, urgente">Sim, urgente</option>
                        <option value="Sim, parcialmente">Sim, parcialmente</option>
                        <option value="A avaliar">A avaliar</option>
                        <option value="Não neste momento">Não neste momento</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-[#06142E] mb-1.5">
                      Como organiza documentos e informação?
                    </label>
                    <textarea
                      rows={2}
                      value={form.operationsTech.documentOrganization}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          operationsTech: {
                            ...prev.operationsTech,
                            documentOrganization: e.target.value,
                          },
                        }))
                      }
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md"
                    />
                  </div>
                </div>
              )}

              {step === 4 && (
                <div className="space-y-5">
                  <h2 className="font-display text-xl font-bold text-[#06142E]">
                    Etapa 5 — Recursos Humanos
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm font-semibold text-[#06142E] mb-1.5">
                        Quantos colaboradores possui? <span className="text-red-600">*</span>
                      </label>
                      <input
                        type="text"
                        value={form.hrInfo.employeeCount}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            hrInfo: { ...prev.hrInfo, employeeCount: e.target.value },
                          }))
                        }
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md tabular-nums"
                        placeholder="Ex.: 14 colaboradores"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-[#06142E] mb-1.5">
                        Tem departamento de RH?
                      </label>
                      <select
                        value={form.hrInfo.hasHrDepartment}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            hrInfo: { ...prev.hrInfo, hasHrDepartment: e.target.value },
                          }))
                        }
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md bg-white"
                      >
                        <option value="Sim">Sim</option>
                        <option value="Não">Não</option>
                        <option value="Parcial / Acumulado pela gestão">Parcial / Acumulado pela gestão</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-[#06142E] mb-1.5">
                        Precisa de recrutamento?
                      </label>
                      <select
                        value={form.hrInfo.needsRecruitment}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            hrInfo: { ...prev.hrInfo, needsRecruitment: e.target.value },
                          }))
                        }
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md bg-white"
                      >
                        <option value="Sim">Sim</option>
                        <option value="Não">Não</option>
                        <option value="Brevemente">Brevemente</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-[#06142E] mb-1.5">
                        Precisa de organização administrativa?
                      </label>
                      <select
                        value={form.hrInfo.needsAdminOrganization}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            hrInfo: { ...prev.hrInfo, needsAdminOrganization: e.target.value },
                          }))
                        }
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md bg-white"
                      >
                        <option value="Sim">Sim</option>
                        <option value="Não">Não</option>
                        <option value="Parcialmente">Parcialmente</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {step === 5 && (
                <div className="space-y-5">
                  <h2 className="font-display text-xl font-bold text-[#06142E]">
                    Etapa 6 — Objectivos e Necessidades
                  </h2>
                  <div>
                    <label className="block text-sm font-semibold text-[#06142E] mb-1.5">
                      Quais são os três maiores desafios da empresa? <span className="text-red-600">*</span>
                    </label>
                    <textarea
                      rows={3}
                      value={form.objectives.topThreeChallenges}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          objectives: { ...prev.objectives, topThreeChallenges: e.target.value },
                        }))
                      }
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-[#06142E] mb-1.5">
                      Que resultados pretende alcançar? <span className="text-red-600">*</span>
                    </label>
                    <textarea
                      rows={2}
                      value={form.objectives.desiredResults}
                      onChange={(e) =>
                        setForm((prev) => ({
                          ...prev,
                          objectives: { ...prev.objectives, desiredResults: e.target.value },
                        }))
                      }
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md"
                    />
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-[#06142E] mb-2">
                      Que serviços da AEVORA lhe interessam?
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {services.map((svc) => {
                        const checked = form.objectives.interestedServices.includes(svc.title);
                        return (
                          <label
                            key={svc.id}
                            className={`p-3 rounded-md border text-xs sm:text-sm flex items-start gap-2.5 cursor-pointer transition-colors ${
                              checked
                                ? 'border-[#06142E] bg-[#06142E]/5 text-[#06142E] font-medium'
                                : 'border-slate-200 bg-white text-slate-700'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={() => toggleInterestedService(svc.title)}
                              className="mt-0.5"
                            />
                            <span>{svc.title}</span>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-semibold text-[#06142E] mb-1.5">
                        Prioridade actual
                      </label>
                      <select
                        value={form.objectives.currentPriority}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            objectives: { ...prev.objectives, currentPriority: e.target.value },
                          }))
                        }
                        className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-md bg-white"
                      >
                        <option value="Alta — Imediata">Alta — Imediata</option>
                        <option value="Média — Próximos 30 a 60 dias">Média — Próximos 30 a 60 dias</option>
                        <option value="Planeamento — Trimestral">Planeamento — Trimestral</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-[#06142E] mb-1.5">
                        Prazo desejado para começar
                      </label>
                      <input
                        type="text"
                        value={form.objectives.desiredStartTimeframe}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            objectives: {
                              ...prev.objectives,
                              desiredStartTimeframe: e.target.value,
                            },
                          }))
                        }
                        className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-md"
                      />
                    </div>
                    {diagnosticSettings.enableInvestmentRange && (
                      <div>
                        <label className="block text-sm font-semibold text-[#06142E] mb-1.5">
                          Faixa de investimento <span className="text-slate-400 font-normal">(opcional)</span>
                        </label>
                        <select
                          value={form.objectives.estimatedInvestmentRange || ''}
                          onChange={(e) =>
                            setForm((prev) => ({
                              ...prev,
                              objectives: {
                                ...prev.objectives,
                                estimatedInvestmentRange: e.target.value,
                              },
                            }))
                          }
                          className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-md bg-white"
                        >
                          {diagnosticSettings.investmentRanges.map((range) => (
                            <option key={range} value={range}>
                              {range}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {step === 6 && (
                <div className="space-y-6">
                  <h2 className="font-display text-xl font-bold text-[#06142E]">
                    Etapa 7 — Resumo e Submissão
                  </h2>

                  {!isSupabaseConfigured && (
                    <div className="p-4 rounded-lg bg-amber-50 border border-amber-200 flex items-start gap-3 text-sm text-amber-900">
                      <Lock className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                      <div>
                        <p className="font-semibold">Base de dados Supabase pendente de configuração</p>
                        <p className="mt-1 text-xs leading-relaxed">
                          O envio direto do diagnóstico empresarial requer que <code className="font-mono">VITE_SUPABASE_URL</code> e <code className="font-mono">VITE_SUPABASE_ANON_KEY</code> estejam configurados no projeto.
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="p-5 rounded-lg bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-xs text-slate-500">Empresa e Responsável</p>
                      <p className="font-semibold text-[#06142E]">
                        {form.companyName} · {form.responsibleName}
                      </p>
                      <p className="text-xs text-slate-600">
                        {form.sector} · {form.companySize} · {form.location}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Contacto</p>
                      <p className="font-semibold text-[#06142E] tabular-nums">{form.phone}</p>
                      <p className="text-xs text-slate-600">{form.email}</p>
                    </div>
                    <div className="sm:col-span-2">
                      <p className="text-xs text-slate-500">Serviços de interesse selecionados</p>
                      <p className="font-medium text-[#06142E]">
                        {form.objectives.interestedServices.length > 0
                          ? form.objectives.interestedServices.join(' · ')
                          : 'A definir após análise da AEVORA'}
                      </p>
                    </div>
                  </div>

                  <label className="p-4 rounded-lg border border-slate-200 flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={form.consentAccepted}
                      onChange={(e) => setForm({ ...form, consentAccepted: e.target.checked })}
                      className="mt-1"
                    />
                    <span className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                      Autorizo o tratamento confidencial dos dados empresariais fornecidos para análise técnica pela equipa da AEVORA e preparação de eventual proposta comercial personalizada.
                    </span>
                  </label>
                </div>
              )}

              {stepError && (
                <div className="p-3.5 rounded-lg bg-red-50 border border-red-200 text-xs sm:text-sm text-red-800 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                  <span>{stepError}</span>
                </div>
              )}

              <div className="pt-6 border-t border-slate-200 flex items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={handleBack}
                  disabled={step === 0}
                  className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 rounded-md transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Anterior</span>
                </button>

                {step < STEP_LABELS.length - 1 ? (
                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-[#06142E] bg-[#C89B3C] hover:bg-[#DDB457] rounded-md transition-colors"
                  >
                    <span>Seguinte</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={submitting || !isSupabaseConfigured}
                    className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-[#06142E] hover:bg-[#0C2147] disabled:opacity-50 rounded-md transition-colors"
                  >
                    <ShieldCheck className="w-4 h-4 text-[#DDB457]" />
                    <span>{submitting ? 'A submeter...' : 'Submeter diagnóstico'}</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
