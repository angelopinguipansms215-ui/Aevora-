import { useState, type ChangeEvent } from 'react';
import {
  CheckCircle2,
  Download,
  MessageCircle,
  Save,
  Upload,
} from 'lucide-react';
import { buildWhatsAppUrl } from '../../data/aevoraContent';
import {
  createPrivateSignedUrl,
  updateBusinessDiagnostic,
  uploadPrivateDocument,
} from '../../lib/supabase';
import type {
  DiagnosticStatus,
  ServiceItem,
  StoredBusinessDiagnostic,
} from '../../types/aevora';

interface AdminDiagnosticManagerProps {
  diagnostics: StoredBusinessDiagnostic[];
  services: ServiceItem[];
  managerEmail: string;
  onRefresh: () => Promise<void>;
}

const DIAGNOSTIC_STATUSES: DiagnosticStatus[] = [
  'Novo diagnóstico',
  'Em análise',
  'Contacto necessário',
  'Preparação da proposta',
  'Proposta enviada',
  'Negociação',
  'Convertido em cliente',
  'Não avançou',
];

export function AdminDiagnosticManager({
  diagnostics,
  services,
  managerEmail,
  onRefresh,
}: AdminDiagnosticManagerProps) {
  const [selectedId, setSelectedId] = useState<string | null>(diagnostics[0]?.id || null);
  const [statusFilter, setStatusFilter] = useState<string>('Todos');
  const [draftEdits, setDraftEdits] = useState<Partial<StoredBusinessDiagnostic>>({});
  const [saving, setSaving] = useState(false);
  const [uploadingPdf, setUploadingPdf] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const filtered = diagnostics.filter((d) =>
    statusFilter === 'Todos' ? true : d.status === statusFilter
  );

  const selected =
    filtered.find((d) => d.id === selectedId) ||
    diagnostics.find((d) => d.id === selectedId) ||
    filtered[0] ||
    null;

  const activeValue = <K extends keyof StoredBusinessDiagnostic>(
    key: K
  ): StoredBusinessDiagnostic[K] => {
    if (key in draftEdits && draftEdits[key] !== undefined) {
      return draftEdits[key] as StoredBusinessDiagnostic[K];
    }
    return selected![key];
  };

  const handleSelect = (d: StoredBusinessDiagnostic) => {
    setSelectedId(d.id);
    setDraftEdits({});
    setFeedback(null);
    setErrorMsg(null);
  };

  const toggleRecommendedService = (title: string) => {
    if (!selected) return;
    const current = activeValue('recommended_services') || [];
    const next = current.includes(title)
      ? current.filter((t) => t !== title)
      : [...current, title];
    setDraftEdits((prev) => ({ ...prev, recommended_services: next }));
  };

  const handleUploadProposalPdf = async (e: ChangeEvent<HTMLInputElement>) => {
    if (!selected) return;
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingPdf(true);
    setErrorMsg(null);

    const res = await uploadPrivateDocument(file, 'proposals');
    setUploadingPdf(false);

    if (!res.filePath) {
      setErrorMsg(res.error || 'Erro ao carregar PDF da proposta.');
      return;
    }

    setDraftEdits((prev) => ({
      ...prev,
      proposal_pdf_path: res.filePath,
      proposal_approved: false,
    }));
    setFeedback('Proposta PDF anexada no cofre privado. Guarde e aprove antes do envio.');
  };

  const handleOpenProposalPdf = async (path: string) => {
    const res = await createPrivateSignedUrl(path, 300);
    if (!res.signedUrl) {
      setErrorMsg(res.error || 'Erro ao abrir PDF.');
      return;
    }
    window.open(res.signedUrl, '_blank', 'noopener,noreferrer');
  };

  const handleSave = async (approveProposal = false) => {
    if (!selected) return;
    setSaving(true);
    setErrorMsg(null);
    setFeedback(null);

    const payload: Partial<StoredBusinessDiagnostic> = {
      status: activeValue('status'),
      internal_analysis: activeValue('internal_analysis'),
      recommended_services: activeValue('recommended_services'),
      proposed_investment: activeValue('proposed_investment'),
      commercial_conditions: activeValue('commercial_conditions'),
      proposal_pdf_path: activeValue('proposal_pdf_path'),
      ...(approveProposal
        ? {
            proposal_approved: true,
            approved_by: managerEmail,
            approved_at: new Date().toISOString(),
            status: 'Proposta enviada' as DiagnosticStatus,
          }
        : {}),
    };

    const res = await updateBusinessDiagnostic(selected.id, payload);
    setSaving(false);

    if (!res.ok) {
      setErrorMsg(res.error || 'Erro ao guardar proposta.');
      return;
    }

    setDraftEdits({});
    setFeedback(
      approveProposal
        ? 'Proposta comercial aprovada pelo gestor.'
        : 'Ficha de diagnóstico atualizada.'
    );
    await onRefresh();
  };

  const getCompanyWhatsAppUrl = (d: StoredBusinessDiagnostic) => {
    const msg =
      'Olá! Somos da AEVORA. Recebemos o diagnóstico da sua empresa e gostaríamos de conversar sobre as oportunidades identificadas.';
    return buildWhatsAppUrl(msg, d.phone);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#06142E]">
            Diagnóstico Comercial e Propostas ({diagnostics.length})
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Análise técnica dos diagnósticos empresariais e preparação de propostas comerciais aprovadas pelo gestor.
          </p>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-md"
        >
          <option value="Todos">Todos os estados</option>
          {DIAGNOSTIC_STATUSES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </div>

      {diagnostics.length === 0 ? (
        <div className="bg-white rounded-xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500">
          Nenhum diagnóstico empresarial submetido através de /diagnostico-empresarial até ao momento.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 bg-white rounded-xl border border-slate-200 divide-y divide-slate-100 max-h-[75vh] overflow-y-auto">
            {filtered.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => handleSelect(d)}
                className={`w-full text-left p-4 transition-colors ${
                  selected?.id === d.id ? 'bg-[#06142E]/5' : 'hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono text-[#A87E26] font-semibold">
                    {d.reference_code}
                  </span>
                  <span className="text-[11px] text-slate-500 tabular-nums">
                    {d.created_at.slice(0, 10)}
                  </span>
                </div>
                <p className="mt-1 font-display font-bold text-sm text-[#06142E]">
                  {d.company_name}
                </p>
                <p className="text-xs text-slate-600">
                  {d.responsible_name} · {d.sector}
                </p>
                <p className="mt-1.5 text-[11px] font-semibold text-slate-700">
                  Estado: {d.status}
                </p>
              </button>
            ))}
          </div>

          {selected && (
            <div className="lg:col-span-8 bg-white rounded-xl border border-slate-200 p-6 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-slate-200">
                <div>
                  <p className="text-xs font-mono font-semibold text-[#A87E26]">
                    {selected.reference_code} · {selected.created_at.slice(0, 10)}
                  </p>
                  <h3 className="mt-1 font-display text-2xl font-bold text-[#06142E]">
                    {selected.company_name}
                  </h3>
                  <p className="text-sm text-slate-600">
                    Responsável: {selected.responsible_name} · {selected.sector} ({selected.company_size})
                  </p>
                  <p className="text-xs text-slate-500 mt-1 tabular-nums">
                    Tel: {selected.phone} · E-mail: {selected.email} · {selected.location}
                  </p>
                </div>

                <a
                  href={getCompanyWhatsAppUrl(selected)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#06142E] hover:bg-[#0C2147] rounded-md whitespace-nowrap shrink-0"
                >
                  <MessageCircle className="w-4 h-4 text-[#DDB457]" />
                  <span>Contactar empresa pelo WhatsApp</span>
                </a>
              </div>

              {/* Diagnostic Answers */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs bg-slate-50 p-4 rounded-lg border border-slate-200">
                <div>
                  <p className="font-semibold text-[#06142E]">Presença Digital</p>
                  <p className="text-slate-600 mt-1">
                    Site: {selected.digital_presence?.hasWebsite} · IG: {selected.digital_presence?.hasInstagram} · FB: {selected.digital_presence?.hasFacebook} · Tráfego: {selected.digital_presence?.runsDigitalAds}
                  </p>
                </div>
                <div>
                  <p className="font-semibold text-[#06142E]">Comercial & RH</p>
                  <p className="text-slate-600 mt-1">
                    Equipa vendas: {selected.commercial_dev?.hasSalesTeam} · CRM: {selected.commercial_dev?.usesCrm} · Colaboradores: {selected.hr_info?.employeeCount}
                  </p>
                </div>
                <div className="sm:col-span-2">
                  <p className="font-semibold text-[#06142E]">Desafios, Operações e Objectivos</p>
                  <p className="text-slate-600 mt-1">
                    <strong>Maiores desafios:</strong> {selected.objectives?.topThreeChallenges}
                  </p>
                  <p className="text-slate-600 mt-1">
                    <strong>Resultados pretendidos:</strong> {selected.objectives?.desiredResults}
                  </p>
                  <p className="text-slate-600 mt-1">
                    <strong>Processos manuais:</strong> {selected.operations_tech?.manualProcesses}
                  </p>
                  <p className="text-slate-600 mt-1">
                    <strong>Investimento previsto:</strong> {selected.objectives?.estimatedInvestmentRange || 'Não indicado'} · <strong>Prioridade:</strong> {selected.objectives?.currentPriority}
                  </p>
                </div>
              </div>

              {/* Proposal Preparation */}
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#06142E] mb-1">
                      Estado do diagnóstico
                    </label>
                    <select
                      value={activeValue('status')}
                      onChange={(e) =>
                        setDraftEdits((prev) => ({
                          ...prev,
                          status: e.target.value as DiagnosticStatus,
                        }))
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white"
                    >
                      {DIAGNOSTIC_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#06142E] mb-1">
                      Investimento proposto
                    </label>
                    <input
                      type="text"
                      value={activeValue('proposed_investment')}
                      onChange={(e) =>
                        setDraftEdits((prev) => ({
                          ...prev,
                          proposed_investment: e.target.value,
                        }))
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                      placeholder="Ex.: 1.250.000 AOA (mensal ou projecto)"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#06142E] mb-1">
                    Análise interna e necessidades identificadas
                  </label>
                  <textarea
                    rows={3}
                    value={activeValue('internal_analysis')}
                    onChange={(e) =>
                      setDraftEdits((prev) => ({ ...prev, internal_analysis: e.target.value }))
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                  />
                </div>

                <div>
                  <p className="text-xs font-semibold text-[#06142E] mb-2">
                    Serviços recomendados para a proposta
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {services.map((svc) => {
                      const checked = (activeValue('recommended_services') || []).includes(svc.title);
                      return (
                        <label
                          key={svc.id}
                          className="flex items-start gap-2 text-xs text-slate-700 p-2 rounded border border-slate-200 cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleRecommendedService(svc.title)}
                            className="mt-0.5"
                          />
                          <span>{svc.title}</span>
                        </label>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#06142E] mb-1">
                    Condições comerciais
                  </label>
                  <textarea
                    rows={2}
                    value={activeValue('commercial_conditions')}
                    onChange={(e) =>
                      setDraftEdits((prev) => ({
                        ...prev,
                        commercial_conditions: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                    placeholder="Prazos de entrega, forma de pagamento (50% adjudicação / 50% entrega), validade..."
                  />
                </div>

                {/* Proposal PDF Upload */}
                <div className="p-4 rounded-lg border border-slate-200 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold text-[#06142E]">
                      Documento PDF da Proposta Comercial
                    </p>
                    <p className="text-xs text-slate-600 mt-0.5">
                      {selected.proposal_approved
                        ? `Proposta aprovada por ${selected.approved_by || 'Gestor'} em ${selected.approved_at?.slice(0, 10)}`
                        : activeValue('proposal_pdf_path')
                          ? 'PDF anexado no cofre privado — aguarda aprovação do gestor.'
                          : 'Nenhum PDF de proposta anexado ainda.'}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#06142E] bg-white border border-slate-300 hover:bg-slate-100 rounded cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{uploadingPdf ? 'A carregar...' : 'Anexar PDF'}</span>
                      <input
                        type="file"
                        accept=".pdf,application/pdf"
                        className="sr-only"
                        onChange={handleUploadProposalPdf}
                      />
                    </label>

                    {activeValue('proposal_pdf_path') && (
                      <button
                        type="button"
                        onClick={() => handleOpenProposalPdf(activeValue('proposal_pdf_path')!)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#06142E] bg-white border border-slate-300 rounded hover:bg-slate-100"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Abrir PDF</span>
                      </button>
                    )}
                  </div>
                </div>

                {errorMsg && <p className="text-xs text-red-700 font-medium">{errorMsg}</p>}
                {feedback && <p className="text-xs text-emerald-700 font-medium">{feedback}</p>}

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => handleSave(false)}
                    disabled={saving}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#06142E] hover:bg-[#0C2147] rounded-md"
                  >
                    <Save className="w-4 h-4" />
                    <span>{saving ? 'A guardar...' : 'Guardar análise'}</span>
                  </button>

                  {!selected.proposal_approved && (
                    <button
                      type="button"
                      onClick={() => handleSave(true)}
                      disabled={saving}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#06142E] bg-[#C89B3C] hover:bg-[#DDB457] rounded-md"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Marcar proposta como aprovada</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
