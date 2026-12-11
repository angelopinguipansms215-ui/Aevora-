import { useEffect, useState, type ChangeEvent } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  FileText,
  Info,
  Lock,
  Plus,
  ShieldCheck,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  isSupabaseConfigured,
  submitCvApplication,
  uploadPrivateDocument,
  validateUploadFile,
} from '../lib/supabase';
import type { CvApplicationPayload, ExperienceEntry } from '../types/aevora';
import { AevoraLogo } from './AevoraLogo';

interface InterviewRoomPageProps {
  logoUrl?: string | null;
  jobsNotice: string;
  onBackToSite: () => void;
}

const DRAFT_KEY = 'aevora_cv_interview_draft_v1';

const STEP_LABELS = [
  'Identificação',
  'Objectivo',
  'Formação',
  'Experiência',
  'Competências',
  'Entrevista',
  'Documentos',
  'Confirmação',
];

function createEmptyExperience(): ExperienceEntry {
  return {
    id: `exp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    company: '',
    role: '',
    startDate: '',
    endDate: '',
    isCurrent: false,
    responsibilities: '',
    achievements: '',
    tools: '',
  };
}

const INITIAL_PAYLOAD: CvApplicationPayload = {
  fullName: '',
  phone: '',
  email: '',
  location: '',
  age: '',
  ageJustification: '',
  targetRole: '',
  professionalArea: '',
  targetSector: '',
  targetLocation: '',
  availability: 'Imediata',
  educationLevel: '',
  institution: '',
  courses: '',
  certifications: '',
  additionalTraining: '',
  experiences: [createEmptyExperience()],
  technicalSkills: '',
  softSkills: '',
  languages: '',
  computerTools: '',
  otherQualifications: '',
  interviewAnswers: {
    biggestAchievement: '',
    problemsSolved: '',
    assumedResponsibilities: '',
    strengths: '',
    skillsToDevelop: '',
    reasonForChange: '',
  },
  cvFilePath: '',
  certificatePaths: [],
  otherDocPaths: [],
  consentAccepted: false,
};

export function InterviewRoomPage({
  logoUrl,
  jobsNotice,
  onBackToSite,
}: InterviewRoomPageProps) {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<CvApplicationPayload>(() => {
    try {
      const saved = localStorage.getItem(DRAFT_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<CvApplicationPayload>;
        return {
          ...INITIAL_PAYLOAD,
          ...parsed,
          experiences:
            parsed.experiences && parsed.experiences.length > 0
              ? parsed.experiences
              : [createEmptyExperience()],
          interviewAnswers: {
            ...INITIAL_PAYLOAD.interviewAnswers,
            ...(parsed.interviewAnswers || {}),
          },
          cvFilePath: parsed.cvFilePath || '',
          certificatePaths: parsed.certificatePaths || [],
          otherDocPaths: parsed.otherDocPaths || [],
          consentAccepted: false,
        };
      }
    } catch {
      // Ignore draft parse error
    }
    return INITIAL_PAYLOAD;
  });

  const [stepError, setStepError] = useState<string | null>(null);
  const [cvFileName, setCvFileName] = useState<string>('');
  const [certNames, setCertNames] = useState<string[]>([]);
  const [otherNames, setOtherNames] = useState<string[]>([]);
  const [uploadingField, setUploadingField] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(form));
    } catch {
      // Ignore storage quota errors
    }
  }, [form]);

  const validateCurrentStep = (): string | null => {
    if (step === 0) {
      if (!form.fullName.trim() || form.fullName.trim().length < 2) {
        return 'Indique o seu nome completo.';
      }
      if (form.phone.replace(/[^\d]/g, '').length < 9) {
        return 'Indique um número de telefone/WhatsApp válido.';
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
        return 'Indique um endereço de e-mail válido.';
      }
      if (!form.location.trim()) {
        return 'Indique a sua localização atual.';
      }
      if (form.age?.trim() && !form.ageJustification?.trim()) {
        return 'Se indicar a idade, justifique brevemente a necessidade para o perfil pretendido.';
      }
    }

    if (step === 1) {
      if (!form.targetRole.trim() || !form.professionalArea.trim() || !form.targetSector.trim() || !form.targetLocation.trim()) {
        return 'Preencha o cargo pretendido, área profissional, sector e localização desejada.';
      }
    }

    if (step === 2) {
      if (!form.educationLevel.trim() || !form.institution.trim()) {
        return 'Indique o nível académico e a instituição de formação.';
      }
    }

    if (step === 3) {
      const first = form.experiences[0];
      if (!first || !first.company.trim() || !first.role.trim() || !first.responsibilities.trim()) {
        return 'Registe pelo menos uma experiência profissional (empresa, cargo e responsabilidades). Caso seja primeiro emprego, indique estágio ou projecto académico.';
      }
    }

    if (step === 4) {
      if (!form.technicalSkills.trim() || !form.languages.trim()) {
        return 'Indique pelo menos as suas competências técnicas e idiomas.';
      }
    }

    if (step === 5) {
      const a = form.interviewAnswers;
      if (
        !a.biggestAchievement.trim() ||
        !a.problemsSolved.trim() ||
        !a.assumedResponsibilities.trim() ||
        !a.strengths.trim() ||
        !a.skillsToDevelop.trim() ||
        !a.reasonForChange.trim()
      ) {
        return 'Responda a todas as 6 perguntas da entrevista estratégica para que a nossa equipa possa avaliar o seu perfil.';
      }
    }

    if (step === 6) {
      if (!isSupabaseConfigured) {
        return 'O carregamento privado de documentos requer que a integração Supabase esteja configurada neste ambiente.';
      }
      if (!form.cvFilePath) {
        return 'Anexe o seu CV actual em formato PDF ou DOCX antes de avançar.';
      }
    }

    return null;
  };

  const handleNext = () => {
    const err = validateCurrentStep();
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

  const handleCvUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setStepError(null);

    const check = validateUploadFile(file, 'document');
    if (!check.valid) {
      setStepError(check.error || 'Ficheiro inválido.');
      return;
    }

    setUploadingField('cv');
    const res = await uploadPrivateDocument(file, 'cv-uploads');
    setUploadingField(null);

    if (!res.filePath) {
      setStepError(res.error || 'Não foi possível carregar o CV.');
      return;
    }

    setCvFileName(file.name);
    setForm((prev) => ({ ...prev, cvFilePath: res.filePath || '' }));
  };

  const handleExtraDocsUpload = async (
    e: ChangeEvent<HTMLInputElement>,
    kind: 'certificates' | 'others'
  ) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    if (files.length === 0) return;
    setStepError(null);
    setUploadingField(kind);

    const uploadedPaths: string[] = [];
    const uploadedNames: string[] = [];

    for (const file of files) {
      const check = validateUploadFile(file, 'document');
      if (!check.valid) {
        setUploadingField(null);
        setStepError(`${file.name}: ${check.error}`);
        return;
      }
      const res = await uploadPrivateDocument(file, 'cv-uploads');
      if (!res.filePath) {
        setUploadingField(null);
        setStepError(res.error || `Erro ao carregar ${file.name}.`);
        return;
      }
      uploadedPaths.push(res.filePath);
      uploadedNames.push(file.name);
    }

    setUploadingField(null);

    if (kind === 'certificates') {
      setCertNames((prev) => [...prev, ...uploadedNames]);
      setForm((prev) => ({
        ...prev,
        certificatePaths: [...prev.certificatePaths, ...uploadedPaths],
      }));
    } else {
      setOtherNames((prev) => [...prev, ...uploadedNames]);
      setForm((prev) => ({
        ...prev,
        otherDocPaths: [...prev.otherDocPaths, ...uploadedPaths],
      }));
    }
  };

  const handleFinalSubmit = async () => {
    setStepError(null);
    if (!form.consentAccepted) {
      setStepError(
        'É necessário aceitar o consentimento informado para submeter a sua entrevista profissional.'
      );
      return;
    }

    setSubmitting(true);
    const res = await submitCvApplication(form);
    setSubmitting(false);

    if (!res.ok) {
      setStepError(res.error || 'Não foi possível concluir a submissão.');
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
      {/* Top Bar */}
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
        {/* Intro Header */}
        <div className="mb-8">
          <p className="text-xs font-semibold tracking-wider uppercase text-[#A87E26] mb-2">
            AEVORA Jobs · Sala de Entrevista Profissional
          </p>
          <h1 className="font-display text-2xl sm:text-4xl font-bold text-[#06142E] leading-tight">
            Vamos descobrir o verdadeiro potencial do seu perfil profissional.
          </h1>
          <p className="mt-3 text-base text-slate-600 max-w-3xl leading-relaxed">
            Responda à nossa entrevista profissional e permita que a AEVORA analise e reposicione estrategicamente o seu currículo.
          </p>
        </div>

        {submittedRef ? (
          <div className="bg-white rounded-xl border border-slate-200 p-8 sm:p-10 space-y-6">
            <div className="w-12 h-12 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center">
              <CheckCircle2 className="w-7 h-7" aria-hidden="true" />
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#A87E26] tabular-nums">
                Identificador da candidatura · {submittedRef}
              </p>
              <h2 className="mt-2 font-display text-2xl font-bold text-[#06142E]">
                Recebemos o seu pedido. A nossa equipa irá analisar as informações e entrará em contacto consigo.
              </h2>
              <p className="mt-3 text-sm text-slate-600 leading-relaxed">
                O seu currículo e os restantes documentos foram armazenados com segurança em ambiente privado, acessíveis exclusivamente aos consultores autenticados da AEVORA Jobs.
              </p>
            </div>

            <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 flex items-start gap-3">
              <Info className="w-4 h-4 text-[#A87E26] shrink-0 mt-0.5" aria-hidden="true" />
              <p className="text-xs text-slate-600 leading-relaxed">{jobsNotice}</p>
            </div>

            <div>
              <button
                type="button"
                onClick={onBackToSite}
                className="px-6 py-3 text-sm font-semibold text-white bg-[#06142E] hover:bg-[#0C2147] rounded-md transition-colors"
              >
                Regressar à página principal
              </button>
            </div>
          </div>
        ) : (
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            {/* Step Progress Header */}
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
                  className="h-full bg-[#C89B3C] transition-transform duration-200 origin-left"
                  style={{ width: `${((step + 1) / STEP_LABELS.length) * 100}%` }}
                />
              </div>

              <div className="hidden md:grid grid-cols-8 gap-2 mt-4">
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

            {/* Step Body */}
            <div className="p-6 sm:p-9 space-y-6">
              {step === 0 && (
                <div className="space-y-5">
                  <h2 className="font-display text-xl font-bold text-[#06142E]">
                    Etapa 1 — Identificação
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm font-semibold text-[#06142E] mb-1.5">
                        Nome completo <span className="text-red-600">*</span>
                      </label>
                      <input
                        type="text"
                        value={form.fullName}
                        onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md"
                        placeholder="Ex.: Maria João Baptista"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-[#06142E] mb-1.5">
                        Telefone / WhatsApp <span className="text-red-600">*</span>
                      </label>
                      <input
                        type="tel"
                        value={form.phone}
                        onChange={(e) => setForm({ ...form, phone: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md tabular-nums"
                        placeholder="Ex.: +244 926 000 000"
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
                        placeholder="exemplo@email.com"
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
                        placeholder="Ex.: Luanda, Talatona"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-[#06142E] mb-1.5">
                        Idade <span className="text-slate-400 font-normal">(opcional — apenas se necessária para a vaga)</span>
                      </label>
                      <input
                        type="text"
                        value={form.age || ''}
                        onChange={(e) => setForm({ ...form, age: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md tabular-nums"
                        placeholder="Opcional"
                      />
                    </div>
                    {form.age?.trim() && (
                      <div>
                        <label className="block text-sm font-semibold text-[#06142E] mb-1.5">
                          Justificação da idade <span className="text-red-600">*</span>
                        </label>
                        <input
                          type="text"
                          value={form.ageJustification || ''}
                          onChange={(e) => setForm({ ...form, ageJustification: e.target.value })}
                          className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md"
                          placeholder="Ex.: Requisito legal ou programa jovem talento"
                        />
                      </div>
                    )}
                  </div>
                </div>
              )}

              {step === 1 && (
                <div className="space-y-5">
                  <h2 className="font-display text-xl font-bold text-[#06142E]">
                    Etapa 2 — Objectivo Profissional
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm font-semibold text-[#06142E] mb-1.5">
                        Cargo pretendido <span className="text-red-600">*</span>
                      </label>
                      <input
                        type="text"
                        value={form.targetRole}
                        onChange={(e) => setForm({ ...form, targetRole: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md"
                        placeholder="Ex.: Gestor Comercial / Analista Financeiro"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-[#06142E] mb-1.5">
                        Área profissional <span className="text-red-600">*</span>
                      </label>
                      <input
                        type="text"
                        value={form.professionalArea}
                        onChange={(e) => setForm({ ...form, professionalArea: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md"
                        placeholder="Ex.: Finanças, Engenharia, Marketing, RH"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-[#06142E] mb-1.5">
                        Sector pretendido <span className="text-red-600">*</span>
                      </label>
                      <input
                        type="text"
                        value={form.targetSector}
                        onChange={(e) => setForm({ ...form, targetSector: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md"
                        placeholder="Ex.: Banca, Energia, Telecomunicações, Serviços"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-[#06142E] mb-1.5">
                        País ou província onde deseja trabalhar <span className="text-red-600">*</span>
                      </label>
                      <input
                        type="text"
                        value={form.targetLocation}
                        onChange={(e) => setForm({ ...form, targetLocation: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md"
                        placeholder="Ex.: Luanda / Benguela / Remoto"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-sm font-semibold text-[#06142E] mb-1.5">
                        Disponibilidade profissional
                      </label>
                      <select
                        value={form.availability}
                        onChange={(e) => setForm({ ...form, availability: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md bg-white"
                      >
                        <option value="Imediata">Imediata</option>
                        <option value="Aviso prévio de 15 a 30 dias">Aviso prévio de 15 a 30 dias</option>
                        <option value="Tempo integral / Presencial">Tempo integral / Presencial</option>
                        <option value="Híbrido ou Remoto">Híbrido ou Remoto</option>
                        <option value="Part-time / Consultoria">Part-time / Consultoria</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {step === 2 && (
                <div className="space-y-5">
                  <h2 className="font-display text-xl font-bold text-[#06142E]">
                    Etapa 3 — Formação Académica e Complementar
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm font-semibold text-[#06142E] mb-1.5">
                        Nível académico <span className="text-red-600">*</span>
                      </label>
                      <select
                        value={form.educationLevel}
                        onChange={(e) => setForm({ ...form, educationLevel: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md bg-white"
                      >
                        <option value="">Selecionar nível...</option>
                        <option value="Ensino Médio">Ensino Médio</option>
                        <option value="Frequência Universitária">Frequência Universitária</option>
                        <option value="Licenciatura">Licenciatura</option>
                        <option value="Pós-graduação / MBA">Pós-graduação / MBA</option>
                        <option value="Mestrado">Mestrado</option>
                        <option value="Doutoramento">Doutoramento</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-[#06142E] mb-1.5">
                        Instituição <span className="text-red-600">*</span>
                      </label>
                      <input
                        type="text"
                        value={form.institution}
                        onChange={(e) => setForm({ ...form, institution: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md"
                        placeholder="Nome da universidade ou instituto"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-[#06142E] mb-1.5">
                      Cursos
                    </label>
                    <input
                      type="text"
                      value={form.courses}
                      onChange={(e) => setForm({ ...form, courses: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md"
                      placeholder="Ex.: Licenciatura em Gestão de Empresas"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-[#06142E] mb-1.5">
                      Certificações
                    </label>
                    <textarea
                      rows={2}
                      value={form.certifications}
                      onChange={(e) => setForm({ ...form, certifications: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md"
                      placeholder="Liste certificações profissionais relevantes"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-[#06142E] mb-1.5">
                      Formação complementar
                    </label>
                    <textarea
                      rows={2}
                      value={form.additionalTraining}
                      onChange={(e) => setForm({ ...form, additionalTraining: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md"
                      placeholder="Workshops, formações técnicas, seminários"
                    />
                  </div>
                </div>
              )}

              {step === 3 && (
                <div className="space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h2 className="font-display text-xl font-bold text-[#06142E]">
                        Etapa 4 — Experiência Profissional
                      </h2>
                      <p className="text-xs text-slate-500 mt-1">
                        Adicione todas as experiências relevantes para valorizarmos os seus resultados.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setForm((prev) => ({
                          ...prev,
                          experiences: [...prev.experiences, createEmptyExperience()],
                        }))
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#06142E] hover:bg-[#0C2147] rounded-md"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Adicionar experiência</span>
                    </button>
                  </div>

                  <div className="space-y-6">
                    {form.experiences.map((exp, idx) => (
                      <div
                        key={exp.id}
                        className="p-5 rounded-lg bg-slate-50 border border-slate-200 space-y-4"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-[#A87E26] uppercase tabular-nums">
                            Experiência {idx + 1}
                          </span>
                          {form.experiences.length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                setForm((prev) => ({
                                  ...prev,
                                  experiences: prev.experiences.filter((x) => x.id !== exp.id),
                                }))
                              }
                              className="inline-flex items-center gap-1 text-xs text-red-700 hover:underline"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>Remover</span>
                            </button>
                          )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-semibold text-[#06142E] mb-1">
                              Empresa <span className="text-red-600">*</span>
                            </label>
                            <input
                              type="text"
                              value={exp.company}
                              onChange={(e) => {
                                const list = [...form.experiences];
                                list[idx] = { ...exp, company: e.target.value };
                                setForm({ ...form, experiences: list });
                              }}
                              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-[#06142E] mb-1">
                              Cargo <span className="text-red-600">*</span>
                            </label>
                            <input
                              type="text"
                              value={exp.role}
                              onChange={(e) => {
                                const list = [...form.experiences];
                                list[idx] = { ...exp, role: e.target.value };
                                setForm({ ...form, experiences: list });
                              }}
                              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-[#06142E] mb-1">
                              Data de início
                            </label>
                            <input
                              type="month"
                              value={exp.startDate}
                              onChange={(e) => {
                                const list = [...form.experiences];
                                list[idx] = { ...exp, startDate: e.target.value };
                                setForm({ ...form, experiences: list });
                              }}
                              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md tabular-nums"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-[#06142E] mb-1">
                              Data de saída
                            </label>
                            <input
                              type="month"
                              disabled={exp.isCurrent}
                              value={exp.isCurrent ? '' : exp.endDate}
                              onChange={(e) => {
                                const list = [...form.experiences];
                                list[idx] = { ...exp, endDate: e.target.value };
                                setForm({ ...form, experiences: list });
                              }}
                              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md disabled:bg-slate-100 tabular-nums"
                            />
                            <label className="mt-1.5 inline-flex items-center gap-2 text-xs text-slate-600">
                              <input
                                type="checkbox"
                                checked={exp.isCurrent}
                                onChange={(e) => {
                                  const list = [...form.experiences];
                                  list[idx] = { ...exp, isCurrent: e.target.checked };
                                  setForm({ ...form, experiences: list });
                                }}
                              />
                              <span>Trabalho atualmente aqui</span>
                            </label>
                          </div>
                        </div>

                        <div>
                          <label className="block text-xs font-semibold text-[#06142E] mb-1">
                            Responsabilidades <span className="text-red-600">*</span>
                          </label>
                          <textarea
                            rows={2}
                            value={exp.responsibilities}
                            onChange={(e) => {
                              const list = [...form.experiences];
                              list[idx] = { ...exp, responsibilities: e.target.value };
                              setForm({ ...form, experiences: list });
                            }}
                            className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-xs font-semibold text-[#06142E] mb-1">
                              Resultados alcançados
                            </label>
                            <textarea
                              rows={2}
                              value={exp.achievements}
                              onChange={(e) => {
                                const list = [...form.experiences];
                                list[idx] = { ...exp, achievements: e.target.value };
                                setForm({ ...form, experiences: list });
                              }}
                              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
                              placeholder="Melhorias, metas atingidas, projectos entregues"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-[#06142E] mb-1">
                              Ferramentas utilizadas
                            </label>
                            <textarea
                              rows={2}
                              value={exp.tools}
                              onChange={(e) => {
                                const list = [...form.experiences];
                                list[idx] = { ...exp, tools: e.target.value };
                                setForm({ ...form, experiences: list });
                              }}
                              className="w-full px-3 py-2 text-sm bg-white border border-slate-300 rounded-md"
                              placeholder="Softwares, ERPs, sistemas, equipamentos"
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {step === 4 && (
                <div className="space-y-5">
                  <h2 className="font-display text-xl font-bold text-[#06142E]">
                    Etapa 5 — Competências
                  </h2>
                  <div>
                    <label className="block text-sm font-semibold text-[#06142E] mb-1.5">
                      Competências técnicas <span className="text-red-600">*</span>
                    </label>
                    <textarea
                      rows={3}
                      value={form.technicalSkills}
                      onChange={(e) => setForm({ ...form, technicalSkills: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md"
                      placeholder="Ex.: Contabilidade, gestão de projectos, análise de dados, negociação B2B..."
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-[#06142E] mb-1.5">
                      Competências comportamentais
                    </label>
                    <textarea
                      rows={2}
                      value={form.softSkills}
                      onChange={(e) => setForm({ ...form, softSkills: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md"
                      placeholder="Ex.: Liderança, comunicação assertiva, resolução de conflitos..."
                    />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm font-semibold text-[#06142E] mb-1.5">
                        Idiomas <span className="text-red-600">*</span>
                      </label>
                      <input
                        type="text"
                        value={form.languages}
                        onChange={(e) => setForm({ ...form, languages: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md"
                        placeholder="Ex.: Português (Nativo), Inglês (Intermédio)"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-semibold text-[#06142E] mb-1.5">
                        Ferramentas informáticas
                      </label>
                      <input
                        type="text"
                        value={form.computerTools}
                        onChange={(e) => setForm({ ...form, computerTools: e.target.value })}
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md"
                        placeholder="Ex.: Excel Avançado, Primavera, SAP, Power BI"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-[#06142E] mb-1.5">
                      Outras qualificações
                    </label>
                    <textarea
                      rows={2}
                      value={form.otherQualifications}
                      onChange={(e) => setForm({ ...form, otherQualifications: e.target.value })}
                      className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md"
                    />
                  </div>
                </div>
              )}

              {step === 5 && (
                <div className="space-y-5">
                  <h2 className="font-display text-xl font-bold text-[#06142E]">
                    Etapa 6 — Entrevista Estratégica
                  </h2>
                  {(
                    [
                      {
                        key: 'biggestAchievement',
                        label: 'Qual foi a sua maior conquista profissional?',
                      },
                      {
                        key: 'problemsSolved',
                        label: 'Que problemas consegue resolver?',
                      },
                      {
                        key: 'assumedResponsibilities',
                        label: 'Que responsabilidades já assumiu?',
                      },
                      {
                        key: 'strengths',
                        label: 'Quais são os seus pontos fortes?',
                      },
                      {
                        key: 'skillsToDevelop',
                        label: 'Que competências pretende desenvolver?',
                      },
                      {
                        key: 'reasonForChange',
                        label: 'Porque pretende mudar de emprego ou reposicionar-se?',
                      },
                    ] as const
                  ).map((q) => (
                    <div key={q.key}>
                      <label className="block text-sm font-semibold text-[#06142E] mb-1.5">
                        {q.label} <span className="text-red-600">*</span>
                      </label>
                      <textarea
                        rows={2}
                        value={form.interviewAnswers[q.key]}
                        onChange={(e) =>
                          setForm((prev) => ({
                            ...prev,
                            interviewAnswers: {
                              ...prev.interviewAnswers,
                              [q.key]: e.target.value,
                            },
                          }))
                        }
                        className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md"
                      />
                    </div>
                  ))}
                </div>
              )}

              {step === 6 && (
                <div className="space-y-6">
                  <div>
                    <h2 className="font-display text-xl font-bold text-[#06142E]">
                      Etapa 7 — Documentos Privados
                    </h2>
                    <p className="mt-1 text-sm text-slate-600">
                      Todos os documentos são guardados num repositório privado e encriptado, acessível exclusivamente à equipa autenticada da AEVORA Jobs.
                    </p>
                  </div>

                  {!isSupabaseConfigured && (
                    <div className="p-4 rounded-lg bg-amber-50 border border-amber-200 flex items-start gap-3 text-sm text-amber-900">
                      <Lock className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
                      <div>
                        <p className="font-semibold">Armazenamento privado Supabase pendente</p>
                        <p className="mt-1 text-xs leading-relaxed">
                          Para garantir que nenhum CV é armazenado publicamente, o envio de ficheiros requer que o projeto Supabase (<code className="font-mono">VITE_SUPABASE_URL</code> e <code className="font-mono">VITE_SUPABASE_ANON_KEY</code>) com o bucket privado <code className="font-mono">aevora-private-docs</code> esteja configurado.
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="p-5 rounded-lg border border-slate-200 bg-slate-50 space-y-3">
                    <p className="text-sm font-semibold text-[#06142E]">
                      CV actual (PDF ou DOCX, máx. 15 MB) <span className="text-red-600">*</span>
                    </p>
                    <label className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold text-white bg-[#06142E] hover:bg-[#0C2147] rounded-md cursor-pointer">
                      <Upload className="w-4 h-4 text-[#DDB457]" />
                      <span>
                        {uploadingField === 'cv'
                          ? 'A enviar ficheiro...'
                          : form.cvFilePath
                            ? 'Substituir CV'
                            : 'Selecionar CV (PDF/DOCX)'}
                      </span>
                      <input
                        type="file"
                        accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                        className="sr-only"
                        disabled={!isSupabaseConfigured || uploadingField !== null}
                        onChange={handleCvUpload}
                      />
                    </label>
                    {form.cvFilePath && (
                      <p className="text-xs font-medium text-emerald-700 flex items-center gap-1.5">
                        <FileText className="w-4 h-4" />
                        <span>CV carregado em cofre privado: {cvFileName || 'Documento anexo'}</span>
                      </p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div className="p-5 rounded-lg border border-slate-200 space-y-3">
                      <p className="text-sm font-semibold text-[#06142E]">
                        Certificados <span className="text-slate-400 font-normal">(opcional)</span>
                      </p>
                      <label className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-[#06142E] bg-slate-100 hover:bg-slate-200 rounded-md cursor-pointer">
                        <Upload className="w-4 h-4" />
                        <span>
                          {uploadingField === 'certificates' ? 'A carregar...' : 'Anexar certificados'}
                        </span>
                        <input
                          type="file"
                          multiple
                          accept=".pdf,.docx"
                          className="sr-only"
                          disabled={!isSupabaseConfigured || uploadingField !== null}
                          onChange={(e) => handleExtraDocsUpload(e, 'certificates')}
                        />
                      </label>
                      {certNames.length > 0 && (
                        <ul className="text-xs text-slate-600 space-y-1">
                          {certNames.map((n, i) => (
                            <li key={i}>• {n}</li>
                          ))}
                        </ul>
                      )}
                    </div>

                    <div className="p-5 rounded-lg border border-slate-200 space-y-3">
                      <p className="text-sm font-semibold text-[#06142E]">
                        Outros documentos profissionais <span className="text-slate-400 font-normal">(opcional)</span>
                      </p>
                      <label className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-[#06142E] bg-slate-100 hover:bg-slate-200 rounded-md cursor-pointer">
                        <Upload className="w-4 h-4" />
                        <span>
                          {uploadingField === 'others' ? 'A carregar...' : 'Anexar documentos'}
                        </span>
                        <input
                          type="file"
                          multiple
                          accept=".pdf,.docx"
                          className="sr-only"
                          disabled={!isSupabaseConfigured || uploadingField !== null}
                          onChange={(e) => handleExtraDocsUpload(e, 'others')}
                        />
                      </label>
                      {otherNames.length > 0 && (
                        <ul className="text-xs text-slate-600 space-y-1">
                          {otherNames.map((n, i) => (
                            <li key={i}>• {n}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {step === 7 && (
                <div className="space-y-6">
                  <h2 className="font-display text-xl font-bold text-[#06142E]">
                    Etapa 8 — Resumo e Confirmação
                  </h2>

                  <div className="p-5 rounded-lg bg-slate-50 border border-slate-200 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-xs text-slate-500">Candidato</p>
                      <p className="font-semibold text-[#06142E]">{form.fullName}</p>
                      <p className="text-xs text-slate-600">
                        {form.phone} · {form.email} · {form.location}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Objectivo</p>
                      <p className="font-semibold text-[#06142E]">{form.targetRole}</p>
                      <p className="text-xs text-slate-600">
                        {form.professionalArea} · {form.targetSector} · {form.targetLocation}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Formação</p>
                      <p className="font-semibold text-[#06142E]">{form.educationLevel}</p>
                      <p className="text-xs text-slate-600">{form.institution}</p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">Experiências e Anexos</p>
                      <p className="font-semibold text-[#06142E]">
                        {form.experiences.length} experiência(s) · CV privado anexado
                      </p>
                      <p className="text-xs text-slate-600">
                        {form.certificatePaths.length} certificado(s) · {form.otherDocPaths.length} outro(s)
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
                      Autorizo o tratamento confidencial dos meus dados pessoais, respostas de entrevista e documentos exclusivamente para análise e prestação do serviço de reposicionamento profissional da AEVORA Jobs, tendo conhecimento de que este serviço não garante contratação ou colocação no mercado de trabalho.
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

              {/* Navigation Footer */}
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
                    onClick={handleFinalSubmit}
                    disabled={submitting || !isSupabaseConfigured}
                    className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-[#06142E] hover:bg-[#0C2147] disabled:opacity-50 rounded-md transition-colors"
                  >
                    <ShieldCheck className="w-4 h-4 text-[#DDB457]" />
                    <span>{submitting ? 'A submeter...' : 'Submeter entrevista'}</span>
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
