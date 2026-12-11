import { useState, type ChangeEvent } from 'react';
import {
  CheckCircle2,
  Download,
  FileText,
  Lock,
  MessageCircle,
  Save,
  Upload,
} from 'lucide-react';
import { buildWhatsAppUrl } from '../../data/aevoraContent';
import {
  createPrivateSignedUrl,
  updateCvApplication,
  uploadPrivateDocument,
} from '../../lib/supabase';
import type { CvApplicationStatus, StoredCvApplication } from '../../types/aevora';

interface AdminCvManagerProps {
  applications: StoredCvApplication[];
  managerEmail: string;
  onRefresh: () => Promise<void>;
}

const CV_STATUSES: CvApplicationStatus[] = [
  'Novo pedido',
  'Em análise',
  'Informação adicional necessária',
  'Em preparação',
  'Aguardando aprovação',
  'Concluído',
  'Cancelado',
];

export function AdminCvManager({
  applications,
  managerEmail,
  onRefresh,
}: AdminCvManagerProps) {
  const [selectedId, setSelectedId] = useState<string | null>(applications[0]?.id || null);
  const [statusFilter, setStatusFilter] = useState<string>('Todos');
  const [saving, setSaving] = useState(false);
  const [uploadingFinal, setUploadingFinal] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [draftEdits, setDraftEdits] = useState<Partial<StoredCvApplication>>({});

  const filtered = applications.filter((app) =>
    statusFilter === 'Todos' ? true : app.status === statusFilter
  );

  const selected =
    filtered.find((a) => a.id === selectedId) ||
    applications.find((a) => a.id === selectedId) ||
    filtered[0] ||
    null;

  const activeValue = <K extends keyof StoredCvApplication>(key: K): StoredCvApplication[K] => {
    if (key in draftEdits && draftEdits[key] !== undefined) {
      return draftEdits[key] as StoredCvApplication[K];
    }
    return selected![key];
  };

  const handleSelect = (app: StoredCvApplication) => {
    setSelectedId(app.id);
    setDraftEdits({});
    setFeedback(null);
    setErrorMsg(null);
  };

  const handleOpenPrivateDoc = async (path: string) => {
    setErrorMsg(null);
    const res = await createPrivateSignedUrl(path, 300);
    if (!res.signedUrl) {
      setErrorMsg(res.error || 'Não foi possível gerar link autenticado temporário.');
      return;
    }
    window.open(res.signedUrl, '_blank', 'noopener,noreferrer');
  };

  const handleUploadFinalCv = async (e: ChangeEvent<HTMLInputElement>) => {
    if (!selected) return;
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingFinal(true);
    setErrorMsg(null);
    const res = await uploadPrivateDocument(file, 'cv-finals');
    setUploadingFinal(false);

    if (!res.filePath) {
      setErrorMsg(res.error || 'Erro ao carregar CV final.');
      return;
    }

    setDraftEdits((prev) => ({
      ...prev,
      final_cv_path: res.filePath,
      delivery_approved: false,
    }));
    setFeedback('CV final anexado no cofre privado. Guarde e aprove a entrega antes de enviar ao candidato.');
  };

  const handleSave = async (approveDelivery = false) => {
    if (!selected) return;
    setSaving(true);
    setErrorMsg(null);
    setFeedback(null);

    const payload: Partial<StoredCvApplication> = {
      status: activeValue('status'),
      internal_notes: activeValue('internal_notes'),
      contracted_services: activeValue('contracted_services'),
      prepared_response: activeValue('prepared_response'),
      repositioned_cv_notes: activeValue('repositioned_cv_notes'),
      final_cv_path: activeValue('final_cv_path'),
      ...(approveDelivery
        ? {
            delivery_approved: true,
            approved_by: managerEmail,
            approved_at: new Date().toISOString(),
            status: 'Concluído' as CvApplicationStatus,
          }
        : {}),
    };

    const res = await updateCvApplication(selected.id, payload);
    setSaving(false);

    if (!res.ok) {
      setErrorMsg(res.error || 'Erro ao guardar alterações.');
      return;
    }

    setDraftEdits({});
    setFeedback(
      approveDelivery
        ? 'Entrega aprovada pelo gestor e estado atualizado para Concluído.'
        : 'Ficha do candidato atualizada.'
    );
    await onRefresh();
  };

  const getCandidateWhatsAppUrl = (app: StoredCvApplication) => {
    const customMsg = (activeValue('prepared_response') || '').trim();
    const defaultMsg =
      'Olá! Sou o gestor da AEVORA Jobs. Recebemos o seu pedido de reposicionamento profissional. Estamos a analisar as informações e entraremos em contacto consigo.';
    return buildWhatsAppUrl(customMsg || defaultMsg, app.phone);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-[#06142E]">
            Sala de CV — AEVORA Jobs ({applications.length})
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Fichas completas de candidatos, entrevistas estratégicas e documentos armazenados com acesso autenticado privado.
          </p>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-md"
        >
          <option value="Todos">Todos os estados</option>
          {CV_STATUSES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </div>

      {applications.length === 0 ? (
        <div className="bg-white rounded-xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500">
          Nenhuma candidatura recebida através da Sala de Entrevista (/aevora-jobs/entrevista) até ao momento.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Candidates List */}
          <div className="lg:col-span-4 bg-white rounded-xl border border-slate-200 divide-y divide-slate-100 max-h-[75vh] overflow-y-auto">
            {filtered.map((app) => (
              <button
                key={app.id}
                type="button"
                onClick={() => handleSelect(app)}
                className={`w-full text-left p-4 transition-colors ${
                  selected?.id === app.id ? 'bg-[#06142E]/5' : 'hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-mono text-[#A87E26] font-semibold">
                    {app.reference_code}
                  </span>
                  <span className="text-[11px] text-slate-500 tabular-nums">
                    {app.created_at.slice(0, 10)}
                  </span>
                </div>
                <p className="mt-1 font-display font-bold text-sm text-[#06142E]">
                  {app.full_name}
                </p>
                <p className="text-xs text-slate-600 truncate">{app.target_role}</p>
                <p className="mt-1.5 text-[11px] font-semibold text-slate-700">
                  Estado: {app.status}
                </p>
              </button>
            ))}
          </div>

          {/* Candidate Full Record */}
          {selected && (
            <div className="lg:col-span-8 bg-white rounded-xl border border-slate-200 p-6 space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-slate-200">
                <div>
                  <p className="text-xs font-mono font-semibold text-[#A87E26]">
                    {selected.reference_code} · Submetido em {selected.created_at.slice(0, 10)}
                  </p>
                  <h3 className="mt-1 font-display text-2xl font-bold text-[#06142E]">
                    {selected.full_name}
                  </h3>
                  <p className="text-sm text-slate-600">
                    {selected.target_role} · {selected.professional_area} · {selected.location}
                  </p>
                  <p className="text-xs text-slate-500 mt-1 tabular-nums">
                    Tel/WhatsApp: {selected.phone} · E-mail: {selected.email}
                  </p>
                </div>

                <a
                  href={getCandidateWhatsAppUrl(selected)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#06142E] hover:bg-[#0C2147] rounded-md whitespace-nowrap shrink-0"
                >
                  <MessageCircle className="w-4 h-4 text-[#DDB457]" />
                  <span>Contactar candidato pelo WhatsApp</span>
                </a>
              </div>

              {/* Private Documents (Authenticated Signed URLs only) */}
              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#06142E]">
                  <Lock className="w-4 h-4 text-[#A87E26]" />
                  <span>Documentos Privados do Candidato (Links temporários autenticados · 5 min)</span>
                </div>
                <div className="flex flex-wrap gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleOpenPrivateDoc(selected.cv_file_path)}
                    className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-white bg-[#06142E] hover:bg-[#0C2147] rounded"
                  >
                    <Download className="w-3.5 h-3.5 text-[#DDB457]" />
                    <span>Descarregar CV Original</span>
                  </button>

                  {selected.certificate_paths?.map((path, idx) => (
                    <button
                      key={path}
                      type="button"
                      onClick={() => handleOpenPrivateDoc(path)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#06142E] bg-white border border-slate-300 hover:bg-slate-100 rounded"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Certificado {idx + 1}</span>
                    </button>
                  ))}

                  {selected.other_doc_paths?.map((path, idx) => (
                    <button
                      key={path}
                      type="button"
                      onClick={() => handleOpenPrivateDoc(path)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#06142E] bg-white border border-slate-300 hover:bg-slate-100 rounded"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Documento {idx + 1}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Interview & Profile Summary */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs bg-slate-50 p-4 rounded-lg border border-slate-200">
                <div>
                  <p className="font-semibold text-[#06142E]">Objectivo e Disponibilidade</p>
                  <p className="text-slate-600 mt-1">
                    Sector: {selected.target_sector} · Local: {selected.target_location} · Disponibilidade: {selected.availability}
                  </p>
                </div>
                <div>
                  <p className="font-semibold text-[#06142E]">Formação Académica</p>
                  <p className="text-slate-600 mt-1">
                    {selected.education_level} — {selected.institution} ({selected.courses})
                  </p>
                </div>
                <div>
                  <p className="font-semibold text-[#06142E]">Competências e Idiomas</p>
                  <p className="text-slate-600 mt-1">
                    Técnicas: {selected.technical_skills} · Idiomas: {selected.languages}
                  </p>
                </div>
                <div>
                  <p className="font-semibold text-[#06142E]">Experiências ({selected.experiences?.length || 0})</p>
                  <ul className="text-slate-600 mt-1 space-y-1">
                    {selected.experiences?.map((e, i) => (
                      <li key={i}>
                        • {e.role} na {e.company} ({e.startDate} – {e.isCurrent ? 'Atual' : e.endDate})
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="sm:col-span-2 pt-2 border-t border-slate-200 space-y-1.5">
                  <p className="font-semibold text-[#06142E]">Respostas da Entrevista Estratégica</p>
                  <p className="text-slate-600"><strong>Maior conquista:</strong> {selected.interview_answers?.biggestAchievement}</p>
                  <p className="text-slate-600"><strong>Problemas que resolve:</strong> {selected.interview_answers?.problemsSolved}</p>
                  <p className="text-slate-600"><strong>Pontos fortes:</strong> {selected.interview_answers?.strengths}</p>
                  <p className="text-slate-600"><strong>Motivo de reposicionamento:</strong> {selected.interview_answers?.reasonForChange}</p>
                </div>
              </div>

              {/* Manager Workflow Controls */}
              <div className="space-y-4 pt-2 border-t border-slate-200">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#06142E] mb-1">
                      Estado do pedido
                    </label>
                    <select
                      value={activeValue('status')}
                      onChange={(e) =>
                        setDraftEdits((prev) => ({
                          ...prev,
                          status: e.target.value as CvApplicationStatus,
                        }))
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white"
                    >
                      {CV_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#06142E] mb-1">
                      Serviços contratados
                    </label>
                    <input
                      type="text"
                      value={activeValue('contracted_services')}
                      onChange={(e) =>
                        setDraftEdits((prev) => ({
                          ...prev,
                          contracted_services: e.target.value,
                        }))
                      }
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                      placeholder="Ex.: Reestruturação de CV + LinkedIn"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#06142E] mb-1">
                    Observações internas
                  </label>
                  <textarea
                    rows={2}
                    value={activeValue('internal_notes')}
                    onChange={(e) =>
                      setDraftEdits((prev) => ({ ...prev, internal_notes: e.target.value }))
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#06142E] mb-1">
                    Registo de CV reposicionado (notas técnicas)
                  </label>
                  <textarea
                    rows={2}
                    value={activeValue('repositioned_cv_notes')}
                    onChange={(e) =>
                      setDraftEdits((prev) => ({
                        ...prev,
                        repositioned_cv_notes: e.target.value,
                      }))
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#06142E] mb-1">
                    Resposta preparada (usada ao abrir WhatsApp)
                  </label>
                  <textarea
                    rows={2}
                    value={activeValue('prepared_response')}
                    onChange={(e) =>
                      setDraftEdits((prev) => ({ ...prev, prepared_response: e.target.value }))
                    }
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                    placeholder="Edite a mensagem personalizada antes de abrir o WhatsApp"
                  />
                </div>

                {/* Final Repositioned CV Upload + Manager Approval Gate */}
                <div className="p-4 rounded-lg border border-slate-200 bg-slate-50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-[#06142E]">
                      CV Final Reposicionado (Entrega controlada por aprovação)
                    </p>
                    <p className="text-xs text-slate-600">
                      {selected.delivery_approved
                        ? `Entrega aprovada por ${selected.approved_by || 'Gestor'} em ${selected.approved_at?.slice(0, 10)}`
                        : activeValue('final_cv_path')
                          ? 'CV final anexado — aguarda aprovação do gestor para conclusão.'
                          : 'Nenhum CV final anexado ainda.'}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    <label className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#06142E] bg-white border border-slate-300 hover:bg-slate-100 rounded cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      <span>{uploadingFinal ? 'A carregar...' : 'Anexar CV final'}</span>
                      <input
                        type="file"
                        accept=".pdf,.docx"
                        className="sr-only"
                        onChange={handleUploadFinalCv}
                      />
                    </label>

                    {activeValue('final_cv_path') && (
                      <button
                        type="button"
                        onClick={() => handleOpenPrivateDoc(activeValue('final_cv_path')!)}
                        className="px-3 py-2 text-xs font-medium text-[#06142E] bg-white border border-slate-300 rounded hover:bg-slate-100"
                      >
                        Abrir CV final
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
                    <span>{saving ? 'A guardar...' : 'Guardar ficha'}</span>
                  </button>

                  {activeValue('final_cv_path') && !selected.delivery_approved && (
                    <button
                      type="button"
                      onClick={() => handleSave(true)}
                      disabled={saving}
                      className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-[#06142E] bg-[#C89B3C] hover:bg-[#DDB457] rounded-md"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Aprovar entrega do CV</span>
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
