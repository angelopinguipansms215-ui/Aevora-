import { useState } from 'react';
import { ExternalLink, Inbox, MessageCircle, Search } from 'lucide-react';
import { buildWhatsAppUrl } from '../../data/aevoraContent';
import {
  updateContactRequest,
  updateCvApplication,
  updateBusinessDiagnostic,
} from '../../lib/supabase';
import type {
  StoredBusinessDiagnostic,
  StoredContactRequest,
  StoredCvApplication,
} from '../../types/aevora';

interface AdminRequestsCenterProps {
  mode: 'requests' | 'whatsapp';
  cvApps: StoredCvApplication[];
  diagnostics: StoredBusinessDiagnostic[];
  contactRequests: StoredContactRequest[];
  managerWhatsappNumber: string;
  onRefresh: () => Promise<void>;
  onOpenDetailTab: (tab: 'cv_room' | 'diagnostics') => void;
}

interface UnifiedRequestItem {
  id: string;
  source: 'cv' | 'diagnostic' | 'contact';
  referenceCode: string;
  clientName: string;
  phone: string;
  category: string;
  submittedAt: string;
  description: string;
  hasDocs: boolean;
  status: string;
  internalNotes: string;
  defaultWhatsAppMessage: string;
}

export function AdminRequestsCenter({
  mode,
  cvApps,
  diagnostics,
  contactRequests,
  managerWhatsappNumber,
  onRefresh,
  onOpenDetailTab,
}: AdminRequestsCenterProps) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('Todas');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [customWhatsAppText, setCustomWhatsAppText] = useState('');
  const [notesDraft, setNotesDraft] = useState('');
  const [statusDraft, setStatusDraft] = useState('');
  const [saving, setSaving] = useState(false);

  const unified: UnifiedRequestItem[] = [
    ...cvApps.map((c) => ({
      id: `cv-${c.id}`,
      source: 'cv' as const,
      referenceCode: c.reference_code,
      clientName: c.full_name,
      phone: c.phone,
      category: 'Pedido de CV',
      submittedAt: c.created_at,
      description: `${c.target_role} (${c.professional_area})`,
      hasDocs: Boolean(c.cv_file_path),
      status: c.status,
      internalNotes: c.internal_notes || '',
      defaultWhatsAppMessage:
        c.prepared_response?.trim() ||
        'Olá! Sou o gestor da AEVORA Jobs. Recebemos o seu pedido de reposicionamento profissional. Estamos a analisar as informações e entraremos em contacto consigo.',
    })),
    ...diagnostics.map((d) => ({
      id: `diag-${d.id}`,
      source: 'diagnostic' as const,
      referenceCode: d.reference_code,
      clientName: `${d.company_name} (${d.responsible_name})`,
      phone: d.phone,
      category: 'Diagnóstico comercial',
      submittedAt: d.created_at,
      description: d.objectives?.topThreeChallenges || d.sector,
      hasDocs: Boolean(d.proposal_pdf_path),
      status: d.status,
      internalNotes: d.internal_analysis || '',
      defaultWhatsAppMessage:
        'Olá! Somos da AEVORA. Recebemos o diagnóstico da sua empresa e gostaríamos de conversar sobre as oportunidades identificadas.',
    })),
    ...contactRequests.map((r) => ({
      id: `ct-${r.id}`,
      source: 'contact' as const,
      referenceCode: r.reference_code || r.id.slice(0, 8).toUpperCase(),
      clientName: `${r.fullName} · ${r.companyName}`,
      phone: r.phone,
      category: r.category || 'Solicitação de proposta',
      submittedAt: r.created_at,
      description: `${r.service} — ${r.needDescription}`,
      hasDocs: false,
      status: r.status || 'Novo pedido',
      internalNotes: r.internal_notes || '',
      defaultWhatsAppMessage: `Olá, ${r.fullName}! Somos da AEVORA e recebemos a sua solicitação referente a "${r.service}". Estamos disponíveis para dar seguimento.`,
    })),
  ].sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));

  const filtered = unified.filter((item) => {
    const matchesCategory = categoryFilter === 'Todas' || item.category === categoryFilter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      item.clientName.toLowerCase().includes(q) ||
      item.referenceCode.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q);
    return matchesCategory && matchesSearch;
  });

  const selected = filtered.find((i) => i.id === selectedId) || filtered[0] || null;

  const handleSelect = (item: UnifiedRequestItem) => {
    setSelectedId(item.id);
    setCustomWhatsAppText(item.defaultWhatsAppMessage);
    setNotesDraft(item.internalNotes);
    setStatusDraft(item.status);
  };

  const handleSaveNotes = async () => {
    if (!selected) return;
    setSaving(true);
    const rawId = selected.id.replace(/^(cv|diag|ct)-/, '');

    if (selected.source === 'contact') {
      await updateContactRequest(rawId, {
        status: statusDraft || selected.status,
        internal_notes: notesDraft,
      });
    } else if (selected.source === 'cv') {
      await updateCvApplication(rawId, {
        internal_notes: notesDraft,
      });
    } else {
      await updateBusinessDiagnostic(rawId, {
        internal_analysis: notesDraft,
      });
    }
    setSaving(false);
    await onRefresh();
  };

  const activeMessage =
    customWhatsAppText || selected?.defaultWhatsAppMessage || '';
  const clientWhatsAppHref = selected
    ? buildWhatsAppUrl(activeMessage, selected.phone)
    : buildWhatsAppUrl(activeMessage, managerWhatsappNumber);
  const managerWhatsAppHref = buildWhatsAppUrl(activeMessage, managerWhatsappNumber);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-display text-2xl font-bold text-[#06142E]">
          {mode === 'whatsapp'
            ? 'Central WhatsApp da Gestão'
            : `Central de Pedidos Recebidos (${unified.length})`}
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          {mode === 'whatsapp'
            ? 'Analise e personalize a resposta antes de abrir o WhatsApp. Nenhuma mensagem é enviada automaticamente.'
            : 'Visão unificada de pedidos de CV, diagnósticos comerciais e solicitações de propostas.'}
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Pesquisar por cliente, código ou assunto..."
            className="w-full pl-9 pr-3.5 py-2 text-sm bg-white border border-slate-300 rounded-md"
          />
        </div>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-md"
        >
          <option value="Todas">Todas as categorias</option>
          <option value="Pedido de CV">Pedidos de CV</option>
          <option value="Diagnóstico comercial">Diagnósticos comerciais</option>
          <option value="Proposta Comercial">Solicitações de propostas</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-dashed border-slate-300 p-10 text-center text-sm text-slate-500">
          <Inbox className="w-8 h-8 mx-auto mb-2 text-slate-400" />
          Nenhum pedido encontrado para os filtros aplicados.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* List */}
          <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 divide-y divide-slate-100 max-h-[70vh] overflow-y-auto">
            {filtered.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item)}
                className={`w-full text-left p-4 transition-colors ${
                  selected?.id === item.id ? 'bg-[#06142E]/5' : 'hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-mono font-semibold text-[#A87E26]">
                    {item.referenceCode} · {item.category}
                  </span>
                  <span className="text-slate-500 tabular-nums">
                    {item.submittedAt.slice(0, 10)}
                  </span>
                </div>
                <p className="mt-1 font-display font-bold text-sm text-[#06142E]">
                  {item.clientName}
                </p>
                <p className="text-xs text-slate-600 line-clamp-1">{item.description}</p>
                <p className="mt-1 text-[11px] text-slate-700 font-medium">
                  Estado: {item.status} {item.hasDocs ? '· Documentos privados anexados' : ''}
                </p>
              </button>
            ))}
          </div>

          {/* Detail & Manual WhatsApp Dispatch */}
          {selected && (
            <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-6 space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-slate-200">
                <div>
                  <p className="text-xs font-mono text-[#A87E26] font-semibold">
                    {selected.referenceCode} · {selected.category}
                  </p>
                  <h3 className="mt-1 font-display text-xl font-bold text-[#06142E]">
                    {selected.clientName}
                  </h3>
                  <p className="text-xs text-slate-500 tabular-nums mt-0.5">
                    Telefone: {selected.phone} · Submetido em {selected.submittedAt.slice(0, 10)}
                  </p>
                </div>

                {(selected.source === 'cv' || selected.source === 'diagnostic') && (
                  <button
                    type="button"
                    onClick={() =>
                      onOpenDetailTab(selected.source === 'cv' ? 'cv_room' : 'diagnostics')
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#06142E] border border-slate-300 rounded hover:bg-slate-50"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    <span>Abrir ficha completa</span>
                  </button>
                )}
              </div>

              <div className="p-4 rounded-lg bg-slate-50 border border-slate-200 text-sm text-slate-700">
                <p className="text-xs font-semibold text-[#06142E] mb-1">Descrição</p>
                <p className="leading-relaxed">{selected.description}</p>
              </div>

              {/* Manager editable WhatsApp message */}
              <div className="space-y-3">
                <label className="block text-xs font-semibold text-[#06142E]">
                  Mensagem preparada para WhatsApp (revise ou edite antes de abrir)
                </label>
                <textarea
                  rows={3}
                  value={activeMessage}
                  onChange={(e) => setCustomWhatsAppText(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-md"
                />
                <div className="flex flex-wrap gap-3">
                  <a
                    href={clientWhatsAppHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-[#06142E] hover:bg-[#0C2147] rounded-md"
                  >
                    <MessageCircle className="w-4 h-4 text-[#DDB457]" />
                    <span>Abrir no WhatsApp (contacto do cliente)</span>
                  </a>

                  <a
                    href={managerWhatsAppHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#06142E] bg-[#C89B3C] hover:bg-[#DDB457] rounded-md"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Abrir no WhatsApp do Gestor (+244 926 537 616)</span>
                  </a>
                </div>
                <p className="text-[11px] text-slate-500">
                  Nota de segurança: documentos pessoais/CVs nunca são incluídos em links de WhatsApp; aceda aos ficheiros apenas através da ficha autenticada.
                </p>
              </div>

              {/* Internal notes & status */}
              <div className="pt-4 border-t border-slate-200 space-y-3">
                {selected.source === 'contact' && (
                  <div>
                    <label className="block text-xs font-semibold text-[#06142E] mb-1">
                      Estado do pedido
                    </label>
                    <select
                      value={statusDraft || selected.status}
                      onChange={(e) => setStatusDraft(e.target.value)}
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md bg-white"
                    >
                      <option value="Novo pedido">Novo pedido</option>
                      <option value="Em análise">Em análise</option>
                      <option value="Respondido">Respondido</option>
                      <option value="Concluído">Concluído</option>
                      <option value="Cancelado">Cancelado</option>
                    </select>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-[#06142E] mb-1">
                    Observações internas
                  </label>
                  <textarea
                    rows={2}
                    value={notesDraft || selected.internalNotes}
                    onChange={(e) => setNotesDraft(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-md"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleSaveNotes}
                  disabled={saving}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#06142E] hover:bg-[#0C2147] rounded-md"
                >
                  {saving ? 'A guardar...' : 'Guardar notas e estado'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
